import { notFound } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import {
  getPublicPerfume,
  getSimilarPerfumes,
  publicPerfumeWhere,
  formatBatchDate,
  formatRatio,
  formatMl,
  GENDER_LABEL,
  type PublicBatch,
} from "@/lib/catalog"
import { QrShare } from "@/components/public/QrShare"
import { GenderBadge, StockBadge, GENDER_COLOR } from "@/components/public/Badges"
import { RecipeBar, RecipeBottle } from "@/components/public/RecipeBottle"
import { RecipeScaler } from "@/components/public/RecipeScaler"
import { formatBatchLabel } from "@/lib/text"
import { ArrowLeft, ArrowLeftRight } from "lucide-react"

export const revalidate = 3600

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const perfumes = await prisma.perfume.findMany({ where: publicPerfumeWhere, select: { slug: true } })
  return perfumes.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const perfume = await getPublicPerfume(slug)
  if (!perfume) return { title: "Parfüm Bulunamadı", robots: { index: false } }
  const latest = perfume.batches[0]
  const title = perfume.brandName ? `${perfume.brandName} — ${perfume.name}` : perfume.name
  const description =
    perfume.description ??
    `${title} el yapımı parfüm reçetesi${latest ? `: ${formatRatio(latest.essenceRatio)} esans oranı, ${formatMl(latest.totalVolumeMl)}` : ""}.`
  return {
    title,
    description,
    alternates: { canonical: `/p/${perfume.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/p/${perfume.slug}`,
      ...(perfume.coverImageUrl ? { images: [{ url: perfume.coverImageUrl, alt: title }] } : {}),
    },
  }
}

const TERMS = [
  ["Esans oranı", "Parfümün toplam hacmi içindeki koku esansının yüzdesi. Yükseldikçe koku daha yoğun ve kalıcı olur."],
  ["Esans", "Kokuyu veren konsantre parfüm yağı."],
  ["Alkol", "Esansı çözen ve kokunun yayılmasını sağlayan taşıyıcı (genelde parfüm alkolü)."],
  ["Su", "Alkolün sertliğini yumuşatmak için az miktarda eklenen saf su."],
  ["Toplam hacim", "Şişedeki parfümün toplam miktarı (ml)."],
] as const

export default async function PerfumeDetailPage({ params }: Props) {
  const { slug } = await params
  const perfume = await getPublicPerfume(slug)
  if (!perfume) notFound()
  const similar = await getSimilarPerfumes(perfume)

  const latest = perfume.batches[0] ?? null
  const hasNotes = !!(perfume.topNotes || perfume.middleNotes || perfume.baseNotes)

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 md:py-10">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm mb-4 py-2 transition-colors hover:text-[var(--gold)]" style={{ color: "var(--text-muted-warm)" }}>
        <ArrowLeft size={14} aria-hidden /> Koleksiyon
      </Link>

      {/* Özet */}
      <header className="grid md:grid-cols-[2fr_3fr] gap-6 md:gap-12 items-center mb-10 md:mb-14">
        <div
          className="relative h-64 md:h-96 rounded-2xl overflow-hidden flex items-end justify-center border border-white/[0.08]"
          style={{ background: `radial-gradient(ellipse at 50% 100%, ${GENDER_COLOR[perfume.genderCategory]}26 0%, rgba(255,255,255,0.02) 70%)` }}
        >
          {perfume.coverImageUrl ? (
            <Image src={perfume.coverImageUrl} alt={perfume.name} fill priority sizes="(min-width: 768px) 400px, 100vw" className="object-cover" />
          ) : (
            <RecipeBottle seed={perfume.slug} recipe={latest} dimmed={perfume.stock === "out"} className="h-56 md:h-80" />
          )}
        </div>
        <div className="min-w-0">
          {perfume.brandName && (
            <p className="text-base mb-1" style={{ color: "var(--gold)" }}>
              {perfume.brandName}
            </p>
          )}
          <h1 className="text-4xl md:text-6xl break-words text-balance" style={{ color: "var(--ivory)", lineHeight: 1.05 }}>
            {perfume.name}
          </h1>
          <div className="flex items-center gap-2 flex-wrap mt-4">
            <GenderBadge gender={perfume.genderCategory} size="md" />
            <StockBadge stock={perfume.stock} size="md" />
          </div>
          {perfume.description && (
            <p className="mt-4 text-base leading-relaxed max-w-prose whitespace-pre-line" style={{ color: "var(--ivory-muted)" }}>
              {perfume.description}
            </p>
          )}
          {latest && (
            <div className="mt-6 space-y-4">
              <dl className="flex flex-wrap gap-x-10 gap-y-3">
                {[
                  ["Esans oranı", formatRatio(latest.essenceRatio)],
                  ["Şişe", formatMl(latest.totalVolumeMl)],
                  ["Son üretim", formatBatchDate(latest, { year: "numeric", month: "long" })],
                ].map(([label, value], i) => (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="text-xs" style={{ color: "var(--text-muted-warm)" }}>
                      {label}
                    </dt>
                    <dd className="text-2xl" style={{ color: i === 0 ? "var(--gold)" : "var(--ivory)" }}>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <RecipeBar recipe={latest} />
            </div>
          )}
          <Link href={`/karsilastir?a=${perfume.slug}`} className="inline-flex items-center gap-2 mt-6 h-11 px-4 rounded-lg border border-white/20 text-sm transition-colors hover:border-[var(--gold)] hover:text-[var(--gold)]" style={{ color: "var(--ivory-muted)" }}>
            <ArrowLeftRight size={15} aria-hidden /> Başka parfümle karşılaştır
          </Link>
        </div>
      </header>

      {/* Reçeteler */}
      {perfume.batches.length === 0 ? (
        <p className="py-10 text-center text-sm rounded-xl border border-dashed border-white/15" style={{ color: "var(--text-muted-warm)" }}>
          Bu parfümün reçetesi henüz paylaşılmadı.
        </p>
      ) : (
        <div className="space-y-10">
          <section className="space-y-4" aria-labelledby="receteler">
            <h2 id="receteler" className="text-2xl" style={{ color: "var(--ivory)" }}>
              {perfume.batches.length > 1 ? `Reçeteler (${perfume.batches.length} parti)` : "Reçete"}
            </h2>
            {perfume.batches.length > 1 && <BatchTable batches={perfume.batches} />}
            <div className={perfume.batches.length > 1 ? "grid md:grid-cols-2 gap-4" : ""}>
              {perfume.batches.map((batch) => (
                <BatchCard key={batch.id} batch={batch} showBar={perfume.batches.length > 1} />
              ))}
            </div>
          </section>
          <RecipeScaler
            batches={perfume.batches.map((b) => ({
              id: b.id,
              label: `${formatBatchLabel(b.batchLabel)} (${formatRatio(b.essenceRatio)})`,
              totalVolumeMl: b.totalVolumeMl,
              essenceVolumeMl: b.essenceVolumeMl,
              alcoholVolumeMl: b.alcoholVolumeMl,
              waterVolumeMl: b.waterVolumeMl,
            }))}
          />
        </div>
      )}

      {/* Koku Notaları */}
      {hasNotes && (
        <section className="mt-12 pt-8 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }} aria-labelledby="notalar">
          <h2 id="notalar" className="text-2xl mb-4" style={{ color: "var(--ivory)" }}>
            Koku Notaları
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Üst Nota", value: perfume.topNotes, desc: "İlk izlenim" },
              { label: "Orta Nota", value: perfume.middleNotes, desc: "Kalp notası" },
              { label: "Alt Nota", value: perfume.baseNotes, desc: "Kalıcı iz" },
            ]
              .filter((n) => n.value)
              .map(({ label, value, desc }) => (
                <div key={label} className="rounded-lg p-4" style={{ background: "rgba(201,168,92,0.04)", border: "1px solid rgba(201,168,92,0.12)" }}>
                  <p className="text-sm mb-1" style={{ color: "var(--gold)" }}>
                    {label}
                  </p>
                  <p className="text-base" style={{ color: "var(--ivory)" }}>
                    {value}
                  </p>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted-warm)" }}>
                    {desc}
                  </p>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Terimler */}
      <details className="mt-10 rounded-lg px-4 py-3 group" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
        <summary className="text-sm py-1 cursor-pointer select-none" style={{ color: "var(--text-muted-warm)" }}>
          Terimler ne anlama geliyor?
        </summary>
        <dl className="mt-3 space-y-2 text-sm">
          {TERMS.map(([term, def]) => (
            <div key={term}>
              <dt className="inline font-medium" style={{ color: "var(--ivory)" }}>
                {term}:{" "}
              </dt>
              <dd className="inline" style={{ color: "var(--text-muted-warm)" }}>
                {def}
              </dd>
            </div>
          ))}
        </dl>
      </details>

      {/* Benzer parfümler */}
      {similar.length > 0 && (
        <section className="mt-12 pt-8 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }} aria-labelledby="benzer">
          <h2 id="benzer" className="text-2xl mb-4" style={{ color: "var(--ivory)" }}>
            {perfume.genderCategory !== "BELIRTILMEMIS" ? `${GENDER_LABEL[perfume.genderCategory]} kategorisinde diğer kokular` : "Diğer kokular"}
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {similar.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/p/${s.slug}`}
                  className="flex items-center gap-3 rounded-xl p-3 border border-white/[0.08] bg-white/[0.03] transition-colors hover:border-[rgba(201,168,92,0.45)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
                >
                  <RecipeBottle seed={s.slug} recipe={s.batches[0] ?? null} dimmed={s.stock === "out"} className="h-16 shrink-0" />
                  <span className="min-w-0">
                    {s.brandName && (
                      <span className="block text-xs truncate" style={{ color: "var(--text-muted-warm)" }}>
                        {s.brandName}
                      </span>
                    )}
                    <span className="block text-base truncate font-serif" style={{ color: "var(--ivory)" }}>
                      {s.name}
                    </span>
                    {s.batches[0] && (
                      <span className="block text-xs" style={{ color: "var(--gold)" }}>
                        {formatRatio(s.batches[0].essenceRatio)} esans
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <QrShare />
    </div>
  )
}

/** Aynı parfümün partileri arasında oranların nasıl değiştiği (yeniden eskiye). */
function BatchTable({ batches }: { batches: PublicBatch[] }) {
  return (
    <div className="relative overflow-x-auto rounded-xl border border-white/[0.08]">
      <table className="w-full text-sm min-w-[26rem]">
        <caption className="sr-only">Partiler arası oran değişimi</caption>
        <thead>
          <tr style={{ color: "var(--text-muted-warm)" }}>
            {["Parti", "Tarih", "Esans oranı", "Hacim"].map((h) => (
              <th key={h} scope="col" className="text-left text-xs font-normal px-4 py-2.5">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {batches.map((b, i) => {
            const older = batches[i + 1]
            const diff = older ? Math.round((b.essenceRatio - older.essenceRatio) * 1000) / 10 : 0
            return (
              <tr key={b.id} className="border-t border-white/[0.08]" style={{ color: "var(--ivory)" }}>
                <th scope="row" className="text-left font-normal px-4 py-2.5">
                  {formatBatchLabel(b.batchLabel)}
                </th>
                <td className="px-4 py-2.5">{formatBatchDate(b, { year: "numeric", month: "short" })}</td>
                <td className="px-4 py-2.5">
                  <span style={{ color: "var(--gold)" }}>{formatRatio(b.essenceRatio)}</span>
                  {diff !== 0 && (
                    <span className="text-xs ml-2" style={{ color: "var(--text-muted-warm)" }}>
                      öncekinden {Math.abs(diff).toLocaleString("tr-TR")} puan {diff > 0 ? "yüksek" : "düşük"}
                    </span>
                  )}
                </td>
                <td className="px-4 py-2.5">{formatMl(b.totalVolumeMl)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function BatchCard({ batch, showBar }: { batch: PublicBatch; showBar: boolean }) {
  const total = batch.totalVolumeMl
  const sum = batch.essenceVolumeMl + batch.alcoholVolumeMl + batch.waterVolumeMl
  const mismatch = total > 0 && Math.abs(sum - total) / total > 0.02

  return (
    <article className="rounded-xl p-5 sm:p-6 space-y-4 border border-white/[0.08] bg-white/[0.03]">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg min-w-0 break-words" style={{ color: "var(--ivory)" }}>
          {formatBatchLabel(batch.batchLabel)}
        </h3>
        <p className="text-sm shrink-0" style={{ color: "var(--text-muted-warm)" }}>
          {formatBatchDate(batch)}
        </p>
      </div>
      {showBar && <RecipeBar recipe={batch} />}
      <dl className="grid grid-cols-4 gap-2 sm:gap-4">
        {[
          { label: "Esans", value: formatMl(batch.essenceVolumeMl) },
          { label: "Alkol", value: formatMl(batch.alcoholVolumeMl) },
          { label: "Su", value: formatMl(batch.waterVolumeMl) },
          { label: "Toplam", value: formatMl(total) },
        ].map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs" style={{ color: "var(--text-muted-warm)" }}>
              {label}
            </dt>
            <dd className="text-sm sm:text-base font-mono" style={{ color: "var(--ivory)" }}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {mismatch && (
        <p className="text-xs" style={{ color: "var(--text-muted-warm)" }}>
          Bileşenlerin toplamı ({formatMl(sum)}) toplam hacimden ({formatMl(total)}) biraz farklı.
        </p>
      )}
      {batch.notes && (
        <p className="text-sm leading-relaxed whitespace-pre-line pt-3 border-t border-white/[0.08]" style={{ color: "var(--ivory-muted)" }}>
          {batch.notes}
        </p>
      )}
    </article>
  )
}
