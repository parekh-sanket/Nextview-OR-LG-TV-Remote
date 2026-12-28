/* What a finger feels.
   The way it works on an iPhone comes from ios-haptics (github.com/tijnjh/ios-haptics), changed for this remote:

   MIT License Copyright (c) 2025 tijn
   
   Permission is hereby granted, free of
   charge, to any person obtaining a copy of this software and associated
   documentation files (the "Software"), to deal in the Software without
   restriction, including without limitation the rights to use, copy, modify, merge,
   publish, distribute, sublicense, and/or sell copies of the Software, and to
   permit persons to whom the Software is furnished to do so, subject to the
   following conditions:
   
   The above copyright notice and this permission notice
   (including the next paragraph) shall be included in all copies or substantial
   portions of the Software.
   
   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF
   ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
   MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
   EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR
   OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
   FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
   THE SOFTWARE.*/
'use strict'
window.touchy = (() => {
  const iphone = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  let level = 2
  const quiet = () => {}
  function toggle() {
    const i = document.createElement('input')
    i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1
    // Its own click is only there to be felt.
    i.addEventListener('click', e => e.stopPropagation())
    return i
  }
  /** An iPhone lets a page be felt only through its own switch, moved by a real finger. So every button carries an unseen one. */
  function feel(b) {
    if (b.querySelector(':scope > .felt')) return
    const l = document.createElement('label'); l.className = 'felt'; l.setAttribute('aria-hidden', 'true')
    l.append(toggle()); b.append(l)
  }
  function buttons(box) {
    if (!iphone) return
    const all = () => box.querySelectorAll('button').forEach(feel)
    all(); new MutationObserver(all).observe(box, { childList: true, subtree: true })
  }
  /** Small ticks while a finger slides over this. Gives the function that makes one. */
  function slide(el, tap) {
    if (!iphone) return () => { if (level) navigator.vibrate?.(level === 2 ? 9 : 5) }
    const i = toggle()
    if (i.switch !== true) return quiet
    const box = document.createElement('div'); box.className = 'felt slide'; box.setAttribute('aria-hidden', 'true'); box.append(i); el.append(box)
    let on = false, right = false, flipped = false, since = 0, timer, x = 0, y = 0
    const side = r => { right = r; i.style.left = r ? '-286%' : '-14%' }
    const stop = () => { on = false; clearTimeout(timer); timer = undefined }
    // The other half of the switch goes under the finger, and the iPhone lets it click over.
    const flip = () => { timer = undefined; if (!on) return; side(!right); i.getBoundingClientRect(); flipped = true }
    side(false)
    i.addEventListener('touchstart', e => {
      stop(); if (!e.isTrusted || e.touches.length !== 1 || !level) return
      i.removeAttribute('switch'); i.setAttribute('switch', ''); side(i.checked)
      x = e.touches[0].clientX; y = e.touches[0].clientY; since = performance.now(); flipped = false; on = true
    }, { passive: true })
    const end = e => {
      const t = e.changedTouches[0], still = tap && e.type === 'touchend' && on && !flipped && Math.hypot(t.clientX - x, t.clientY - y) < 6
      if (!still && (!on || !flipped || e.type === 'touchcancel' || e.touches.length)) { if (e.cancelable) e.preventDefault(); i.removeAttribute('switch') }
      stop(); requestAnimationFrame(() => { i.setAttribute('switch', ''); side(i.checked) })
    }
    i.addEventListener('touchend', end); i.addEventListener('touchcancel', end)
    return () => {
      if (!on || timer !== undefined) return
      const wait = 225 - (performance.now() - since)   // before that an iPhone does not see a slide yet
      wait > 0 ? timer = setTimeout(flip, wait) : flip()
    }
  }
  return {
    iphone, buttons, slide,
    get native() { return iphone && level > 0 },
    set level(n) { level = n; document.documentElement.classList.toggle('unfelt', !n) },
    /** A press. On an iPhone the button does this by itself. */
    press() { if (level && !iphone) navigator.vibrate?.(level === 2 ? 28 : 12) },
    tick() { if (level && !iphone) navigator.vibrate?.(level === 2 ? 12 : 6) },
  }
})()
