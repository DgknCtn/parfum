"use client"

import { useState } from "react"
import { PART_COLOR, recipeShares, type Recipe } from "./RecipeBottle"

const SIZES = [10, 25, 30, 50, 100]
const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 })

/** Reçeteyi ziyaretçinin seçtiği şişe hacmine orantılar. */
export function RecipeScaler({ batches }: { batches: (Recipe & { id: string; label: string; totalVolumeMl: number })[] }) {
  const [batchId, setBatchId] = useState(batches[0].id)
  const [size, setSize] = useState("30")
  const batch = batches.find((b) => b.id === batchId) ?? batches[0]
  const shares = recipeShares(batch)
  const ml = Number(size.replace(",", "."))
  const valid = Number.isFinite(ml) && ml > 0 && ml <= 10_000
  if (!shares) return null

  return (
    <section aria-labelledby="uyarla" className="rounded-xl p-5 sm:p-6 border border-[rgba(201,168,92,0.25)] bg-[rgba(201,168,92,0.05)]">
      <h2 id="uyarla" className="text-xl" style={{ color: "var(--ivory)" }}>
        Kendi şişene uyarla
      </h2>
      <p className="text-sm mt-1" style={{ color: "var(--text-muted-warm)" }}>
        Şişe hacmini seç, aynı oranlarla gereken miktarları gör.
      </p>
      <div className="flex flex-wrap items-center gap-2 mt-4">
        {SIZES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={ml === s}
            onClick={() => setSize(String(s))}
            className={`h-10 px-3.5 rounded-full text-sm border focus-visible:outline-2 focus-visible:outline-[var(--gold)] ${
              ml === s ? "bg-[var(--gold)] border-[var(--gold)] text-[var(--obsidian)] font-semibold" : "border-white/15 text-[var(--ivory-muted)] hover:border-white/35"
            }`}
          >
            {s} ml
          </button>
        ))}
        <label className="inline-flex items-center gap-2 text-sm" style={{ color: "var(--text-muted-warm)" }}>
          <span className="sr-only">Özel hacim</span>
          <input
            inputMode="decimal"
            value={size}
            maxLength={7}
            onChange={(e) => setSize(e.target.value)}
            aria-invalid={!valid}
            className="w-20 h-10 rounded-full px-4 text-base sm:text-sm font-mono bg-white/[0.05] border border-white/15 outline-none focus:border-[var(--gold)]"
            style={{ color: "var(--ivory)" }}
          />
          ml
        </label>
        {batches.length > 1 && (
          <select
            aria-label="Reçete"
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="h-10 rounded-full px-4 text-sm bg-white/[0.05] border border-white/15 outline-none focus:border-[var(--gold)]"
            style={{ color: "var(--ivory)", colorScheme: "dark" }}
          >
            {batches.map((b) => (
              <option key={b.id} value={b.id} style={{ background: "#1A1A1A" }}>
                {b.label}
              </option>
            ))}
          </select>
        )}
      </div>
      <dl className="grid grid-cols-3 gap-3 mt-5" aria-live="polite">
        {(
          [
            ["Esans", shares.essence, PART_COLOR.essence],
            ["Alkol", shares.alcohol, PART_COLOR.alcohol],
            ["Su", shares.water, PART_COLOR.water],
          ] as const
        ).map(([label, share, color]) => (
          <div key={label} className="border-t-2 pt-2" style={{ borderColor: color }}>
            <dt className="text-xs" style={{ color: "var(--text-muted-warm)" }}>
              {label}
            </dt>
            <dd className="text-lg sm:text-2xl font-mono" style={{ color: "var(--ivory)" }}>
              {valid ? fmt(ml * share) : "—"}
              <span className="text-xs ml-1" style={{ color: "var(--text-muted-warm)" }}>
                ml
              </span>
            </dd>
          </div>
        ))}
      </dl>
      {!valid && (
        <p role="alert" className="text-xs mt-3" style={{ color: "#fca5a5" }}>
          0 ile 10.000 ml arasında bir hacim gir.
        </p>
      )}
    </section>
  )
}
