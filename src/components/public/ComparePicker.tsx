"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"

/** İki parfüm seçici; seçim yapılınca sayfa kendiliğinden güncellenir. */
export function ComparePicker({ a, b, options }: { a?: string; b?: string; options: { slug: string; label: string }[] }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  function go(next: { a?: string; b?: string }) {
    const sp = new URLSearchParams()
    if (next.a) sp.set("a", next.a)
    if (next.b) sp.set("b", next.b)
    start(() => router.replace(`/karsilastir?${sp}`, { scroll: false }))
  }
  const select = (key: "a" | "b", label: string, value: string | undefined, other: string | undefined) => (
    <label className="block min-w-0">
      <span className="block text-xs mb-1" style={{ color: "var(--text-muted-warm)" }}>
        {label}
      </span>
      <select
        value={value ?? ""}
        onChange={(e) => go({ a, b, [key]: e.target.value })}
        className="w-full rounded-lg h-11 px-3 text-sm bg-white/[0.05] border border-white/15 focus:border-[var(--gold)] outline-none"
        style={{ color: "var(--ivory)", colorScheme: "dark" }}
      >
        <option value="" disabled style={{ background: "#1A1A1A" }}>
          Parfüm seç
        </option>
        {options.map((p) => (
          <option key={p.slug} value={p.slug} disabled={p.slug === other} style={{ background: "#1A1A1A" }}>
            {p.label}
          </option>
        ))}
      </select>
    </label>
  )
  return (
    <div className={`grid grid-cols-2 gap-3 ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      {select("a", "Birinci parfüm", a, b)}
      {select("b", "İkinci parfüm", b, a)}
    </div>
  )
}
