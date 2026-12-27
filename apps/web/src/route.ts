import { useEffect, useSyncExternalStore } from 'react'

export type Page = 'home' | 'mesa' | 'regras' | 'avaliacao'

/** As páginas moram em #/nome, para o site abrir em qualquer pasta. #nome sem barra é uma seção da capa. */
const subscribe = (f: () => void) => {
  addEventListener('hashchange', f)
  return () => removeEventListener('hashchange', f)
}

export function useRoute(): Page {
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => '')
  const page = (['mesa', 'regras', 'avaliacao'] as const).find((p) => hash === `#/${p}`) ?? 'home'
  useEffect(() => {
    if (hash.startsWith('#/') || hash === '') scrollTo(0, 0)
    else document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])
  return page
}
