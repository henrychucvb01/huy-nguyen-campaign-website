import { useEffect, useRef, useState } from 'react'

const results = {
  status: 'Final Certified Election Results',
  asOf: 'Results as of November 27, 2026, 12:33:31 PM PST. Certified on November 27, 2026, by the Los Angeles County Registrar-Recorder/County Clerk.',
  candidates: [
    { name: 'Huy “Henry” Nguyen', votes: 21388, percentage: 53.08, winner: true },
    { name: 'Susana Gonzalez Edmond', votes: 18906, percentage: 46.92, winner: false },
  ],
}

const voteLead = Math.abs(results.candidates[0].votes - results.candidates[1].votes)

function VictoryConfetti({ active }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return undefined
    let frame
    const colors = ['#d92c35', '#ffffff', '#244e90', '#f6c65b', '#73b8ef']
    const width = window.innerWidth
    const height = window.innerHeight
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = width * scale
    canvas.height = height * scale
    ctx.scale(scale, scale)
    const particles = Array.from({ length: 160 }, (_, i) => {
      const left = i % 2 === 0
      return {
        x: left ? 0 : width,
        y: height * 0.85,
        vx: (left ? 1 : -1) * (140 + Math.random() * 410),
        vy: -(340 + Math.random() * 650),
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 12,
        size: 5 + Math.random() * 7,
        color: colors[i % colors.length],
        delay: Math.random() * 0.22,
      }
    })
    const start = performance.now()
    function draw(now) {
      const t = (now - start) / 1000
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        const age = t - p.delay
        if (age < 0) continue
        const x = p.x + p.vx * (1 - Math.exp(-0.72 * age)) / 0.72
        const y = p.y + p.vy * age + 260 * age * age
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(p.angle + p.spin * age)
        ctx.globalAlpha = Math.max(0, Math.min(1, (3.8 - t) / 0.65))
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65)
        ctx.restore()
      }
      if (t < 3.8) frame = requestAnimationFrame(draw)
      else ctx.clearRect(0, 0, width, height)
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, width, height)
    }
  }, [active])

  return <canvas ref={canvasRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9999 }} />
}

export default function ElectionResults() {
  const sectionRef = useRef(null)
  const [isVisible, setIsVisible] = useState(() => !('IntersectionObserver' in window))

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true)
        observer.disconnect()
      }
    }, { threshold: 0.18 })

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      className={`election-results${isVisible ? ' is-visible' : ''}`}
      id="election-results"
      aria-labelledby="election-results-title"
    >
      <VictoryConfetti active={isVisible} />
      <div className="election-results__inner">
        <div className="election-results__heading">
          <p className="eyebrow eyebrow--light">{results.status}</p>
          <h2 id="election-results-title">2026 Election Results</h2>
          <p className="election-results__subtitle">
            Long Beach Community College District — Trustee Area 5
          </p>
        </div>

        <div className="election-results__cards">
          {results.candidates.map((candidate) => (
            <article
              className={`election-result${candidate.winner ? ' election-result--winner' : ''}`}
              key={candidate.name}
            >
              <h3>{candidate.name}</h3>
              <strong className="election-result__percentage">{candidate.percentage.toFixed(2)}%</strong>
              <p className="election-result__votes">
                {candidate.votes.toLocaleString('en-US')} <span>votes</span>
              </p>
            </article>
          ))}
        </div>

        <div
          className="election-results__bar"
          role="img"
          aria-label={`Vote comparison: ${results.candidates[0].name}, ${results.candidates[0].percentage.toFixed(2)} percent; ${results.candidates[1].name}, ${results.candidates[1].percentage.toFixed(2)} percent.`}
        >
          <span
            className="election-results__bar-nguyen"
            style={{ width: isVisible ? `${results.candidates[0].percentage}%` : '0%' }}
          />
          <span
            className="election-results__bar-edmond"
            style={{ width: isVisible ? `${results.candidates[1].percentage}%` : '0%' }}
          />
        </div>

        <p className="election-results__lead">
          +{voteLead.toLocaleString('en-US')} <span>Vote Margin</span>
        </p>
        <p className="election-results__disclaimer">{results.asOf}</p>
      </div>
    </section>
  )
}
