import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Braces,
  Camera,
  Check,
  Code2,
  Database,
  ExternalLink,
  Menu,
  Moon,
  Monitor,
  Send,
  Sparkles,
  Sun,
  Terminal,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { portfolio, skillGroups } from './data/portfolio'
import AnimatedBackground from './components/AnimatedBackground'
import HomeBackground from './components/HomeBackground'
import NeonCursor from './components/NeonCursor'
import PortfolioAssistant from './components/PortfolioAssistant'

const CURRENT_YEAR = new Date().getFullYear()
const ROLES = ['Full-Stack Developer', 'Frontend Developer', 'Digital Problem Solver']

const reveal = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

function RoleCycler() {
  const [roleIndex, setRoleIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setRoleIndex((current) => (current + 1) % ROLES.length)
      }
    }, 3000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={roleIndex}
        className="role-current"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.25 }}
      >
        {ROLES[roleIndex]}
      </motion.span>
    </AnimatePresence>
  )
}

function CVLink({ quiet = false }) {
  const className = quiet ? 'button button-quiet' : 'cv-button'
  return portfolio.cvUrl
    ? <a className={className} href={portfolio.cvUrl} download>Download CV <ArrowDown size={14} /></a>
    : <button type="button" className={className} disabled title="Add your CV file to enable downloads">Download CV <ArrowDown size={14} /></button>
}

function SectionHeading({ eyebrow, children, note }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow"><span className="eyebrow-dot" />{eyebrow}</p>
        <h2>{children}</h2>
      </div>
      {note && <p className="section-note">{note}</p>}
    </div>
  )
}

function PlaceholderLink({ icon: Icon, label, href }) {
  if (href) {
    return <a className="placeholder-link" href={href} target="_blank" rel="noreferrer"><Icon size={16} aria-hidden="true" />{label}<ArrowUpRight size={12} aria-hidden="true" /></a>
  }
  return (
    <span className="placeholder-link" aria-label={`${label} link not added yet`}>
      <Icon size={16} aria-hidden="true" />
      {label}
      <span className="placeholder-hint">soon</span>
    </span>
  )
}

function ProjectPreview({ project }) {
  const [screenshotLoaded, setScreenshotLoaded] = useState(false)
  const [screenshotFailed, setScreenshotFailed] = useState(false)
  const screenshotUrl = project.liveUrl
    ? `https://image.thum.io/get/width/1000/crop/650/noanimate/wait/3/${project.liveUrl}`
    : null

  return (
    <div className={`project-preview project-preview-${project.previewType} ${screenshotLoaded ? 'has-screenshot' : ''}`}>
      {screenshotUrl && !screenshotFailed && (
        <img
          className="live-site-screenshot"
          src={screenshotUrl}
          alt={`Screenshot of the ${project.name} live demo`}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          onLoad={() => setScreenshotLoaded(true)}
          onError={() => setScreenshotFailed(true)}
        />
      )}
      <div className={`project-preview-art ${screenshotLoaded ? 'preview-art-hidden' : ''}`} aria-hidden="true">
        <div className="preview-topbar">
          <span className="preview-brand">{project.previewType === 'cafe' ? 'heaven.' : project.previewType === 'stream' ? 'NETFLIX' : project.previewType === 'search' ? 'CINÉ' : project.previewType === 'store' ? 'amazon' : 'APPLE'}<i /></span>
          <div className="preview-toplinks"><span /><span /><span /></div>
          <span className="preview-avatar">{project.previewType === 'cafe' ? 'A' : project.previewType === 'stream' ? '▶' : '✦'}</span>
        </div>
        {project.previewType === 'cafe' ? (
          <div className="cafe-preview">
            <div className="cafe-sidebar"><b>H</b><span /><span /><span /><span /></div>
            <div className="cafe-content">
              <div className="cafe-welcome"><small>MONDAY, 09:41 AM</small><b>Your cafe,<br />in good hands.</b><i /></div>
              <div className="cafe-stats"><span><small>ORDERS TODAY</small><b>128 <em>↗ 12%</em></b></span><span><small>REVENUE</small><b>$2,840</b></span></div>
              <div className="cafe-chart"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            </div>
          </div>
        ) : project.previewType === 'stream' ? (
          <div className="stream-preview">
            <div className="stream-nav"><b>NETFLIX</b><span>Home　 Series　 Films　 My List</span></div>
            <div className="stream-hero"><small>FEATURED TODAY</small><strong>THE<br />LAST<br />FRONTIER</strong><span>✦　Trending #1 this week</span><i>▶ &nbsp; Play</i></div>
            <div className="stream-row"><b>Trending now</b><div>{['01', '02', '03', '04', '05'].map((n) => <span key={n}>{n}</span>)}</div></div>
          </div>
          ) : (
          <div className={`generic-preview generic-preview-${project.previewType}`}>
            {project.previewType === 'search' ? (
              <>
                <div className="generic-search"><span>⌕</span> Search movies and series...</div>
                <div className="generic-section-label">POPULAR THIS WEEK <span>VIEW ALL ↗</span></div>
                <div className="generic-poster-row">{['NIGHT', 'ORBIT', 'AFTER', 'NORTH'].map((title, posterIndex) => <div className={`generic-poster poster-${posterIndex + 1}`} key={title}><b>{title}</b><small>FILM · 2025</small></div>)}</div>
              </>
            ) : project.previewType === 'store' ? (
              <>
                <div className="generic-banner"><small>EVERYDAY FINDS, MADE EASY</small><b>Find your<br />next favorite.</b><i>Shop now　→</i></div>
                <div className="generic-section-label">POPULAR PICKS <span>SEE MORE ↗</span></div>
                <div className="generic-product-row"><i /><i /><i /><i /></div>
              </>
            ) : (
              <>
                <div className="generic-product-hero"><small>BUILT FOR WHAT’S NEXT</small><b>Make room<br />for wonder.</b><span>Explore the latest →</span><i /></div>
                <div className="generic-product-links"><span>Mac</span><span>iPhone</span><span>iPad</span><span>Watch</span></div>
              </>
            )}
          </div>
        )}
      </div>
      <span className="preview-label">{project.type}</span>
    </div>
  )
}

function SkillsSection() {
  const sectionRef = useRef(null)
  const skillIcons = [Monitor, Braces, Database, Terminal]
  const technologies = skillGroups.flatMap(({ skills }) => skills)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    let observer
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          section.dataset.skillsVisible = 'true'
          observer.disconnect()
        }
      }, { threshold: 0.12 })
      observer.observe(section)
    } else {
      section.dataset.skillsVisible = 'true'
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reducedMotion.matches) {
      return () => observer?.disconnect()
    }

    let activeCard = null
    let pendingCard = null
    let pendingX = 0
    let pendingY = 0
    let frame = 0

    function resetCard() {
      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
      if (!activeCard) return
      activeCard.style.setProperty('--skill-tilt-x', '0deg')
      activeCard.style.setProperty('--skill-tilt-y', '0deg')
      activeCard = null
      pendingCard = null
    }

    function handlePointerMove(event) {
      const target = event.target instanceof Element ? event.target : null
      const card = target?.closest('.skill-card')
      if (!card || !section.contains(card)) {
        resetCard()
        return
      }

      const bounds = card.getBoundingClientRect()
      pendingX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 5
      pendingY = ((event.clientY - bounds.top) / bounds.height - 0.5) * -5
      pendingCard = card

      if (!frame) {
        frame = window.requestAnimationFrame(() => {
          frame = 0
          const nextCard = pendingCard
          if (activeCard && activeCard !== nextCard) {
            activeCard.style.setProperty('--skill-tilt-x', '0deg')
            activeCard.style.setProperty('--skill-tilt-y', '0deg')
          }
          activeCard = nextCard
          activeCard?.style.setProperty('--skill-tilt-x', `${pendingY}deg`)
          activeCard?.style.setProperty('--skill-tilt-y', `${pendingX}deg`)
        })
      }
    }

    function handlePointerOut(event) {
      const fromCard = event.target instanceof Element ? event.target.closest('.skill-card') : null
      const toCard = event.relatedTarget instanceof Element ? event.relatedTarget.closest('.skill-card') : null
      if (fromCard && fromCard !== toCard) resetCard()
    }

    section.addEventListener('pointermove', handlePointerMove, { passive: true })
    section.addEventListener('pointerout', handlePointerOut, { passive: true })

    return () => {
      observer?.disconnect()
      section.removeEventListener('pointermove', handlePointerMove)
      section.removeEventListener('pointerout', handlePointerOut)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="skills section-wrap section-block" id="skills" ref={sectionRef}>
      <SectionHeading eyebrow="THE TOOLKIT" note="A growing set of tools for making ideas real.">What I work with<span className="heading-period">.</span></SectionHeading>
      <div className="skills-grid">
        {skillGroups.map((group, index) => {
          const Icon = skillIcons[index]
          return (
            <article
              className="skill-card"
              key={group.name}
              style={{ '--skill-delay': `${index * 110}ms` }}
            >
              <div className="skill-card-head"><span className="skill-icon"><Icon size={19} /></span><span className="skill-index">0{index + 1}</span></div>
              <h3>{group.name}</h3>
              <p>{group.description}</p>
              <div className="skill-progress-track" aria-hidden="true"><span className="skill-progress-fill" /></div>
              <ul>{group.skills.map((skill) => <li key={skill}><span className="skill-check"><Check size={11} /></span>{skill}</li>)}</ul>
              <div className="skill-card-glow" />
            </article>
          )
        })}
      </div>
      <div className="skills-ticker" aria-label="Technologies in my toolkit">
        <div className="skills-ticker-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <div className="skills-ticker-group" key={copy}>
              {technologies.map((technology, index) => (
                <span className="skills-ticker-item" key={`${technology}-${index}`}>{technology}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="skills-footnote"><span /> Skills listed are part of my current toolkit — I’m always adding to it.</p>
    </section>
  )
}

const ACCENT_OPTIONS = [
  { id: 'pink', label: 'Pink' },
  { id: 'violet', label: 'Violet' },
  { id: 'blue', label: 'Blue' },
]

function getSavedPreference(key, allowedValues, fallback) {
  try {
    const saved = window.localStorage.getItem(key)
    return allowedValues.includes(saved) ? saved : fallback
  } catch (error) {
    console.warn('Unable to read saved appearance preference.', error)
    return fallback
  }
}

function App() {
  const portraitMotionRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isSubmittingContact, setIsSubmittingContact] = useState(false)
  const [contactFeedback, setContactFeedback] = useState(null)
  const contactRequestInProgress = useRef(false)
  const [mode, setMode] = useState(() => getSavedPreference('portfolio-mode', ['dark', 'light'], 'dark'))
  const [accent, setAccent] = useState(() => getSavedPreference('portfolio-accent', ACCENT_OPTIONS.map(({ id }) => id), 'pink'))
  const navItems = [
    { label: 'Home', id: 'home', icon: Sparkles },
    { label: 'About', id: 'about', icon: Monitor },
    { label: 'Projects', id: 'projects', icon: Code2 },
    { label: 'Services', id: 'services', icon: Database },
    { label: 'Contact', id: 'contact', icon: Send },
  ]

  useEffect(() => {
    const root = document.documentElement
    const updateVisibility = () => {
      root.dataset.pageHidden = String(document.hidden)
    }

    updateVisibility()
    document.addEventListener('visibilitychange', updateVisibility)
    return () => {
      document.removeEventListener('visibilitychange', updateVisibility)
      delete root.dataset.pageHidden
    }
  }, [])

  useEffect(() => {
    const portrait = portraitMotionRef.current
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    if (!portrait || !finePointer.matches || reducedMotion.matches) return undefined

    let frame = 0
    let pointerX = 0
    let pointerY = 0

    function updateTilt(event) {
      if (reducedMotion.matches) {
        resetTilt()
        return
      }

      pointerX = event.clientX
      pointerY = event.clientY

      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const bounds = portrait.getBoundingClientRect()
        const x = (pointerX - bounds.left) / bounds.width - 0.5
        const y = (pointerY - bounds.top) / bounds.height - 0.5
        portrait.style.setProperty('--portrait-tilt-x', `${-y * 7}deg`)
        portrait.style.setProperty('--portrait-tilt-y', `${x * 8}deg`)
        portrait.style.setProperty('--portrait-shift-x', `${x * 3}px`)
        portrait.style.setProperty('--portrait-shift-y', `${y * 3}px`)
      })
    }

    function resetTilt() {
      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
      portrait.style.setProperty('--portrait-tilt-x', '0deg')
      portrait.style.setProperty('--portrait-tilt-y', '0deg')
      portrait.style.setProperty('--portrait-shift-x', '0px')
      portrait.style.setProperty('--portrait-shift-y', '0px')
    }

    portrait.addEventListener('pointermove', updateTilt, { passive: true })
    portrait.addEventListener('pointerleave', resetTilt)

    return () => {
      portrait.removeEventListener('pointermove', updateTilt)
      portrait.removeEventListener('pointerleave', resetTilt)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.mode = mode
    root.dataset.accent = accent
    try {
      window.localStorage.setItem('portfolio-mode', mode)
      window.localStorage.setItem('portfolio-accent', accent)
    } catch (error) {
      console.warn('Unable to save appearance preferences.', error)
    }
  }, [mode, accent])

  async function handleContactSubmit(event) {
    event.preventDefault()
    if (contactRequestInProgress.current) return

    const formElement = event.currentTarget
    const formData = new FormData(formElement)
    const values = Object.fromEntries(
      ['name', 'email', 'subject', 'message'].map((field) => [field, String(formData.get(field) || '').trim()]),
    )
    const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/

    if (Object.values(values).some((value) => !value)) {
      setContactFeedback({ type: 'error', message: 'Please complete all fields before sending your message.' })
      return
    }
    if (!emailPattern.test(values.email)) {
      setContactFeedback({ type: 'error', message: 'Please enter a valid email address.' })
      return
    }

    contactRequestInProgress.current = true
    setIsSubmittingContact(true)
    setContactFeedback(null)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      let result
      try {
        result = await response.json()
      } catch {
        throw new Error('The contact service returned an unexpected response. Please try again.')
      }

      if (!response.ok) {
        const message = typeof result?.error === 'string' ? result.error : 'Your message could not be sent. Please try again.'
        throw new Error(message)
      }

      formElement.reset()
      setContactFeedback({ type: 'success', message: 'Thanks — your message has been sent. I’ll be in touch soon.' })
    } catch (error) {
      const message = error instanceof TypeError
        ? 'Unable to reach the contact service. Please try again later.'
        : error.message
      setContactFeedback({ type: 'error', message })
    } finally {
      contactRequestInProgress.current = false
      setIsSubmittingContact(false)
    }
  }

  return (
    <>
      <NeonCursor />
      <AnimatedBackground />
      <a className="social-watermark" href={portfolio.instagramUrl} target="_blank" rel="noreferrer" aria-label="Visit Amanuel on Instagram, @amani_gebre">
        <Camera size={24} aria-hidden="true" />
        <span>INSTAGRAM</span>
        <strong>@AMANI_GEBRE</strong>
      </a>
      <header className="site-header">
        <button className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
          {navItems.map(({ label, id, icon: Icon }, index) => (
            <a className={index === 0 ? 'nav-home' : ''} key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>
              <Icon size={13} aria-hidden="true" />{label}
            </a>
          ))}
          <div className="theme-controls" aria-label="Appearance settings">
            <div className="accent-picker" role="group" aria-label="Accent color">
              {ACCENT_OPTIONS.map(({ id, label }) => (
                <button
                  className={`accent-swatch accent-swatch-${id}`}
                  key={id}
                  type="button"
                  aria-label={`${label} accent color`}
                  aria-pressed={accent === id}
                  onClick={() => setAccent(id)}
                />
              ))}
            </div>
            <span className="theme-control-divider" />
            <button
              className="mode-toggle"
              type="button"
              onClick={() => setMode((current) => current === 'dark' ? 'light' : 'dark')}
              aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
            >
              {mode === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <HomeBackground />
          <div className="hero-copy">
            <motion.div initial="hidden" animate="visible" variants={reveal}>
              <p className="availability"><span className="pulse-dot" /> OPEN TO OPPORTUNITIES <span className="availability-divider">/</span> ETHIOPIA</p>
              <h1>Hi, I’m<br /><span className="gradient-text">Amanuel Gebrie<br /></span></h1>
              <p className="hero-subheading"> Full-Stack Developer</p>
              <div className="role-line"><span className="role-prefix">Currently exploring</span><RoleCycler /><span className="role-cursor" /></div>
              <p className="hero-intro">I build modern, responsive, and user-friendly web applications, transforming ideas into meaningful digital experiences.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#projects">Explore my work <ArrowUpRight size={17} /></a>
                <CVLink quiet />
              </div>
              <div className="hero-socials">
                <PlaceholderLink icon={Code2} label="GitHub" href={portfolio.githubUrl} />
                <span className="social-separator" />
                <PlaceholderLink icon={ExternalLink} label="LinkedIn" href={portfolio.linkedinUrl} />
                <span className="social-separator" />
                <PlaceholderLink icon={X} label="Twitter" href={portfolio.twitterUrl} />
              </div>
            </motion.div>
          </div>
          <motion.div className="hero-visual" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, delay: 0.15 }}>
            <div className="visual-orbit orbit-outer" /><div className="visual-orbit orbit-inner" />
            <div className="visual-grid" />
            <div className="portrait-motion-shell" ref={portraitMotionRef}>
              <div className="portrait-card">
                <div className="portrait-top"><span>PROFILE / 001</span><span className="portrait-status"><i /> ONLINE</span></div>
                <div className="portrait-art">
                  <img
                    className="portrait-photo"
                    src="/images/amanuel-profile.jpg"
                    alt="Portrait of Amanuel Gebrie Tamir"
                    width="1254"
                    height="1254"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                  />
                  <span className="portrait-caption">A CREATIVE<br />MIND AT WORK</span>
                </div>
                <div className="portrait-bottom"><span>AMANUEL GEBRIE TAMIR</span><span>9°35' N — 37°22' E</span></div>
              </div>
            </div>
            <div className="float-chip chip-code"><Code2 size={15} /> <span>Building with purpose</span></div>
            <span className="visual-index">01 — 04</span>
          </motion.div>
          <a className="scroll-cue" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDownRight size={15} /></a>
        </section>

        <section className="about section-wrap section-block" id="about">
          <SectionHeading eyebrow="A LITTLE ABOUT ME" note="Curiosity in, good software out.">Thoughtful code.<br /><span className="muted-heading">Meaningful impact.</span></SectionHeading>
          <div className="about-content">
            <motion.p className="about-lead" variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }}>
              I’m a software engineering student at <strong>Bahir Dar University</strong>, drawn to the craft of building things that make everyday work a little better.
            </motion.p>
            <motion.div className="about-details" variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }}>
              <p>My journey started with a curiosity about how the web works and grew into a love for the whole process — shaping an idea, designing an interface, and bringing it to life with code. I’m especially interested in full-stack development: connecting thoughtful frontends with dependable backends.</p>
              <p>I enjoy solving practical problems, learning by making, and collaborating with people who care about the details. My goal is to grow into a well-rounded developer and build technology that is accessible, useful, and made with intention.</p>
              <a className="text-link" href="#journey">A bit more about my journey <ArrowRight size={16} /></a>
            </motion.div>
          </div>
          <div className="about-stats">
            <div><span className="stat-number">2nd</span><span className="stat-label">PLACE / CURSOR AI</span></div>
            <div><span className="stat-number">2025</span><span className="stat-label">BAHIR DAR HACKATHON</span></div>
            <div className="stat-note"><span className="stat-star">✳</span> Always learning.<br />Always building.</div>
          </div>
        </section>

        <SkillsSection />

        <section className="projects section-wrap section-block" id="projects">
          <SectionHeading eyebrow="SELECTED WORK" note="Small details. Real-world thinking.">Things I’ve built<span className="heading-period">.</span></SectionHeading>
          <div className="projects-list">
            {portfolio.projects.map((project, index) => (
              <motion.article className={`project-card project-card-${index + 1}`} key={project.name} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }}>
                <ProjectPreview project={project} />
                <div className="project-info">
                  <div className="project-meta"><span>0{index + 1} / FEATURED PROJECT</span><span>{project.type}</span></div>
                  <h3>{project.name}<span className="project-arrow"><ArrowUpRight size={21} /></span></h3>
                  <p>{project.description}</p>
                  <div className="project-tech">{project.technologies.map((tech) => <span key={tech}>{tech}</span>)}</div>
                  <div className="project-links"><PlaceholderLink icon={Code2} label="Source code" href={project.githubUrl} /><PlaceholderLink icon={ExternalLink} label="Live preview" href={project.liveUrl} /></div>
                </div>
              </motion.article>
            ))}
          </div>
          <div className="projects-footer"><span>MORE PROJECTS IN PROGRESS</span><span className="projects-footer-line" /><Sparkles size={15} /></div>
        </section>

        <section className="services section-wrap section-block" id="services">
          <SectionHeading eyebrow="WHAT I CAN HELP WITH" note="Creative thinking and code, from the first sketch to the final details.">Services &amp; strengths<span className="heading-period">.</span></SectionHeading>
          <div className="services-grid">
            <motion.article className="service-card" variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }}>
              <span className="service-icon"><Code2 size={22} /></span>
              <p className="service-number">01 / BUILD</p>
              <h3>Web development</h3>
              <p>I build useful web applications with React, JavaScript, and modern web technologies, with care for both the interface and what powers it.</p>
              <div className="service-tags"><span>React</span><span>JavaScript</span><span>Node.js</span></div>
            </motion.article>
            <motion.article className="service-card" variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} transition={{ delay: 0.08 }}>
              <span className="service-icon"><Database size={22} /></span>
              <p className="service-number">02 / CONNECT</p>
              <h3>Full-stack features</h3>
              <p>I connect frontend experiences to backend services and databases, building practical flows with APIs, Express, and PostgreSQL.</p>
              <div className="service-tags"><span>REST APIs</span><span>Express</span><span>SQL</span></div>
            </motion.article>
            <motion.article className="service-card" variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} transition={{ delay: 0.16 }}>
              <span className="service-icon"><Monitor size={22} /></span>
              <p className="service-number">03 / REFINE</p>
              <h3>Responsive interfaces</h3>
              <p>I create clear, responsive layouts that feel considered on desktop and mobile, with accessible details and straightforward interactions.</p>
              <div className="service-tags"><span>CSS</span><span>Responsive design</span><span>Accessibility</span></div>
            </motion.article>
          </div>
        </section>

        <section className="journey section-wrap section-block" id="journey">
          <SectionHeading eyebrow="THE JOURNEY SO FAR" note="Learning never really has a finish line.">Milestones & momentum<span className="heading-period">.</span></SectionHeading>
          <div className="journey-layout">
            <div className="timeline">
              <motion.article className="timeline-item featured-milestone" variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }}>
                <span className="timeline-marker"><Sparkles size={15} /></span>
                <div className="timeline-date">2025 <span>· RECOGNITION</span></div>
                <h3>Second place, Cursor AI Hackathon</h3>
                <p>Recognized at Bahir Dar University for building with curiosity, creativity, and AI-assisted tools.</p>
                <span className="award-tag">2ND PLACE <span>↗</span></span>
              </motion.article>
              <motion.article className="timeline-item" variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.4 }}>
                <span className="timeline-marker"><span /></span>
                <div className="timeline-date">EDUCATION</div>
                <h3>Software Engineering</h3>
                <p>Bachelor’s degree at Bahir Dar University. Building a strong foundation in engineering and learning through projects.</p>
              </motion.article>
              <div className="timeline-item timeline-future"><span className="timeline-marker"><ArrowDown size={14} /></span><div className="timeline-date">NEXT UP <span>· IN PROGRESS</span></div><h3>More good things ahead.</h3><p>Growing my craft, building useful products, and staying open to new opportunities.</p></div>
            </div>
            <aside className="journey-aside"><div className="journey-aside-icon"><Sparkles size={23} /></div><p className="eyebrow">MY NORTH STAR</p><p className="journey-quote">“Build things that are <span>useful, thoughtful,</span> and a little delightful.”</p><span className="journey-signoff">— Amanuel</span><div className="journey-aside-grid" /></aside>
          </div>
        </section>

        <section className="contact section-wrap section-block" id="contact">
          <div className="contact-heading">
            <p className="eyebrow"><span className="eyebrow-dot" /> HAVE A GOOD IDEA?</p>
            <h2>Let’s make<br />something <span className="gradient-text">matter.</span></h2>
            <p>I’m open to opportunities, collaborations, and conversations about building for the web. My inbox is always open.</p>
            <div className="contact-details">
              <div><span>EMAIL</span>{portfolio.emails.map((email) => <a className="contact-detail-link" href={`mailto:${email}`} key={email}>{email}</a>)}<a className="contact-detail-link" href={`tel:${portfolio.phone}`}>{portfolio.phone}</a></div>
              <div><span>FIND ME ON</span><div className="contact-socials"><PlaceholderLink icon={Code2} label="GitHub" href={portfolio.githubUrl} /><PlaceholderLink icon={ExternalLink} label="LinkedIn" href={portfolio.linkedinUrl} /><PlaceholderLink icon={Camera} label="Instagram" href={portfolio.instagramUrl} /><PlaceholderLink icon={Send} label="Telegram" href={portfolio.telegramUrl} /><PlaceholderLink icon={X} label="Twitter" href={portfolio.twitterUrl} /></div></div>
            </div>
          </div>
          <form className="contact-form" onSubmit={handleContactSubmit}>
            <p className="form-topline">SEND A NOTE <span>01 — 04</span></p>
            <label htmlFor="contact-name">Your name</label>
            <input id="contact-name" name="name" placeholder="How should I call you?" maxLength="100" required />
            <label htmlFor="contact-email">Email address</label>
            <input id="contact-email" name="email" type="email" maxLength="254" placeholder="you@example.com" required />
            <label htmlFor="contact-subject">Subject</label>
            <input id="contact-subject" name="subject" placeholder="What’s on your mind?" maxLength="150" required />
            <label htmlFor="contact-message">Your message</label>
            <textarea id="contact-message" name="message" rows="3" maxLength="5000" placeholder="Tell me a little about it..." required />
            <button type="submit" className="button button-primary submit-button" disabled={isSubmittingContact}>
              {isSubmittingContact ? <>Sending message <span className="form-spinner" aria-hidden="true" /></> : <>Send Message <Send size={16} /></>}
            </button>
            {contactFeedback && (
              <p className={`form-feedback${contactFeedback.type === 'error' ? ' form-feedback-error' : ''}`} role={contactFeedback.type === 'error' ? 'alert' : 'status'}>
                {contactFeedback.message}
              </p>
            )}
            <p className="form-note">Your message is sent directly to my inbox — no email app needed.</p>
          </form>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand"><a className="wordmark" href="#home"><span className="wordmark-mark">a<span>.</span></span><span className="wordmark-name">Amanuel <b>Gebrie</b></span></a><p>Software engineering student, full-stack developer, and enthusiastic maker of useful things.</p></div>
          <div className="footer-nav"><span>EXPLORE</span>{navItems.map(({ label, id }) => <a key={id} href={`#${id}`}>{label}</a>)}<a href="#skills">Skills</a><a href="#journey">Journey</a></div>
          <a href="#home" className="back-top">BACK TO TOP <span><ArrowUp size={16} /></span></a>
        </div>
        <div className="footer-bottom section-wrap"><span>© {CURRENT_YEAR} {portfolio.name}. MADE WITH INTENTION.</span><span>DESIGNED & BUILT BY AMANUEL <span className="footer-spark">✳</span></span></div>
      </footer>
      <PortfolioAssistant />
    </>
  )
}

export default App
