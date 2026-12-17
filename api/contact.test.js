import { afterEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import handler from './contact.js'

const originalEnv = {
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  CONTACT_TO: process.env.CONTACT_TO,
  CONTACT_FROM: process.env.CONTACT_FROM,
}
const originalFetch = globalThis.fetch
const originalWarn = console.warn
let ipSequence = 1

function nextIp() {
  return `192.0.2.${ipSequence++}`
}

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value
    },
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.payload = payload
      return this
    },
  }
}

function createRequest(body, {
  method = 'POST',
  ip = nextIp(),
  socketRemoteAddress,
  contentType = 'application/json',
  headers = {},
} = {}) {
  const requestHeaders = { 'content-type': contentType, ...headers }
  if (ip) requestHeaders['x-forwarded-for'] = ip
  return { method, headers: requestHeaders, socket: { remoteAddress: socketRemoteAddress }, body }
}

function configureEmail() {
  process.env.RESEND_API_KEY = 'test-resend-key'
  process.env.CONTACT_TO = 'amanigebre5@gmail.com'
  process.env.CONTACT_FROM = 'Portfolio <contact@example.com>'
}

function validMessage(overrides = {}) {
  return { name: 'Amanuel Visitor', email: 'visitor@example.com', subject: 'Hello', message: 'A message for Amanuel.', ...overrides }
}

afterEach(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
  globalThis.fetch = originalFetch
  console.warn = originalWarn
})

describe('Vercel contact email function', () => {
  it('only accepts POST requests', async () => {
    const response = createResponse()
    await handler(createRequest({}, { method: 'GET' }), response)
    assert.equal(response.statusCode, 405)
    assert.equal(response.headers.Allow, 'POST')
  })

  it('validates required fields and email before calling Resend', async () => {
    let providerCalled = false
    globalThis.fetch = async () => {
      providerCalled = true
      throw new Error('Resend should not be called')
    }
    const response = createResponse()
    await handler(createRequest(validMessage({ email: 'not-an-email' })), response)
    assert.equal(response.statusCode, 400)
    assert.match(response.payload.error, /valid email/)
    assert.equal(providerCalled, false)
  })

  it('sends escaped content to the configured recipient with the visitor as reply-to', async () => {
    configureEmail()
    let requestBody
    let requestHeaders
    globalThis.fetch = async (url, options) => {
      assert.equal(url, 'https://api.resend.com/emails')
      requestHeaders = options.headers
      requestBody = JSON.parse(options.body)
      return new Response('{}', { status: 200 })
    }
    const response = createResponse()
    await handler(createRequest(validMessage({
      name: '<img src=x onerror=alert(1)>',
      message: '<script>alert(1)</script>\nHello',
    })), response)

    assert.equal(response.statusCode, 200)
    assert.equal(requestHeaders.Authorization, 'Bearer test-resend-key')
    assert.equal(requestBody.to[0], 'amanigebre5@gmail.com')
    assert.equal(requestBody.reply_to, 'visitor@example.com')
    assert.match(requestBody.text, /<script>alert\(1\)<\/script>/)
    assert.match(requestBody.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
    assert.doesNotMatch(requestBody.html, /<script>/)
  })

  it('returns a useful configuration error without exposing credentials', async () => {
    delete process.env.RESEND_API_KEY
    delete process.env.CONTACT_TO
    delete process.env.CONTACT_FROM
    const response = createResponse()
    await handler(createRequest(validMessage()), response)
    assert.equal(response.statusCode, 503)
    assert.match(response.payload.error, /RESEND_API_KEY, CONTACT_TO, and CONTACT_FROM/)
    assert.doesNotMatch(JSON.stringify(response.payload), /test-resend-key/)
  })

  it('handles provider failures without returning provider details', async () => {
    configureEmail()
    globalThis.fetch = async () => new Response('provider secret details', { status: 500 })
    const response = createResponse()
    await handler(createRequest(validMessage()), response)
    assert.equal(response.statusCode, 502)
    assert.match(response.payload.error, /could not be sent/)
    assert.doesNotMatch(JSON.stringify(response.payload), /provider secret/)
  })

  it('allows five valid submissions and logs only the sixth as rate-limited', async () => {
    configureEmail()
    globalThis.fetch = async () => new Response('{}', { status: 200 })
    const warnings = []
    console.warn = (...args) => warnings.push(args)
    const ip = nextIp()
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = createResponse()
      await handler(createRequest(validMessage(), { ip }), response)
      assert.equal(response.statusCode, 200, `submission ${attempt + 1} should be accepted`)
    }

    const response = createResponse()
    await handler(createRequest(validMessage(), { ip, headers: { 'x-vercel-id': 'test-request-id' } }), response)
    assert.equal(response.statusCode, 429)
    assert.match(response.payload.error, /Too many requests/)
    assert.equal(warnings.length, 1)
    assert.equal(warnings[0][0], 'Contact rate limit exceeded.')
    assert.equal(warnings[0][1].count, 5)
    assert.equal(warnings[0][1].limit, 5)
    assert.equal(warnings[0][1].scope, 'function-instance')
    assert.equal(warnings[0][1].vercelRequestId, 'test-request-id')
    assert.doesNotMatch(JSON.stringify(warnings[0][1]), new RegExp(ip))
  })

  it('does not count invalid input against the valid submission allowance', async () => {
    configureEmail()
    globalThis.fetch = async () => new Response('{}', { status: 200 })
    const ip = nextIp()
    const invalidResponse = createResponse()
    await handler(createRequest(validMessage({ email: 'invalid' }), { ip }), invalidResponse)
    assert.equal(invalidResponse.statusCode, 400)

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = createResponse()
      await handler(createRequest(validMessage(), { ip }), response)
      assert.equal(response.statusCode, 200)
    }
  })

  it('does not group requests by a shared proxy socket address when client IP headers are absent', async () => {
    configureEmail()
    globalThis.fetch = async () => new Response('{}', { status: 200 })

    for (let attempt = 0; attempt < 7; attempt += 1) {
      const response = createResponse()
      await handler(createRequest(validMessage(), { ip: null, socketRemoteAddress: '10.0.0.1' }), response)
      assert.equal(response.statusCode, 200, `request ${attempt + 1} should not inherit another user's quota`)
    }
  })

  it('rejects oversized messages and non-JSON requests', async () => {
    const oversizedResponse = createResponse()
    await handler(createRequest(validMessage({ message: 'x'.repeat(5_001) })), oversizedResponse)
    assert.equal(oversizedResponse.statusCode, 400)
    assert.match(oversizedResponse.payload.error, /5,000 characters/)

    const contentTypeResponse = createResponse()
    await handler(createRequest(validMessage(), { contentType: 'text/plain' }), contentTypeResponse)
    assert.equal(contentTypeResponse.statusCode, 415)
  })
})
