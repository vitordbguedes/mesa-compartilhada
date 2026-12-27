import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Locale, Text } from '@mesa/core'

/** O portfólio fala cinco línguas e este site, duas. Espanhol, italiano e francês abrem em inglês. */
type Site = 'pt' | 'en' | 'es' | 'it' | 'fr'
const SITES: Site[] = ['pt', 'en', 'es', 'it', 'fr']
const KEY = 'vg-lang'
const PORTFOLIO = 'https://vitordbguedes.github.io/vitor-guedes-portfolio/'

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

interface Speak {
  l: Locale
  t: (x: Text) => string
  money: (cents: number) => string
  number: (n: number, digits?: number) => string
  setLocale: (l: Locale) => void
  portfolio: string
}

const Context = createContext<Speak | null>(null)

export function LocaleProvider({ children, initial }: { children: ReactNode; initial?: Locale }) {
  const [site, setSite] = useState<Site>(() => initial ?? firstSite())
  const l: Locale = site === 'pt' ? 'pt' : 'en'

  useEffect(() => {
    document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en'
  }, [l])

  const speak = useMemo<Speak>(() => {
    const tag = l === 'pt' ? 'pt-BR' : 'en-US'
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
      },
      portfolio: site === 'pt' ? PORTFOLIO : `${PORTFOLIO}${site}/`,
    }
  }, [l, site])

  return <Context value={speak}>{children}</Context>
}

export function useLocale(): Speak {
  const speak = use(Context)
  if (!speak) throw new Error('useLocale fora do LocaleProvider')
  return speak
}

/** Um texto nas duas línguas, no lugar onde ele aparece. */
export function T({ pt, en }: { pt: ReactNode; en: ReactNode }) {
  return useLocale().l === 'pt' ? pt : en
}
