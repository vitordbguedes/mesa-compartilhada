import { useEffect, useSyncExternalStore } from 'react'

export type Page = 'home' | 'mesa' | 'regras' | 'avaliacao'

/** As páginas moram em #/nome, para o site abrir em qualquer pasta. #nome sem barra é uma seção da capa. */
const subscribe = (f: () => void) => {
  addEventListener('hashchange', f)
  return () => removeEventListener('hashchange', f)
}

export const pageOf = (hash: string): Page => (['mesa', 'regras', 'avaliacao'] as const).find((p) => hash === `#/${p}`) ?? 'home'

export const useRoute = (): Page => pageOf(useHash())

const useHash = () => useSyncExternalStore(subscribe, () => location.hash, () => '')

/** Volta ao topo quando a página muda, ou vai até a seção. Só a casca do site chama. */
export function useScroll() {
  const hash = useHash()
  useEffect(() => {
    if (hash.startsWith('#/') || hash === '') scrollTo(0, 0)
    else document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])
}
