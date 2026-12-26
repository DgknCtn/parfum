import Link from "next/link"
import Image from "next/image"
import type { Metadata } from "next"
import { getCatalogPage, formatRatio, formatMl, GENDER_LABEL, STOCK_LABEL, type CatalogItem } from "@/lib/catalog"
import { parseCatalogParams, type CatalogParams } from "@/lib/schemas"
import { ArrowLeftRight } from "lucide-react"
import { SearchInput } from "@/components/public/SearchInput"
import { FilterSelect } from "@/components/public/FilterSelect"
import { RecipeBottle } from "@/components/public/RecipeBottle"
import { StockBadge, GENDER_COLOR } from "@/components/public/Badges"
import { getCatalogSettings } from "@/lib/settings"

type SP = Promise<Record<string, string | string[] | undefined>>

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const p = parseCatalogParams(await searchParams)
  const title = p.gender ? `${GENDER_LABEL[p.gender]} Parfümler` : "Parfüm Kataloğu"
  return {
    title: p.q ? `"${p.q}" araması` : title,
    description: p.gender
      ? `${GENDER_LABEL[p.gender]} kategorisindeki el yapımı parfümler, detaylı reçete oranlarıyla.`
      : undefined,
    alternates: { canonical: p.gender ? `/?gender=${p.gender}` : "/" },
    // Arama ve kombinasyon filtreleri indekslenmesin
    robots: p.q || p.stock || p.sortProvided ? { index: false, follow: true } : undefined,
  }
}

/** Mevcut filtreleri koruyarak yalnızca verilen alanları değiştiren link üretir. */
function catalogHref(params: Omit<CatalogParams, "sortProvided" | "sort"> & { sort?: string }, patch: Partial<Record<"gender" | "stock" | "sort" | "q", string | undefined>>) {
  const merged: Record<string, string | undefined> = {
    gender: params.gender,
    stock: params.stock,
    sort: params.sort,
    q: params.q,
    ...patch,
  }
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v)
  const s = sp.toString()
  return s ? `/?${s}` : "/"
}

function Pill({ href, active, count, children }: { href: string; active: boolean; count: number; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={`shrink-0 inline-flex items-center gap-1.5 h-10 px-4 rounded-full text-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] ${
        active ? "bg-[var(--gold)] border-[var(--gold)] text-[var(--obsidian)] font-semibold" : "bg-white/[0.05] border-white/15 text-[var(--ivory-muted)] hover:border-white/35"
      }`}
    >
      {children}
      <span className={`text-xs tabular-nums ${active ? "opacity-70" : "text-[var(--text-muted-warm)]"}`}>{count}</span>
    </Link>
  )
}

function emptyMessage(p: Omit<CatalogParams, "sortProvided">) {
  if (p.q) return `"${p.q}" ile eşleşen kayıt bulunamadı.`
  if (p.gender && !p.stock) return `${GENDER_LABEL[p.gender]} kategorisinde henüz yayınlanmış parfüm yok.`
  if (p.gender || p.stock) return "Bu filtreye uygun parfüm bulunamadı."
  return "Henüz yayında parfüm yok."
}

export default async function CatalogPage({ searchParams }: { searchParams: SP }) {
  const settings = await getCatalogSettings()
  const parsed = parseCatalogParams(await searchParams)
  const params = parsed.sortProvided ? parsed : { ...parsed, sort: settings.defaultSort }
  const { items: perfumes, counts, total } = await getCatalogPage(params)
  const titleWords = settings.heroTitle.trim().split(/\s+/)
  const titleLast = titleWords.length > 1 ? titleWords.pop() : null
  // Varsayılan sıralama adrese yazılmaz; yoksa kategori sayfaları noindex olur
  const linkParams = { ...params, sort: parsed.sortProvided ? parsed.sort : undefined }
  const filtered = !!(params.gender || params.q || params.stock)

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden pt-8 pb-6 md:pt-16 md:pb-12 px-4 sm:px-6">
        <div className="absolute inset-0 opacity-20" style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(201,168,92,0.3) 0%, transparent 70%)" }} />
        <div className="relative max-w-6xl mx-auto text-center">
          {settings.heroEyebrow && (
            <p className="text-sm mb-2" style={{ color: "var(--gold)" }}>
              {settings.heroEyebrow}
            </p>
          )}
          <h1 className="text-4xl md:text-6xl mb-3 text-balance" style={{ color: "var(--ivory)", lineHeight: 1.08 }}>
            {titleWords.join(" ")} {titleLast && <span style={{ color: "var(--gold)" }}>{titleLast}</span>}
          </h1>
          {settings.heroSubtitle && (
            <p className="text-sm md:text-base max-w-md mx-auto text-pretty" style={{ color: "var(--text-muted-warm)", lineHeight: 1.6 }}>
              {settings.heroSubtitle}
            </p>
          )}
        </div>
      </section>

      {/* Filtreler */}
      <section
        className="md:sticky md:top-14 z-30 border-b border-white/[0.06] md:backdrop-blur-md"
        style={{ background: "rgba(10,10,10,0.88)" }}
        aria-label="Filtreler"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col lg:flex-row lg:items-center gap-3">
          <SearchInput key={params.q ?? ""} defaultValue={params.q} />
          <div className="flex items-center gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5 [scrollbar-width:none]" role="group" aria-label="Cinsiyet">
            <Pill href={catalogHref(linkParams, { gender: undefined })} active={!params.gender} count={counts.genderAll}>
              Tümü
            </Pill>
            {(["KADIN", "ERKEK", "UNISEX"] as const).map((g) => (
              <Pill key={g} href={catalogHref(linkParams, { gender: g })} active={params.gender === g} count={counts.gender[g]}>
                {GENDER_LABEL[g]}
              </Pill>
            ))}
          </div>
          <div className="flex gap-2 lg:ml-auto">
            <FilterSelect
              label="Stok durumu"
              value={params.stock ?? "all"}
              options={[
                { value: "all", label: `Tüm stoklar (${counts.stockAll})`, href: catalogHref(linkParams, { stock: undefined }) },
                ...(["available", "low", "out"] as const).map((s) => ({ value: s, label: `${STOCK_LABEL[s]} (${counts.stock[s]})`, href: catalogHref(linkParams, { stock: s }) })),
              ]}
            />
            <FilterSelect
              label="Sıralama"
              value={params.sort}
              options={(
                [
                  ["newest", "En yeni üretim"],
                  ["name", "Ada göre"],
                  ["gender", "Cinsiyete göre"],
                  ["stock", "Stoğa göre"],
                ] as const
              ).map(([value, label]) => ({ value, label, href: catalogHref(linkParams, { sort: value }) }))}
            />
          </div>
        </div>
      </section>

      {/* Liste */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24" aria-label="Parfümler">
        <div className="flex items-center justify-between gap-3 mb-4 text-sm" style={{ color: "var(--text-muted-warm)" }}>
          <p aria-live="polite">{filtered ? `${total} parfümden ${perfumes.length} tanesi` : `${total} parfüm`}</p>
          {filtered && (
            <Link href="/" scroll={false} className="py-1 underline underline-offset-4 hover:text-[var(--gold)]">
              Filtreleri temizle
            </Link>
          )}
        </div>
        {perfumes.length === 0 ? (
          <div className="py-16 text-center">
            <RecipeBottle seed="bos" recipe={null} className="h-32 mx-auto mb-6" />
            <p className="text-lg" style={{ color: "var(--ivory)" }}>
              {emptyMessage(params)}
            </p>
            {filtered && (
              <Link href="/" className="text-sm mt-3 inline-block underline underline-offset-4" style={{ color: "var(--gold)" }}>
                Tüm koleksiyonu gör
              </Link>
            )}
          </div>
        ) : (
          <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {perfumes.map((p, i) => (
              <li key={p.id}>
                <PerfumeCard p={p} priority={i < 4} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function PerfumeCard({ p, priority }: { p: CatalogItem; priority: boolean }) {
  const latest = p.latestBatch
  const color = GENDER_COLOR[p.genderCategory]
  return (
    <article className="relative group h-full flex flex-col rounded-xl overflow-hidden border border-white/[0.08] bg-white/[0.03] transition-colors hover:border-[rgba(201,168,92,0.45)] focus-within:ring-2 focus-within:ring-[var(--gold)]">
      <div className="relative h-40 sm:h-48 flex items-end justify-center" style={{ background: `radial-gradient(ellipse at 50% 100%, ${color}1f 0%, transparent 70%)` }}>
        {p.coverImageUrl ? (
          <Image src={p.coverImageUrl} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" className="object-cover" priority={priority} />
        ) : (
          <RecipeBottle seed={p.slug} recipe={latest} dimmed={p.stock === "out"} className="h-32 sm:h-40 transition-transform duration-300 group-hover:-translate-y-1" />
        )}
        <span className="absolute top-2.5 left-2.5">
          <StockBadge stock={p.stock} />
        </span>
      </div>

      <div className="flex-1 flex flex-col p-3 sm:p-4">
        {p.brandName && (
          <p className="text-xs truncate" style={{ color: "var(--text-muted-warm)" }}>
            {p.brandName}
          </p>
        )}
        <h2 className="text-lg leading-snug line-clamp-2 break-words group-hover:text-[var(--gold)] transition-colors" style={{ color: "var(--ivory)" }}>
          {/* Kartın tamamını kaplayan link (erişilebilir ad = parfüm adı) */}
          <Link href={`/p/${p.slug}`} className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none">
            {p.name}
          </Link>
        </h2>
        <div className="mt-auto pt-3 text-xs space-y-1" style={{ color: "var(--text-muted-warm)" }}>
          {latest ? (
            <p>
              <span className="font-mono text-sm" style={{ color: "var(--gold)" }}>
                {formatRatio(latest.essenceRatio)}
              </span>{" "}
              esans, {formatMl(latest.totalVolumeMl)}
            </p>
          ) : (
            <p>Reçete paylaşılmadı</p>
          )}
          <p className="flex items-center gap-1.5 pr-9 min-w-0">
            {p.genderCategory !== "BELIRTILMEMIS" && (
              <span className="shrink-0" style={{ color }}>
                {GENDER_LABEL[p.genderCategory]}
              </span>
            )}
            {p.latestBatchDate && (
              <span className="truncate">{p.latestBatchDate.toLocaleDateString("tr-TR", { year: "numeric", month: "short", timeZone: "Europe/Istanbul" })}</span>
            )}
          </p>
        </div>
      </div>
      <Link
        href={`/karsilastir?a=${p.slug}`}
        className="absolute bottom-1.5 right-1.5 z-20 w-10 h-10 grid place-items-center rounded-full text-[var(--text-muted-warm)] hover:text-[var(--gold)] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
        aria-label={`${p.name} parfümünü karşılaştır`}
        title="Karşılaştır"
      >
        <ArrowLeftRight size={15} aria-hidden />
      </Link>
    </article>
  )
}
