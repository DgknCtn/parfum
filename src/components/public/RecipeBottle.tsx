import { useId } from "react"

export interface Recipe {
  essenceVolumeMl: number
  alcoholVolumeMl: number
  waterVolumeMl: number
}

/** Reçete bileşenlerinin tüm sitede ortak renkleri (şişe, çubuk, tablo). */
export const PART_COLOR = { essence: "#D9A441", alcohol: "#8A6A35", water: "#8FB3BF" } as const

/** Bileşen paylarını 0–1 aralığında döner; toplam 0 ise null. */
export function recipeShares(r: Recipe) {
  const sum = r.essenceVolumeMl + r.alcoholVolumeMl + r.waterVolumeMl
  if (!(sum > 0)) return null
  return { essence: r.essenceVolumeMl / sum, alcohol: r.alcoholVolumeMl / sum, water: r.waterVolumeMl / sum }
}

// Gövde silüetleri (viewBox 120×170). Parfüm adına göre seçilir; aynı parfüm hep aynı şişeyi alır.
const BODIES = [
  { d: "M26 54h68a8 8 0 0 1 8 8v88a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8V62a8 8 0 0 1 8-8Z", top: 54 },
  { d: "M46 54h28c18 6 32 24 32 50 0 34-18 54-46 54S14 138 14 104c0-26 14-44 32-50Z", top: 54 },
  { d: "M38 54h44l16 20v76a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8V74Z", top: 54 },
  { d: "M42 54h36a10 10 0 0 1 10 10v84a10 10 0 0 1-10 10H42a10 10 0 0 1-10-10V64a10 10 0 0 1 10-10Z", top: 54 },
] as const
const BOTTOM = 158

function hash(s: string) {
  let h = 0
  for (const c of s) h = (h * 31 + c.codePointAt(0)!) >>> 0
  return h
}

/**
 * Şişe çizimi reçetenin kendisidir: katmanların yüksekliği esans / alkol / su paylarını gösterir.
 * Dekoratiftir (aria-hidden); aynı bilgi sayfada metin olarak da bulunur.
 */
export function RecipeBottle({ seed, recipe, className, dimmed }: { seed: string; recipe: Recipe | null; className?: string; dimmed?: boolean }) {
  const id = useId()
  const body = BODIES[hash(seed) % BODIES.length]
  const shares = recipe ? recipeShares(recipe) : null
  const liquidTop = body.top + 14
  const h = BOTTOM - liquidTop
  const yEssence = shares ? BOTTOM - h * shares.essence : BOTTOM
  const yAlcohol = shares ? yEssence - h * shares.alcohol : BOTTOM
  return (
    <svg viewBox="0 0 120 170" className={className} aria-hidden="true" style={{ opacity: dimmed ? 0.45 : 1 }}>
      <defs>
        <clipPath id={`${id}-c`}>
          <path d={body.d} />
        </clipPath>
        <linearGradient id={`${id}-g`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.35" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      {/* Kapak ve boyun */}
      <rect x="45" y="12" width="30" height="28" rx="3" fill="#26221B" stroke="#C9A85C" strokeOpacity="0.55" />
      <rect x="50" y="40" width="20" height="14" fill="#C9A85C" fillOpacity="0.55" />
      <g clipPath={`url(#${id}-c)`}>
        <rect width="120" height="170" fill="#F5F0E8" fillOpacity="0.05" />
        {shares && (
          <>
            <rect x="0" y={liquidTop} width="120" height={yAlcohol - liquidTop} fill={PART_COLOR.water} />
            <rect x="0" y={yAlcohol} width="120" height={yEssence - yAlcohol} fill={PART_COLOR.alcohol} />
            <rect x="0" y={yEssence} width="120" height={BOTTOM - yEssence} fill={PART_COLOR.essence} />
          </>
        )}
        <rect width="120" height="170" fill={`url(#${id}-g)`} />
      </g>
      <path d={body.d} fill="none" stroke="#F5F0E8" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray={shares ? undefined : "4 4"} />
    </svg>
  )
}

/** Yatay oran çubuğu + metin açıklaması. */
export function RecipeBar({ recipe }: { recipe: Recipe }) {
  const s = recipeShares(recipe)
  if (!s) return null
  const parts = [
    { label: "Esans", v: s.essence, color: PART_COLOR.essence },
    { label: "Alkol", v: s.alcohol, color: PART_COLOR.alcohol },
    { label: "Su", v: s.water, color: PART_COLOR.water },
  ]
  return (
    <div className="space-y-2">
      <div className="flex rounded-full overflow-hidden h-2.5 gap-px" aria-hidden="true">
        {parts.map((p) => (
          <div key={p.label} style={{ width: `${p.v * 100}%`, background: p.color }} />
        ))}
      </div>
      <ul className="flex gap-4 flex-wrap text-xs" style={{ color: "var(--text-muted-warm)" }}>
        {parts.map((p) => (
          <li key={p.label} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="w-2 h-2 rounded-[2px]" style={{ background: p.color }} />
            {p.label} %{(Math.round(p.v * 1000) / 10).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}
          </li>
        ))}
      </ul>
    </div>
  )
}
