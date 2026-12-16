import { useCallback, useEffect, useRef, useState } from 'react'
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react'
import './PortfolioAssistant.css'

const API_URL = import.meta.env.VITE_AI_API_URL || '/api/chat'
const HISTORY_KEY = 'portfolio-assistant-history'
const MAX_HISTORY = 30
const SUGGESTED_QUESTIONS = [
  'Who is Amanuel?',
  'What programming languages does he know?',
  'Tell me about his projects.',
  'What are his achievements?',
  'What is his educational background?',
  'How can I contact him?',
]

function getSavedMessages() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved
      .filter((message) => (
        message
        && ['assistant', 'user'].includes(message.role)
        && typeof message.content === 'string'
        && typeof message.timestamp === 'number'
      ))
      .slice(-MAX_HISTORY)
  } catch (error) {
    console.warn('Unable to read assistant chat history.', error)
    return []
  }
}

function formatTime(timestamp) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(timestamp)
}

function PortfolioAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [messages, setMessages] = useState(getSavedMessages)
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const messagesRef = useRef(null)
  const closeTimerRef = useRef(null)
  const openFrameRef = useRef(0)
  const [greetingTimestamp] = useState(Date.now)

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-MAX_HISTORY)))
    } catch (error) {
      console.warn('Unable to save assistant chat history.', error)
    }
  }, [messages])

  const openChat = useCallback(() => {
    window.clearTimeout(closeTimerRef.current)
    window.cancelAnimationFrame(openFrameRef.current)
    setIsVisible(true)
    openFrameRef.current = window.requestAnimationFrame(() => setIsOpen(true))
  }, [])

  const closeChat = useCallback(() => {
    window.cancelAnimationFrame(openFrameRef.current)
    setIsOpen(false)
    window.clearTimeout(closeTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => setIsVisible(false), 220)
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') closeChat()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [closeChat, isOpen])

  useEffect(() => () => {
    window.clearTimeout(closeTimerRef.current)
    window.cancelAnimationFrame(openFrameRef.current)
  }, [])

  useEffect(() => {
    if (isOpen) messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isLoading, isOpen])

  async function sendMessage(messageText) {
    const content = messageText.trim()
    if (!content || isLoading) return

    const userMessage = { role: 'user', content, timestamp: Date.now() }
    const nextMessages = [...messages, userMessage].slice(-MAX_HISTORY)
    setMessages(nextMessages)
    setInput('')
    setErrorMessage('')
    setIsLoading(true)

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.slice(-12).map(({ role, content: text }) => ({ role, content: text })),
        }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'The assistant could not respond right now.')
      if (typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('The assistant returned an empty response. Please try again.')
      }

      setMessages((current) => [...current, {
        role: 'assistant',
        content: data.reply.trim(),
        timestamp: Date.now(),
      }].slice(-MAX_HISTORY))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="portfolio-assistant">
      <section
        id="assistant-panel"
        className={`assistant-panel ${isOpen ? 'assistant-panel-open' : 'assistant-panel-closing'}`}
        aria-label="Portfolio AI assistant"
        aria-hidden={!isOpen}
        inert={!isOpen}
        style={{ display: isVisible || isOpen ? 'flex' : 'none' }}
      >
        <header className="assistant-header">
          <span className="assistant-avatar"><Bot size={19} aria-hidden="true" /></span>
          <div className="assistant-heading">
            <strong>Portfolio assistant</strong>
            <span><i /> Here to help</span>
          </div>
          <button className="assistant-icon-button" type="button" onClick={closeChat} aria-label="Close chat">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="assistant-messages" ref={messagesRef} aria-live="polite" aria-relevant="additions text">
          <div className="assistant-message assistant-message-bot">
            <p>Hi! I can answer questions about Amanuel’s background, skills, projects, and ways to get in touch.</p>
            <time>{formatTime(greetingTimestamp)}</time>
          </div>
          {messages.map((message, index) => (
            <div className={`assistant-message assistant-message-${message.role}`} key={`${message.timestamp}-${index}`}>
              <p>{message.content}</p>
              <time>{formatTime(message.timestamp)}</time>
            </div>
          ))}
          {isLoading && (
            <div className="assistant-message assistant-message-bot assistant-typing" role="status" aria-label="Assistant is typing">
              <span /><span /><span />
            </div>
          )}
          {errorMessage && <p className="assistant-error" role="alert">{errorMessage}</p>}
          {messages.length === 0 && (
            <div className="assistant-suggestions">
              <span>TRY ASKING</span>
              {SUGGESTED_QUESTIONS.map((question) => (
                <button type="button" key={question} onClick={() => sendMessage(question)} disabled={isLoading}>
                  {question}
                </button>
              ))}
            </div>
          )}
        </div>

        <form className="assistant-form" onSubmit={handleSubmit}>
          <label className="assistant-sr-only" htmlFor="assistant-input">Ask about Amanuel</label>
          <input
            id="assistant-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask me anything..."
            maxLength={1200}
            autoComplete="off"
            disabled={isLoading}
          />
          <button type="submit" aria-label="Send message" disabled={isLoading || !input.trim()}>
            <Send size={17} aria-hidden="true" />
          </button>
        </form>
        <div className="assistant-footer"><Sparkles size={12} aria-hidden="true" /> Answers are based on the portfolio</div>
      </section>

      <button
        type="button"
        className={`assistant-launcher ${isOpen ? 'assistant-launcher-open' : ''}`}
        onClick={() => isOpen ? closeChat() : openChat()}
        aria-label={isOpen ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-expanded={isOpen}
        aria-controls="assistant-panel"
      >
        {isOpen ? <X size={23} aria-hidden="true" /> : <><MessageCircle size={22} aria-hidden="true" /><span className="assistant-launcher-spark"><Sparkles size={11} aria-hidden="true" /></span></>}
      </button>
    </div>
  )
}

export default PortfolioAssistant
