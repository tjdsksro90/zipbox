import type { ReactNode } from 'react'

export function Result({ title, message, note, children }: { title: string; message: string; note?: string; children?: ReactNode }) {
  return (
    <section className="wrap max-w-[640px] py-16 text-center" aria-live="polite">
      <h1 className="page-title">{title}</h1>
      <p className="mt-4 text-body">{message}</p>
      {note && <p className="mt-3 break-all text-sm text-sub">{note}</p>}
      {children && <div className="mt-8">{children}</div>}
    </section>
  )
}
