/**
 * Girar o celular muda a altura de tudo, e a pessoa iria parar em outra parte da página.
 * Guarda o trecho que está no meio da tela e volta para ele depois do giro.
 */
export function keepPlaceOnRotate(): () => void {
  let kept: { el: Element; at: number } | null = null
  // a largura só é confiável depois da primeira rolagem: durante a carga o navegador do celular ainda a ajusta
  let width = 0
  let timer = 0

  // em pé, a cena em 3D ocupa a metade de cima e o que se lê está logo abaixo dela
  const line = () => innerHeight * (innerHeight > innerWidth ? 0.6 : 0.5)

  const note = () => {
    // durante o giro a página também rola sozinha: só vale o que foi visto com a largura de antes
    width ||= innerWidth
    if (innerWidth !== width) return
    kept = null
    const mid = line()
    for (const el of document.querySelectorAll('main > *, main section, main .step')) {
      const r = el.getBoundingClientRect()
      if (r.top <= mid && r.bottom >= mid && r.height) kept = { el, at: (mid - r.top) / r.height }
    }
  }
  // o teclado do celular muda só a altura; giro e janela redimensionada mudam a largura
  const resize = () => {
    if (!width || (innerWidth === width && !timer)) return
    const back = kept
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      timer = 0
      width = innerWidth
      if (back?.el.isConnected && scrollY > 0) {
        const r = back.el.getBoundingClientRect()
        scrollBy({ top: r.top + r.height * back.at - line(), behavior: 'instant' })
      }
      note()
    }, 180)
  }
  addEventListener('scroll', note, { passive: true })
  addEventListener('resize', resize)
  return () => {
    clearTimeout(timer)
    removeEventListener('scroll', note)
    removeEventListener('resize', resize)
  }
}
