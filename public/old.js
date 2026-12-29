// Runs first, in words that every browser of the last fifteen years knows. The other scripts need Safari 15 or Chrome 88:
// an older phone cannot even read them, and without this it would show the logo for ever.
(function () {
  if (!(window.CSS && CSS.supports && CSS.supports('aspect-ratio', '1'))) {
    var say = document.createElement('div'), apple = /iPhone|iPad|iPod/.test(navigator.userAgent)
    say.id = 'too-old'
    say.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:999;padding:90px 28px 0;background:#0c121c;color:#fff;font:17px/1.5 sans-serif;text-align:center'
    say.textContent = apple
      ? 'This iPhone needs iOS 15 or newer for the remote. Look in Settings, General, Software Update. If there is no newer one, please use another phone.'
      : 'The browser on this phone is too old for the remote. Update Chrome in the Play Store, then open this page again. If there is no update, please use another phone.'
    document.body.appendChild(say)
    return
  }
  // Chrome before 102 and Safari before 15.5 do not know `inert`: page.css then keeps fingers away from what is behind a box.
  if (!('inert' in HTMLElement.prototype)) Object.defineProperty(HTMLElement.prototype, 'inert', {
    get: function () { return this.hasAttribute('inert') },
    set: function (on) { if (on) this.setAttribute('inert', ''); else this.removeAttribute('inert') }
  })
})()
