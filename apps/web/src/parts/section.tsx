import type { ReactNode } from 'react'
import type { Text } from '@mesa/core'
import { useLocale } from '../locale.tsx'

export function Section({ id, title, children, tone }: { id: string; title: Text; children: ReactNode; tone?: 'canary' | 'ink' }) {
  const { t } = useLocale()
  return (
    <section id={id} className={`section${tone ? ` ${tone}` : ''}`}>
      <h2>{t(title)}</h2>
      <div className="section-body">{children}</div>
    </section>
  )
}

export function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="source" href={href}>
      {children}
    </a>
  )
}
