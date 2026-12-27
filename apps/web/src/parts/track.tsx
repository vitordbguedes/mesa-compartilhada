import type { Mark } from '@mesa/core'

/**
 * O prato passa pela mesa como uma linha. Para em quem come, salta quem a regra tirou e segue reto
 * por quem não foi incluído no pedido.
 */
export type Stop = Mark | 'pass'

const HOP_ACROSS = 'M0 17 A17 17 0 0 1 34 17'
const HOP_DOWN = 'M17 0 A17 17 0 0 1 17 34'

export function Track({ stop, last, after, down, index }: { stop: Stop; last: boolean; after: boolean; down?: boolean; index: number }) {
  return (
    <span className={`track ${stop}${last ? ' last' : ''}${after ? ' after' : ''}${down ? ' down' : ''}`} style={{ '--i': index } as React.CSSProperties} aria-hidden="true">
      {stop === 'out' ? (
        <svg className="hop" viewBox="0 0 34 34" width="34" height="34">
          <path d={down ? HOP_DOWN : HOP_ACROSS} pathLength={1} />
        </svg>
      ) : (
        <span className="plate" />
      )}
    </span>
  )
}
