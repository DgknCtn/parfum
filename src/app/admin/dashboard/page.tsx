import Link from "next/link"
import { ArrowRight, Package, AlertTriangle, TrendingDown, Info, FileSpreadsheet } from "lucide-react"
import { formatBatchLabel } from "@/lib/text"
import { DashboardCharts } from "@/components/admin/DashboardCharts"
import { getDashboardInsights } from "@/lib/insights"

// Her istekte güncel veri (aksi halde build anında donuyordu)
export const dynamic = "force-dynamic"

const fmtMl = (n: number) => `${(Math.round(n * 100) / 100).toLocaleString("tr-TR")} ml`
const fmtDate = (d: Date, unknown?: boolean) => (unknown ? "Tarih bilinmiyor" : d.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" }))

const TONE = {
  danger: { bg: "rgba(239,68,68,0.07)", color: "#b91c1c", Icon: AlertTriangle },
  warn: { bg: "rgba(234,179,8,0.09)", color: "#854d0e", Icon: TrendingDown },
  info: { bg: "rgba(59,130,246,0.06)", color: "#1d4ed8", Icon: Info },
}

export default async function DashboardPage() {
  const d = await getDashboardInsights()

  const statCards = [
    { label: "Parfüm", value: d.totalPerfumes, sub: `${d.publicPerfumes} tanesi public`, href: "/admin/perfumes" },
    { label: "Esans", value: d.totalEssences, sub: "toplam çeşit", href: "/admin/essences" },
    { label: "Üretilebilir", value: d.producible.length, sub: "reçete, eldeki stokla", href: "#uretilebilir", color: "#15803d" },
    { label: "Az stok", value: d.lowStock.length, sub: "esans", href: "/admin/essences?status=AZ_STOK", color: "#a16207" },
    { label: "Bitti", value: d.outOfStock.length, sub: "esans", href: "/admin/essences?status=BITTI", color: "#b91c1c" },
    { label: "Tutarsız", value: d.inconsistent.length, sub: "stok defteri", href: "/admin/essences?status=TUTARSIZ", color: "#6d28d9" },
  ]

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl" style={{ color: "var(--charcoal)" }}>
            Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted-warm)" }}>
            Üretim ve stok durumuna genel bakış
          </p>
        </div>
        <Link href="/admin/import" className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border bg-white text-sm hover:border-[var(--gold)]" style={{ borderColor: "var(--border)", color: "var(--charcoal)" }}>
          <FileSpreadsheet size={14} aria-hidden /> Excel içe aktar
        </Link>
      </div>

      <div className="grid grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-3">
        {statCards.map((card) => (
          <Link key={card.label} href={card.href} className="rounded-xl p-3 sm:p-4 border bg-white transition-colors hover:border-[var(--gold)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]" style={{ borderColor: "var(--border)" }}>
            <p className="text-xs sm:text-sm" style={{ color: "var(--text-muted-warm)" }}>
              {card.label}
            </p>
            <p className="text-3xl font-serif my-0.5" style={{ color: card.value > 0 ? (card.color ?? "var(--charcoal)") : "var(--text-muted-warm)" }}>
              {card.value}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted-warm)" }}>
              {card.sub}
            </p>
          </Link>
        ))}
      </div>

      {/* Akıllı öneriler */}
      {d.suggestions.length > 0 && (
        <section aria-labelledby="oneriler">
          <h2 id="oneriler" className="text-lg mb-3" style={{ color: "var(--charcoal)" }}>
            Dikkat gerektirenler
          </h2>
          <ul className="rounded-xl border bg-white overflow-hidden divide-y divide-[var(--border)]" style={{ borderColor: "var(--border)" }}>
            {d.suggestions.slice(0, 10).map((s, i) => {
              const t = TONE[s.tone]
              return (
                <li key={i}>
                  <Link href={s.href} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-[var(--ivory)]" style={{ color: "var(--charcoal)" }}>
                    <span className="grid place-items-center w-7 h-7 rounded-full shrink-0" style={{ background: t.bg, color: t.color }}>
                      <t.Icon size={14} aria-hidden />
                    </span>
                    <span className="flex-1 min-w-0">{s.text}</span>
                    <ArrowRight size={14} className="shrink-0" style={{ color: "var(--text-muted-warm)" }} aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Son üretimler */}
        <section aria-labelledby="son-uretimler">
          <div className="flex items-center justify-between mb-3">
            <h2 id="son-uretimler" className="text-lg font-serif" style={{ color: "var(--charcoal)" }}>
              Son üretimler
            </h2>
            <Link href="/admin/batches" className="text-xs flex items-center gap-1 hover:underline" style={{ color: "#75602F" }}>
              Tümünü gör <ArrowRight size={12} />
            </Link>
          </div>
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)", background: "#fff" }}>
            {d.recentBatches.length === 0 ? (
              <div className="py-10 text-center">
                <Package size={28} className="mx-auto mb-2 opacity-20" />
                <p className="text-sm" style={{ color: "var(--text-muted-warm)" }}>
                  Henüz üretim kaydı yok.
                </p>
              </div>
            ) : (
              <ul>
                {d.recentBatches.map((b, i) => (
                  <li key={b.id} style={{ borderBottom: i < d.recentBatches.length - 1 ? "1px solid var(--border)" : "none" }}>
                    <Link href={`/admin/perfumes/${b.perfume.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--ivory)]">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: "var(--charcoal)" }}>
                          {b.perfume.name}
                        </p>
                        <p className="text-[11px] truncate" style={{ color: "var(--text-muted-warm)" }}>
                          {formatBatchLabel(b.batchLabel)}, {b.essence.name}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-mono" style={{ color: "var(--charcoal)" }}>
                          {fmtMl(b.totalVolumeMl)}
                        </p>
                        <p className="text-[11px]" style={{ color: "var(--text-muted-warm)" }}>
                          {fmtDate(b.productionDate, b.productionDateUnknown)}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Üretilebilir reçeteler */}
        <section aria-labelledby="uretilebilir-baslik" id="uretilebilir">
          <h2 id="uretilebilir-baslik" className="text-lg font-serif mb-3" style={{ color: "var(--charcoal)" }}>
            Eldeki stokla üretilebilir
          </h2>
          <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)", background: "#fff" }}>
            {d.producible.length === 0 ? (
              <p className="py-10 text-center text-sm" style={{ color: "var(--text-muted-warm)" }}>
                Mevcut stokla son reçetesi üretilebilen parfüm yok.
              </p>
            ) : (
              <ul className="max-h-[360px] overflow-y-auto">
                {d.producible.map((p, i) => (
                  <li key={p.perfumeId} style={{ borderBottom: i < d.producible.length - 1 ? "1px solid var(--border)" : "none" }}>
                    <Link href={`/admin/batches?yeni=1&parfum=${p.perfumeId}`} aria-label={`${p.perfumeName}: ${p.count} şişe üretilebilir, yeni üretim başlat`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--ivory)]">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate" style={{ color: "var(--charcoal)" }}>
                          {p.perfumeName}
                        </p>
                        <p className="text-[11px]" style={{ color: "var(--text-muted-warm)" }}>
                          {fmtMl(p.totalVolumeMl)} şişe, %{(Math.round(p.essenceRatio * 1000) / 10).toLocaleString("tr-TR")} esans
                        </p>
                      </div>
                      <span className="text-sm font-mono font-semibold shrink-0" style={{ color: "#15803d" }}>
                        {p.count} şişe
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {d.lastImport && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-xs" style={{ background: "#fff", border: "1px solid var(--border)", color: "var(--text-muted-warm)" }}>
          <FileSpreadsheet size={14} aria-hidden />
          <span>
            Son içe aktarma: <strong style={{ color: "var(--charcoal)" }}>{d.lastImport.filename}</strong> · {d.lastImport.createdAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })} · {d.lastImport.successfulRows} başarılı, {d.lastImport.failedRows} hatalı, {d.lastImport.warningsCount} uyarılı
          </span>
        </div>
      )}

      <DashboardCharts />
    </div>
  )
}
