import { useEffect, useRef } from 'react'
import { ChevronDown } from 'lucide-react'

export interface ExportItem {
  label: string
  hint: string
  run: () => Promise<void>
}

/** Menu « Exporter » : se ferme après un choix, avec Échap ou un clic à l'extérieur ; chaque format dit à quoi il sert. */
export function ExportMenu({ items, disabled }: { items: ExportItem[]; disabled: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const close = () => ref.current?.removeAttribute('open')
    const onPointer = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && ref.current?.open) {
        close()
        ref.current.querySelector('summary')?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <details ref={ref} className="relative">
      <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1 rounded-lg border border-line bg-card px-3 shadow-pop-sm text-[0.8rem] font-semibold">
        Exporter <ChevronDown className="size-3.5" aria-hidden />
      </summary>
      <div className="panel-pop absolute right-0 z-20 mt-1 grid w-72 max-w-[calc(100vw-2rem)] gap-0.5 p-1">
        {disabled && <p className="px-3 py-1.5 text-xs text-muted-foreground">Disponible quand l’audit est terminé.</p>}
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            disabled={disabled}
            onClick={() => {
              ref.current?.removeAttribute('open')
              void item.run()
            }}
            className="rounded-lg px-3 py-1.5 text-left hover:bg-accent disabled:opacity-50"
          >
            <span className="block text-sm font-semibold">{item.label}</span>
            <span className="block text-xs text-muted-foreground">{item.hint}</span>
          </button>
        ))}
      </div>
    </details>
  )
}
