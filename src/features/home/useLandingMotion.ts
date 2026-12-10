import { useEffect } from 'react'

const MOTION_CSS = `
.hx-rv{opacity:0;transform:translateY(32px);transition:opacity .85s cubic-bezier(.2,.8,.2,1),transform .85s cubic-bezier(.2,.8,.2,1)}
.hx-rv.hx-in{opacity:1;transform:none}
.hx-prog{position:fixed;left:0;right:0;top:68px;height:3px;z-index:49;pointer-events:none;opacity:0;transition:opacity .3s}
.hx-prog.show{opacity:1}
.hx-prog i{position:absolute;inset:0;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#14A3A5,#5FD4CF 60%,#FF7A3D)}
.hx-prog b{position:absolute;top:50%;width:11px;height:11px;margin:-5.5px 0 0 -5.5px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px #14A3A5,0 0 12px rgba(20,163,165,.8)}
.hx-prog span{position:absolute;top:10px;padding:3px 7px;border-radius:6px;font:600 10.5px ui-monospace,Menlo,Consolas,monospace;color:#fff;background:rgba(16,32,43,.85);white-space:nowrap}
.hx-spot{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(320px circle at var(--mx,50%) var(--my,50%),rgba(95,212,207,.17),transparent 60%)}
.hx-spot.w{background:radial-gradient(320px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.2),transparent 60%)}
.hx-spot.a{background:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),rgba(255,193,94,.16),transparent 60%)}
:hover>.hx-spot{opacity:1}
.hx-go,.hx-cta-btn,.hl-btn{position:relative;overflow:hidden;transition:transform .3s cubic-bezier(.2,.8,.2,1),background .15s,box-shadow .2s!important}
.hx-go::after,.hx-cta-btn::after,.hl-btn::after{content:'';position:absolute;top:0;bottom:0;left:-60%;width:38%;pointer-events:none;background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent);transform:skewX(-20deg);animation:hxShine 4s ease-in-out infinite}
@keyframes hxShine{0%,62%{left:-60%}100%{left:130%}}
.hx-cglow{position:absolute;left:0;top:0;width:560px;height:560px;margin:-280px 0 0 -280px;border-radius:50%;z-index:-1;pointer-events:none;opacity:0;transition:transform .6s cubic-bezier(.2,.8,.2,1),opacity .5s;background:radial-gradient(closest-side,rgba(20,163,165,.22),rgba(255,122,61,.06) 60%,transparent)}
.hx-cglow.on{opacity:1}
.hx-in h2,h2.hx-in{animation:hxWipe 1.15s .1s cubic-bezier(.75,0,.2,1) both}
@keyframes hxWipe{from{clip-path:inset(-25% 100% -25% 0)}to{clip-path:inset(-25% -6% -25% 0)}}
.hx-rv:not(.hx-in) [data-stagger]>*,.hx-rv:not(.hx-in)[data-stagger]>*{opacity:0}
.hx-in [data-stagger]>*,.hx-in[data-stagger]>*{animation:hxStag .9s cubic-bezier(.2,.8,.2,1) var(--d,0ms) both}
@keyframes hxStag{from{opacity:0;filter:blur(10px)}to{opacity:1;filter:none}}
`

/**
 * Landing-page motion from the prototype:
 * scroll reveal, a "timecode" scroll progress bar, cursor spotlights and
 * tilt on cards ([data-spot]), magnetic CTA buttons and a hero glow.
 * Everything is skipped when the user prefers reduced motion.
 */
export function useLandingMotion(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const host = root.current
    if (!host) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let style = document.getElementById('hx-motion-css')
    if (!style) {
      style = document.createElement('style')
      style.id = 'hx-motion-css'
      style.textContent = MOTION_CSS
      document.head.appendChild(style)
    }

    const offs: Array<() => void> = []
    const added: HTMLElement[] = []
    const on = <K extends keyof HTMLElementEventMap>(
      el: HTMLElement | Window,
      ev: K,
      fn: (e: HTMLElementEventMap[K]) => void,
      opts?: AddEventListenerOptions,
    ) => {
      el.addEventListener(ev, fn as EventListener, opts)
      offs.push(() => el.removeEventListener(ev, fn as EventListener, opts))
    }

    /* Scroll reveal for every section after the hero. */
    const revealed: HTMLElement[] = []
    let io: IntersectionObserver | null = null
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((x) => {
            if (x.isIntersecting) {
              x.target.classList.add('hx-in')
              io?.unobserve(x.target)
            }
          }),
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      )
      ;[...host.querySelectorAll<HTMLElement>('section')].slice(1).forEach((section) => {
        ;[...section.querySelectorAll<HTMLElement>(':scope > div > *')].forEach((el, i) => {
          el.classList.add('hx-rv')
          el.style.transitionDelay = `${Math.min(i, 4) * 90}ms`
          revealed.push(el)
          io?.observe(el)
        })
      })
    }

    /* Staggered children. */
    host.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
      ;[...group.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--d', `${i * 110}ms`))
    })

    /* Timecode progress bar under the header. */
    const bar = document.createElement('div')
    bar.className = 'hx-prog'
    bar.setAttribute('aria-hidden', 'true')
    bar.innerHTML = '<i></i><b></b><span></span>'
    document.body.appendChild(bar)
    added.push(bar)
    const [fill, head, code] = [...bar.children] as HTMLElement[]
    let raf = 0
    const update = () => {
      raf = 0
      const h = document.documentElement.scrollHeight - window.innerHeight
      const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0
      const s = Math.round(p * 180)
      fill.style.transform = `scaleX(${p})`
      head.style.left = `${p * 100}%`
      code.style.left = `${p * 100}%`
      code.style.transform = `translateX(-${p * 100}%)`
      code.textContent = `00:0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} / 00:03:00`
      bar.classList.toggle('show', window.scrollY > 40)
    }
    on(window, 'scroll', () => {
      if (!raf) raf = requestAnimationFrame(update)
    }, { passive: true })
    on(window, 'resize', update)
    update()

    /* Pointer-only niceties. */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      host.querySelectorAll<HTMLElement>('[data-spot]').forEach((el) => {
        const tilt = Number(el.dataset.spot) || 0
        if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
        const spot = document.createElement('span')
        spot.className = `hx-spot${el.dataset.tone ? ` ${el.dataset.tone}` : ''}`
        el.appendChild(spot)
        added.push(spot)
        on(el, 'pointermove', (ev) => {
          const r = el.getBoundingClientRect()
          const x = (ev.clientX - r.left) / r.width
          const y = (ev.clientY - r.top) / r.height
          el.style.setProperty('--mx', `${x * 100}%`)
          el.style.setProperty('--my', `${y * 100}%`)
          if (tilt) {
            el.style.transition = 'transform .15s ease-out, box-shadow .3s'
            el.style.transform = `perspective(900px) rotateX(${((0.5 - y) * tilt).toFixed(2)}deg) rotateY(${((x - 0.5) * tilt).toFixed(2)}deg) translateY(-5px)`
          }
        })
        on(el, 'pointerleave', () => {
          if (tilt) {
            el.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1), box-shadow .3s'
            el.style.transform = ''
          }
        })
      })

      host.querySelectorAll<HTMLElement>('.hx-go,.hx-cta-btn,.hl-btn').forEach((b) => {
        on(b, 'pointermove', (ev) => {
          const r = b.getBoundingClientRect()
          b.style.transform = `translate(${((ev.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px,${((ev.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px)`
        })
        on(b, 'pointerleave', () => {
          b.style.transform = ''
        })
      })

      const hero = host.querySelector<HTMLElement>('section')
      const art = hero?.querySelector<HTMLElement>(':scope > div')?.children[1] as HTMLElement | undefined
      if (hero) {
        const glow = document.createElement('div')
        glow.className = 'hx-cglow'
        hero.appendChild(glow)
        added.push(glow)
        if (art) art.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)'
        on(hero, 'pointermove', (ev) => {
          const r = hero.getBoundingClientRect()
          const x = ev.clientX - r.left
          const y = ev.clientY - r.top
          glow.classList.add('on')
          glow.style.transform = `translate(${x}px,${y}px)`
          if (art) {
            const nx = x / r.width - 0.5
            const ny = y / r.height - 0.5
            art.style.transform = `perspective(1400px) rotateY(${(nx * 7).toFixed(2)}deg) rotateX(${(-ny * 6).toFixed(2)}deg) translate(${(nx * -10).toFixed(1)}px,${(ny * -8).toFixed(1)}px)`
          }
        })
        on(hero, 'pointerleave', () => {
          glow.classList.remove('on')
          if (art) art.style.transform = ''
        })
      }
    }

    return () => {
      io?.disconnect()
      revealed.forEach((x) => x.classList.remove('hx-rv', 'hx-in'))
      offs.forEach((f) => f())
      added.forEach((n) => n.remove())
      if (raf) cancelAnimationFrame(raf)
    }
  }, [root])
}
