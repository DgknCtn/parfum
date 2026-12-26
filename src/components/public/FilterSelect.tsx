"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { ChevronDown } from "lucide-react"

/** Seçilince ilgili adrese giden yerel <select> (mobilde sistem seçicisi açılır). */
export function FilterSelect({ label, value, options }: { label: string; value: string; options: { value: string; label: string; href: string }[] }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  return (
    <label className="relative flex-1 sm:flex-none min-w-0" aria-busy={pending}>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => {
          const next = options.find((o) => o.value === e.target.value)
          if (next) start(() => router.replace(next.href, { scroll: false }))
        }}
        className={`w-full appearance-none rounded-full h-10 pl-4 pr-9 text-sm bg-white/[0.05] border border-white/15 text-[var(--ivory)] outline-none focus-visible:border-[var(--gold)] ${pending ? "opacity-60" : ""}`}
        style={{ colorScheme: "dark" }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} style={{ background: "#1A1A1A" }}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} aria-hidden className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted-warm)" }} />
    </label>
  )
}
