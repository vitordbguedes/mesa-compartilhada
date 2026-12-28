import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Locale, Text } from '@mesa/core'

/** O portfólio fala cinco línguas e este site, três. Italiano e francês abrem em inglês. */
type Site = 'pt' | 'en' | 'es' | 'it' | 'fr'
const SITES: Site[] = ['pt', 'en', 'es', 'it', 'fr']
const KEY = 'vg-lang'
/** O portfólio em português mora na raiz e os outros idiomas, em uma pasta com a sigla. */
export const portfolio = (l: Locale) => `https://vitordbguedes.github.io/vitor-guedes-portfolio/${l === 'pt' ? '' : `${l}/`}`

const asSite = (x: string | null): Site | null => SITES.find((s) => s === x) ?? null

function firstSite(): Site {
  if (typeof location === 'undefined') return 'pt'
  const asked = asSite(new URLSearchParams(location.search).get('lang'))
  if (asked) return asked
  try {
    return asSite(localStorage.getItem(KEY)) ?? 'pt'
  } catch {
    return 'pt'
  }
}

const asLocale = (site: Site): Locale => (site === 'pt' || site === 'es' ? site : 'en')
export const firstLocale = () => asLocale(firstSite())

export const htmlLang = (l: Locale) => (l === 'pt' ? 'pt-BR' : l === 'es' ? 'es' : 'en')

interface Speak {
  l: Locale
  t: (x: Text) => string
  money: (cents: number) => string
  number: (n: number, digits?: number) => string
  setLocale: (l: Locale) => void
}

const Context = createContext<Speak | null>(null)

export function LocaleProvider({ children, initial }: { children: ReactNode; initial?: Locale }) {
  const [site, setSite] = useState<Site>(() => initial ?? firstSite())
  const l: Locale = asLocale(site)

  useEffect(() => {
    document.documentElement.lang = htmlLang(l)
  }, [l])

  const speak = useMemo<Speak>(() => {
    const tag = l === 'pt' ? 'pt-BR' : l === 'es' ? 'es-ES' : 'en-US'
    const real = new Intl.NumberFormat(tag, { style: 'currency', currency: 'BRL' })
    return {
      l,
      t: (x) => x[l],
      money: (cents) => real.format(cents / 100),
      number: (n, digits = 0) => new Intl.NumberFormat(tag, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n),
      setLocale: (next) => {
        setSite(next)
        try {
          localStorage.setItem(KEY, next)
        } catch {
          // navegação privada: a escolha vale só para esta aba
        }
        if (typeof location !== 'undefined') {
          const url = new URL(location.href)
          url.searchParams.set('lang', next)
          history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
        }
      },
    }
  }, [l])

  return <Context value={speak}>{children}</Context>
}

export function useLocale(): Speak {
  const speak = use(Context)
  if (!speak) throw new Error('useLocale fora do LocaleProvider')
  return speak
}

/** Um texto nas três línguas, no lugar onde ele aparece. */
export function T({ pt, en, es }: { pt: ReactNode; en: ReactNode; es: ReactNode }) {
  const { l } = useLocale()
  return l === 'pt' ? pt : l === 'es' ? es : en
}

/** Frase curta nas três línguas, para atributos e interpolação. */
export function say(l: Locale, pt: string, en: string, es: string): string {
  return l === 'pt' ? pt : l === 'es' ? es : en
}
