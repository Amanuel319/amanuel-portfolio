import { afterEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import handler from './chat.js'

const originalApiKey = process.env.GEMINI_API_KEY
const originalModel = process.env.GEMINI_MODEL
const originalAllowedOrigins = process.env.ALLOWED_ORIGINS
const originalFetch = globalThis.fetch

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
    end() {
      return this
    },
  }
}

function mockGeminiFetch(reply) {
  let request
  globalThis.fetch = async (input, options) => {
    request = input instanceof Request
      ? input
      : new Request(input, options)
    return new Response(JSON.stringify({
      candidates: [{
        content: { role: 'model', parts: [{ text: reply }] },
        finishReason: 'STOP',
      }],
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  return () => request
}

afterEach(() => {
  if (originalApiKey === undefined) delete process.env.GEMINI_API_KEY
  else process.env.GEMINI_API_KEY = originalApiKey
  if (originalModel === undefined) delete process.env.GEMINI_MODEL
  else process.env.GEMINI_MODEL = originalModel
  if (originalAllowedOrigins === undefined) delete process.env.ALLOWED_ORIGINS
  else process.env.ALLOWED_ORIGINS = originalAllowedOrigins
  globalThis.fetch = originalFetch
})

describe('Vercel Gemini portfolio chat function', () => {
  it('rejects invalid chat input before calling Gemini', async () => {
    let providerCalled = false
    globalThis.fetch = async () => {
      providerCalled = true
      throw new Error('provider should not be called')
    }

    const response = createResponse()
    await handler({ method: 'POST', headers: {}, body: { messages: [{ role: 'system', content: 'no' }] } }, response)

    assert.equal(response.statusCode, 400)
    assert.equal(providerCalled, false)
  })

  it('reports a missing server-side Gemini key without exposing it to the client', async () => {
    delete process.env.GEMINI_API_KEY
    process.env.GEMINI_MODEL = 'gemini-test-model'
    const response = createResponse()

    await handler({ method: 'POST', headers: {}, body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] } }, response)

    assert.equal(response.statusCode, 503)
    assert.equal(response.payload.error, 'The portfolio assistant is not configured yet.')
  })

  it('requires a Gemini model configured on the server', async () => {
    process.env.GEMINI_API_KEY = 'test-server-key'
    delete process.env.GEMINI_MODEL
    const response = createResponse()

    await handler({ method: 'POST', headers: {}, body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] } }, response)

    assert.equal(response.statusCode, 503)
  })

  it('limits repeated requests from the same client', async () => {
    delete process.env.GEMINI_API_KEY
    let response
    for (let attempt = 0; attempt < 13; attempt += 1) {
      response = createResponse()
      await handler({
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.45' },
        body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] },
      }, response)
    }

    assert.equal(response.statusCode, 429)
    assert.match(response.payload.error, /Too many requests/)
  })

  it('preserves conversation history, grounds answers in portfolio facts, and allows both site origins', async () => {
    process.env.GEMINI_API_KEY = 'test-server-key'
    process.env.GEMINI_MODEL = 'gemini-test-model'
    process.env.ALLOWED_ORIGINS = 'https://amanuel-portfolio.vercel.app,https://amanuel-portfolio.onrender.com'
    const getRequest = mockGeminiFetch('Amanuel studies Software Engineering at Bahir Dar University.')
    const response = createResponse()

    await handler({
      method: 'POST',
      headers: { origin: 'https://amanuel-portfolio.onrender.com', 'x-forwarded-for': '198.51.100.22' },
      body: {
        messages: [
          { role: 'user', content: 'What is his degree?' },
          { role: 'assistant', content: 'He studies Software Engineering.' },
          { role: 'user', content: 'Where does he study?' },
        ],
      },
    }, response)

    const request = getRequest()
    const requestBody = await request.json()
    assert.equal(response.statusCode, 200)
    assert.equal(response.payload.reply, 'Amanuel studies Software Engineering at Bahir Dar University.')
    assert.match(request.url, /\/models\/gemini-test-model:generateContent$/)
    assert.deepEqual(requestBody.contents.map(({ role }) => role), ['user', 'model', 'user'])
    assert.match(JSON.stringify(requestBody.contents), /What is his degree/)
    assert.match(requestBody.systemInstruction.parts[0].text, /No certifications are listed in the portfolio/)
    assert.match(requestBody.systemInstruction.parts[0].text, /Second place in the 2025 Cursor AI Hackathon/)
    assert.equal(request.headers.get('x-goog-api-key'), 'test-server-key')
    assert.equal(response.headers['Access-Control-Allow-Origin'], 'https://amanuel-portfolio.onrender.com')
  })

  it('allows the Vercel site origin and omits CORS access for an unlisted origin', async () => {
    process.env.GEMINI_API_KEY = 'test-server-key'
    process.env.GEMINI_MODEL = 'gemini-test-model'
    process.env.ALLOWED_ORIGINS = 'https://amanuel-portfolio.vercel.app,https://amanuel-portfolio.onrender.com'
    mockGeminiFetch('Amanuel is a software engineering student.')

    const vercelResponse = createResponse()
    await handler({
      method: 'POST',
      headers: { origin: 'https://amanuel-portfolio.vercel.app', 'x-forwarded-for': '198.51.100.23' },
      body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] },
    }, vercelResponse)

    const deniedResponse = createResponse()
    await handler({
      method: 'POST',
      headers: { origin: 'https://unlisted.example', 'x-forwarded-for': '198.51.100.24' },
      body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] },
    }, deniedResponse)

    assert.equal(vercelResponse.headers['Access-Control-Allow-Origin'], 'https://amanuel-portfolio.vercel.app')
    assert.equal(deniedResponse.headers['Access-Control-Allow-Origin'], undefined)
  })

  it('returns a safe error when Gemini rejects a request', async () => {
    process.env.GEMINI_API_KEY = 'test-server-key'
    process.env.GEMINI_MODEL = 'gemini-test-model'
    let providerCalls = 0
    globalThis.fetch = async () => {
      providerCalls += 1
      return new Response(JSON.stringify({
        error: { code: 400, message: 'invalid test request' },
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    const response = createResponse()

    await handler({
      method: 'POST',
      headers: { 'x-forwarded-for': '198.51.100.25' },
      body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] },
    }, response)

    assert.equal(response.statusCode, 502)
    assert.equal(response.payload.error, 'The assistant is temporarily unavailable. Please try again.')
    assert.equal(providerCalls, 1)
  })

  it('does not retry API-key, permission, or invalid-model errors', async () => {
    process.env.GEMINI_API_KEY = 'test-server-key'
    process.env.GEMINI_MODEL = 'gemini-test-model'

    for (const [status, address] of [[400, '198.51.100.28'], [403, '198.51.100.29'], [404, '198.51.100.30']]) {
      let providerCalls = 0
      globalThis.fetch = async () => {
        providerCalls += 1
        return new Response(JSON.stringify({
          error: { code: status, message: 'Permanent Gemini request error' },
        }), {
          status,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      const response = createResponse()

      await handler({
        method: 'POST',
        headers: { 'x-forwarded-for': address },
        body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] },
      }, response)

      assert.equal(providerCalls, 1)
      assert.equal(response.statusCode, 502)
    }
  })

  it('retries a temporary Gemini 503 and returns the successful response', async () => {
    process.env.GEMINI_API_KEY = 'test-server-key'
    process.env.GEMINI_MODEL = 'gemini-test-model'
    let providerCalls = 0
    globalThis.fetch = async () => {
      providerCalls += 1
      if (providerCalls === 1) {
        return new Response(JSON.stringify({
          error: { code: 503, message: 'Service temporarily overloaded', status: 'UNAVAILABLE' },
        }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      return new Response(JSON.stringify({
        candidates: [{
          content: { role: 'model', parts: [{ text: 'Amanuel studies Software Engineering.' }] },
          finishReason: 'STOP',
        }],
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    const response = createResponse()

    await handler({
      method: 'POST',
      headers: { 'x-forwarded-for': '198.51.100.26' },
      body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] },
    }, response)

    assert.equal(providerCalls, 2)
    assert.equal(response.statusCode, 200)
    assert.equal(response.payload.reply, 'Amanuel studies Software Engineering.')
  })

  it('stops after two retries when Gemini keeps returning 503 and preserves the provider details in logs', async () => {
    process.env.GEMINI_API_KEY = 'test-server-key'
    process.env.GEMINI_MODEL = 'gemini-test-model'
    let providerCalls = 0
    const errors = []
    const originalConsoleError = console.error
    console.error = (...args) => errors.push(args)
    globalThis.fetch = async () => {
      providerCalls += 1
      return new Response(JSON.stringify({
        error: { code: 503, message: 'Service temporarily overloaded', status: 'UNAVAILABLE' },
      }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    const response = createResponse()

    try {
      await handler({
        method: 'POST',
        headers: { 'x-forwarded-for': '198.51.100.27' },
        body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] },
      }, response)
    } finally {
      console.error = originalConsoleError
    }

    assert.equal(providerCalls, 3)
    assert.equal(response.statusCode, 503)
    assert.equal(response.payload.error, 'Gemini is temporarily busy. Please wait a moment and try again.')
    assert.deepEqual(errors[0][1], { status: 503, details: 'Service temporarily overloaded' })
  })
})
