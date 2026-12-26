import Link from "next/link"
import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import { publicPerfumeWhere, getPublicPerfume, formatBatchDate, formatRatio, formatMl, GENDER_LABEL, STOCK_LABEL } from "@/lib/catalog"
import { StockBadge, GENDER_COLOR } from "@/components/public/Badges"
import { RecipeBottle, recipeShares } from "@/components/public/RecipeBottle"
import { ComparePicker } from "@/components/public/ComparePicker"

export const metadata: Metadata = { title: "Parfüm Karşılaştırma", robots: { index: false, follow: true } }

type Perfume = NonNullable<Awaited<ReturnType<typeof getPublicPerfume>>>
const EMPTY = "—"

function rowsFor(p: Perfume): [label: string, value: string][] {
  const latest = p.batches[0]
  const shares = latest ? recipeShares(latest) : null
  return [
    ["Esans oranı", latest ? formatRatio(latest.essenceRatio) : EMPTY],
    ["Alkol payı", shares ? formatRatio(shares.alcohol) : EMPTY],
    ["Su payı", shares ? formatRatio(shares.water) : EMPTY],
    ["Hacim", latest ? formatMl(latest.totalVolumeMl) : EMPTY],
    ["Son üretim", latest ? formatBatchDate(latest, { year: "numeric", month: "short" }) : EMPTY],
    ["Parti sayısı", String(p.batches.length)],
    ["Cinsiyet", GENDER_LABEL[p.genderCategory]],
    ["Stok", p.stock ? STOCK_LABEL[p.stock] : EMPTY],
    ["Üst nota", p.topNotes || EMPTY],
    ["Orta nota", p.middleNotes || EMPTY],
    ["Alt nota", p.baseNotes || EMPTY],
  ]
}

function PerfumeHead({ p }: { p: Perfume | null }) {
  return (
    <div className="rounded-xl p-3 sm:p-5 text-center border border-white/[0.08]" style={{ background: p ? `radial-gradient(ellipse at 50% 60%, ${GENDER_COLOR[p.genderCategory]}1f 0%, transparent 70%)` : undefined }}>
      <RecipeBottle seed={p?.slug ?? "bos"} recipe={p?.batches[0] ?? null} dimmed={p?.stock === "out"} className="h-32 sm:h-44 mx-auto mb-3" />
      {p ? (
        <>
          <p className="text-xs truncate" style={{ color: "var(--text-muted-warm)" }}>
            {p.brandName}
          </p>
          <h2 className="text-lg sm:text-2xl leading-tight break-words mb-2">
            <Link href={`/p/${p.slug}`} className="hover:text-[var(--gold)] underline-offset-4 hover:underline" style={{ color: "var(--ivory)" }}>
              {p.name}
            </Link>
          </h2>
          <StockBadge stock={p.stock} />
        </>
      ) : (
        <p className="text-sm py-4" style={{ color: "var(--text-muted-warm)" }}>
          Yukarıdan bir parfüm seç
        </p>
      )}
    </div>
  )
}

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ a?: string | string[]; b?: string | string[] }> }) {
  const raw = await searchParams
  const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) || undefined
  const a = one(raw.a)
  const b = one(raw.b)
  const [all, perfumeA, perfumeB] = await Promise.all([
    prisma.perfume.findMany({ where: publicPerfumeWhere, select: { slug: true, name: true, brandName: true } }),
    a ? getPublicPerfume(a) : null,
    b ? getPublicPerfume(b) : null,
  ])
  const options = all
    .map((p) => ({ slug: p.slug, label: p.brandName ? `${p.brandName} – ${p.name}` : p.name }))
    .sort((x, y) => x.label.localeCompare(y.label, "tr"))
  const rowsA = perfumeA ? rowsFor(perfumeA) : null
  const rowsB = perfumeB ? rowsFor(perfumeB) : null
  // İki tarafta da boş olan satırları (ör. nota girilmemiş) gösterme
  const rows = (rowsA ?? rowsB ?? [])
    .map(([label], i) => ({ label, a: rowsA?.[i][1] ?? EMPTY, b: rowsB?.[i][1] ?? EMPTY }))
    .filter((r) => r.a !== EMPTY || r.b !== EMPTY)

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 md:py-12">
      <h1 className="text-3xl md:text-4xl mb-2" style={{ color: "var(--ivory)" }}>
        Parfüm karşılaştır
      </h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-muted-warm)" }}>
        Son partilerin reçeteleri yan yana. Farklı olan değerler altın renkte ve kalın gösterilir.
      </p>

      <ComparePicker a={perfumeA?.slug} b={perfumeB?.slug} options={options} />

      {((a && !perfumeA) || (b && !perfumeB)) && (
        <p className="text-sm mt-4" role="alert" style={{ color: "#fca5a5" }}>
          Seçilen parfümlerden biri bulunamadı veya artık yayında değil.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 mt-5">
        <PerfumeHead p={perfumeA} />
        <PerfumeHead p={perfumeB} />
      </div>

      {rows.length > 0 && (
        <dl className="mt-6 rounded-xl border border-white/[0.08] divide-y divide-white/[0.08]">
          {rows.map((r) => {
            const differs = !!perfumeA && !!perfumeB && r.a !== r.b
            const style = { color: differs ? "var(--gold)" : "var(--ivory)", fontWeight: differs ? 600 : 400 }
            return (
              <div key={r.label} className="grid grid-cols-2 gap-x-3 px-3 sm:px-5 py-3 text-center">
                <dt className="col-span-2 text-xs mb-1" style={{ color: "var(--text-muted-warm)" }}>
                  {r.label}
                </dt>
                <dd className="text-base break-words" style={style}>
                  {r.a}
                </dd>
                <dd className="text-base break-words" style={style}>
                  {r.b}
                </dd>
              </div>
            )
          })}
        </dl>
      )}
    </div>
  )
}
