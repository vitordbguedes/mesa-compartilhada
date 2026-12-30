import { useSyncExternalStore } from 'react'

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (f) => {
      const m = matchMedia(query)
      m.addEventListener('change', f)
      return () => m.removeEventListener('change', f)
    },
    () => matchMedia(query).matches,
    () => false,
  )
}

/** Celular em pé ou deitado. Deitado ele passa de 819 px, mas a altura entrega. O mesmo corte está nos arquivos de estilo. */
export const SMALL = '(max-width: 819px), (max-width: 959px) and (max-height: 500px)'
/** A cena fica em cima e o texto embaixo quando a tela está em pé; deitada, um ao lado do outro. */
export const UPRIGHT = '(max-aspect-ratio: 11/10)'
