import { afterEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import handler from './contact.js'

const originalEnv = {
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  CONTACT_TO: process.env.CONTACT_TO,
  CONTACT_FROM: process.env.CONTACT_FROM,
}
const originalFetch = globalThis.fetch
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

function createRequest(body, { method = 'POST', ip = nextIp(), contentType = 'application/json' } = {}) {
  return { method, headers: { 'x-forwarded-for': ip, 'content-type': contentType }, body }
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

  it('limits a client to five requests per rate window', async () => {
    delete process.env.RESEND_API_KEY
    const ip = nextIp()
    let response
    for (let attempt = 0; attempt < 6; attempt += 1) {
      response = createResponse()
      await handler(createRequest(validMessage(), { ip }), response)
    }
    assert.equal(response.statusCode, 429)
    assert.match(response.payload.error, /Too many requests/)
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
