import { afterEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import handler from './chat.js'

const originalApiKey = process.env.OPENAI_API_KEY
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

afterEach(() => {
  if (originalApiKey === undefined) delete process.env.OPENAI_API_KEY
  else process.env.OPENAI_API_KEY = originalApiKey
  if (originalAllowedOrigins === undefined) delete process.env.ALLOWED_ORIGINS
  else process.env.ALLOWED_ORIGINS = originalAllowedOrigins
  globalThis.fetch = originalFetch
})

describe('Vercel portfolio chat function', () => {
  it('rejects invalid chat input before calling the provider', async () => {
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

  it('reports a missing server-side API key without exposing a key to the client', async () => {
    delete process.env.OPENAI_API_KEY
    const response = createResponse()

    await handler({ method: 'POST', headers: {}, body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] } }, response)

    assert.equal(response.statusCode, 503)
    assert.equal(response.payload.error, 'The portfolio assistant is not configured yet.')
  })

  it('limits repeated requests from the same client', async () => {
    delete process.env.OPENAI_API_KEY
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

  it('sends verified portfolio facts to the AI provider and returns its answer', async () => {
    process.env.OPENAI_API_KEY = 'test-server-key'
    process.env.ALLOWED_ORIGINS = 'https://portfolio.example'
    let providerRequest
    globalThis.fetch = async (url, options) => {
      providerRequest = { url, options }
      return {
        ok: true,
        json: async () => ({ choices: [{ message: { content: 'Amanuel studies Software Engineering at Bahir Dar University.' } }] }),
      }
    }
    const response = createResponse()

    await handler({
      method: 'POST',
      headers: { origin: 'https://portfolio.example', 'x-forwarded-for': '198.51.100.22' },
      body: { messages: [{ role: 'user', content: 'Who is Amanuel?' }] },
    }, response)

    const requestBody = JSON.parse(providerRequest.options.body)
    assert.equal(response.statusCode, 200)
    assert.equal(response.payload.reply, 'Amanuel studies Software Engineering at Bahir Dar University.')
    assert.equal(providerRequest.url, 'https://api.openai.com/v1/chat/completions')
    assert.match(requestBody.messages[0].content, /No certifications are listed in the portfolio/)
    assert.equal(providerRequest.options.headers.Authorization, 'Bearer test-server-key')
    assert.equal(response.headers['Access-Control-Allow-Origin'], 'https://portfolio.example')
  })
})
