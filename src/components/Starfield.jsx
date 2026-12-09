import { useEffect, useRef } from 'react'

/* Ethereal deep-space backdrop: drifting nebula glows + a field of
   twinkling stars. Drawn once to a full-viewport canvas, redrawn on
   resize. Deterministic (seeded RNG) so it doesn't reshuffle on every
   paint. Pink + moonlight + lilac washes — no teal. */
export default function Starfield() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf = 0

    function draw() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      ctx.fillStyle = '#06050E'
      ctx.fillRect(0, 0, w, h)

      const glow = (cx, cy, r, col) => {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        g.addColorStop(0, col)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }
      // nebula washes, positioned proportionally to the viewport
      glow(w * 0.12, h * 0.1, Math.max(w, h) * 0.55, 'rgba(255,156,203,0.12)') // pink, top-left
      glow(w * 0.9, h * 0.2, Math.max(w, h) * 0.48, 'rgba(175,182,255,0.10)') // moonlight, top-right
      glow(w * 0.5, h * 0.92, Math.max(w, h) * 0.6, 'rgba(198,169,242,0.07)') // lilac, bottom
      glow(w * 0.82, h * 0.8, Math.max(w, h) * 0.38, 'rgba(247,206,138,0.05)') // gold ember

      // seeded RNG so the field is stable across redraws
      let s = 20261209
      const rnd = () => {
        s = (s * 1103515245 + 12345) & 0x7fffffff
        return s / 0x7fffffff
      }
      const count = Math.round((w * h) / 3400)
      for (let i = 0; i < count; i++) {
        const px = rnd() * w
        const py = rnd() * h
        const r = rnd() * 1.5 + 0.25
        const a = rnd() * 0.7 + 0.12
        const k = rnd()
        let col = 'rgba(241,238,255,' // starlight
        if (k > 0.86) col = 'rgba(255,194,224,' // warm pink star
        else if (k > 0.72) col = 'rgba(203,210,255,' // cool moonlight star
        ctx.beginPath()
        ctx.arc(px, py, r, 0, 7)
        ctx.fillStyle = col + a + ')'
        ctx.fill()
        if (r > 1.25) {
          ctx.strokeStyle = col + a * 0.5 + ')'
          ctx.lineWidth = 0.6
          ctx.beginPath()
          ctx.moveTo(px - r * 2.4, py)
          ctx.lineTo(px + r * 2.4, py)
          ctx.moveTo(px, py - r * 2.4)
          ctx.lineTo(px, py + r * 2.4)
          ctx.stroke()
        }
      }
    }

    const onResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(draw)
    }
    draw()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={ref} className="starfield" aria-hidden="true" />
}
