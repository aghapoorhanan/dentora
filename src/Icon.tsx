import type { ReactNode } from 'react'

const tooth = <><path d="M12 5.3c-3-1.6-6.2-2-8 1.1-1.7 2.9-.1 6 1.1 8.5l1.7 4.5c.6 1.5 2 1.6 2.5.1l1.4-4.1c.5-1.5 2.1-1.5 2.6 0l1.4 4.1c.5 1.5 1.9 1.4 2.5-.1l1.7-4.5c1.2-2.5 2.8-5.6 1.1-8.5-1.8-3.1-5.1-2.7-8-1.1Z"/><path d="M8.8 4.2c1.4 1.6 3.2 2.5 5.8 2.4"/></>
const shapes = {
  tooth,
  implant: <><path d="M7 3h10l2 3-2 4H7L5 6l2-3Zm2 7v3h6v-3m-6 3h6l-1 7-2 1-2-1-1-7Z"/><path d="m8 16 7-1m-6 4 5-1"/></>,
  spark: <><path d="M11 3c.8 5 2.7 7 7.5 8-4.8 1-6.7 3-7.5 8-.8-5-2.7-7-7.5-8C8.3 10 10.2 8 11 3Zm8.5 12v5m-2.5-2.5h5"/></>,
  left: <path d="M20 12H4m6-6-6 6 6 6"/>,
  down: <path d="M12 4v16m-6-6 6 6 6-6"/>,
  upright: <path d="M6 18 18 6M8 6h10v10"/>,
  plus: <path d="M5 12h14M12 5v14"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  menu: <path d="M4 8h16M4 16h16"/>,
  cube: <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9"/>,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof shapes

export function Icon({ name }: { name: IconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{shapes[name]}</svg>
}
