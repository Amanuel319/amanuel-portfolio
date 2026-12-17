const MAX_BODY_BYTES = 8_000
const MAX_REQUESTS = 5
const RATE_WINDOW_MS = 10 * 60_000
const RESEND_TIMEOUT_MS = 10_000
const requestCounts = new Map()

function getClientKey(req) {
  const forwardedFor = req.headers?.['x-forwarded-for']
  const address = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor?.split(',')[0]
  return address?.trim() || req.socket?.remoteAddress || 'unknown'
}

function isRateLimited(req) {
  const now = Date.now()
  const key = getClientKey(req)
  const current = requestCounts.get(key)
  if (!current || now - current.startedAt >= RATE_WINDOW_MS) {
    requestCounts.set(key, { startedAt: now, count: 1 })
  } else if (current.count >= MAX_REQUESTS) {
    return true
  } else {
    current.count += 1
  }

  if (requestCounts.size > 10_000) {
    for (const [clientKey, entry] of requestCounts) {
      if (now - entry.startedAt >= RATE_WINDOW_MS) requestCounts.delete(clientKey)
    }
  }
  return false
}

function getRequestBody(req) {
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body) > MAX_BODY_BYTES) return { error: 'Request body is too large.' }
    try {
      return { body: JSON.parse(req.body) }
    } catch {
      return { error: 'Request body must be valid JSON.' }
    }
  }

  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return { error: 'Request body must be a JSON object.' }
  }
  if (Buffer.byteLength(JSON.stringify(req.body)) > MAX_BODY_BYTES) {
    return { error: 'Request body is too large.' }
  }
  return { body: req.body }
}

function sanitizeText(value) {
  return value
    .replace(/\r\n?/g, '\n')
    .split('')
    .filter((character) => {
      const code = character.charCodeAt(0)
      return !(code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127)
    })
    .join('')
    .trim()
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function validateContact(body) {
  const fields = ['name', 'email', 'subject', 'message']
  const values = {}
  for (const field of fields) {
    if (typeof body[field] !== 'string') return { error: 'Please provide a valid name, email, subject, and message.' }
    values[field] = sanitizeText(body[field])
    if (!values[field]) return { error: 'Please complete all fields before sending your message.' }
  }

  if (values.name.length > 100) return { error: 'Your name must be 100 characters or fewer.' }
  if (values.email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(values.email)) {
    return { error: 'Please enter a valid email address.' }
  }
  if (values.subject.length > 150 || /[\r\n]/.test(values.subject)) {
    return { error: 'Your subject must be 150 characters or fewer and fit on one line.' }
  }
  if (values.message.length > 5_000) return { error: 'Your message must be 5,000 characters or fewer.' }
  return { values }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const contentType = req.headers?.['content-type']
  if (contentType && !contentType.toLowerCase().includes('application/json')) {
    return res.status(415).json({ error: 'Content-Type must be application/json.' })
  }
  if (isRateLimited(req)) {
    return res.status(429).json({ error: 'Too many requests. Please try again in a few minutes.' })
  }

  const parsed = getRequestBody(req)
  if (parsed.error) return res.status(400).json({ error: parsed.error })
  const validation = validateContact(parsed.body)
  if (validation.error) return res.status(400).json({ error: validation.error })

  const { RESEND_API_KEY: apiKey, CONTACT_TO: recipient, CONTACT_FROM: sender } = process.env
  if (!apiKey || !recipient || !sender) {
    return res.status(503).json({
      error: 'The contact service is not configured. Set RESEND_API_KEY, CONTACT_TO, and CONTACT_FROM in Vercel.',
    })
  }

  const { name, email, subject, message } = validation.values
  const escaped = {
    name: escapeHtml(name),
    email: escapeHtml(email),
    subject: escapeHtml(subject),
    message: escapeHtml(message),
  }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS)

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: email,
        subject: `[Portfolio Contact] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
        html: `<h2>New portfolio contact message</h2><p><strong>Name:</strong> ${escaped.name}</p><p><strong>Email:</strong> ${escaped.email}</p><p><strong>Subject:</strong> ${escaped.subject}</p><p><strong>Message:</strong></p><pre style="white-space:pre-wrap;font:inherit">${escaped.message}</pre>`,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      console.error('Resend contact email request failed.', response.status)
      return res.status(502).json({ error: 'Your message could not be sent right now. Please try again later.' })
    }
    return res.status(200).json({ message: 'Your message has been sent.' })
  } catch (error) {
    if (controller.signal.aborted || error.name === 'AbortError') {
      return res.status(504).json({ error: 'Sending your message took too long. Please try again.' })
    }
    console.error('Resend contact email request failed.', error.name || 'unknown')
    return res.status(502).json({ error: 'Your message could not be sent right now. Please try again later.' })
  } finally {
    clearTimeout(timeout)
  }
}
