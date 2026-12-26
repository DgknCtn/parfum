"use client"

import { Suspense, useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { fmtMl } from "@/lib/client-api"
import { formatBatchLabel } from "@/lib/text"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { History, ArrowUpCircle, ArrowDownCircle, SlidersHorizontal, RefreshCw } from "lucide-react"

interface Essence { id: string; name: string }
interface Movement {
  id: string
  movementType: string
  quantityMl: number
  reason: string | null
  createdAt: string
  createdBy: string | null
  essence: { id: string; name: string }
  batch: { id: string; batchLabel: string; perfume: { name: string } } | null
}

const TYPE_LABELS: Record<string, { label: string; color: string }> = {
  initial_import:    { label: "İlk Giriş",     color: "#1d4ed8" },
  production_usage:  { label: "Üretimde Kullanıldı", color: "#b91c1c" },
  manual_adjustment: { label: "Manuel Düzeltme",  color: "#854d0e" },
  correction:        { label: "Düzeltme",       color: "#6d28d9" },
  deletion_reversal: { label: "Silme İadesi",   color: "#047857" },
}

export default function StockMovementsPage() {
  return (
    <Suspense fallback={null}>
      <StockMovementsInner />
    </Suspense>
  )
}

function StockMovementsInner() {
  // Esanslar sayfasından ?essence=<id> ile gelinirse o esansa filtrelenir
  const initialEssence = useSearchParams().get("essence") ?? ""
  const [movements, setMovements] = useState<Movement[]>([])
  const [essences, setEssences] = useState<Essence[]>([])
  const [loading, setLoading] = useState(true)
  const [essenceFilter, setEssenceFilter] = useState(initialEssence)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  async function applyMovements(res: Response) {
    if (res.ok) {
      const data = await res.json()
      setMovements(data.movements)
      setTotalPages(data.pages)
      setTotal(data.total)
    } else toast.error("Stok hareketleri yüklenemedi. Sayfayı yenileyip tekrar dene.")
    setLoading(false)
  }

  function fetchMovements(p = 1, eId = essenceFilter) {
    setLoading(true)
    const params = new URLSearchParams({ page: String(p) })
    if (eId) params.set("essenceId", eId)
    return fetch(`/api/admin/stock-movements?${params}`).then(applyMovements)
  }

  useEffect(() => {
    fetch("/api/admin/essences").then(async (res) => {
      if (res.ok) setEssences(await res.json())
    })
    fetch(`/api/admin/stock-movements?page=1${initialEssence ? `&essenceId=${encodeURIComponent(initialEssence)}` : ""}`).then(applyMovements)
  }, [initialEssence])

  function handleFilterChange(val: string | null) {
    const v = !val || val === "ALL" ? "" : val
    setEssenceFilter(v)
    setPage(1)
    fetchMovements(1, v)
  }

  function handlePage(p: number) {
    setPage(p)
    fetchMovements(p)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0">
          <h1 className="text-3xl font-serif" style={{ color: "var(--charcoal)", fontFamily: "var(--font-gloock)" }}>
            Stok Geçmişi
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted-warm)" }}>
            {loading ? "Yükleniyor..." : `${total} hareket kaydı`}
          </p>
        </div>
      </div>

      <div className="flex gap-3 items-center flex-wrap">
        <SlidersHorizontal size={14} className="max-sm:hidden" aria-hidden style={{ color: "var(--text-muted-warm)" }} />
        <Select value={essenceFilter || "ALL"} onValueChange={handleFilterChange}>
          <SelectTrigger aria-label="Esans filtresi" className="w-full sm:w-72" style={{ background: "#fff", borderColor: "var(--border)" }}>
            <SelectValue>{(v: string) => essences.find((e) => e.id === v)?.name ?? "Tüm esanslar"}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Tüm esanslar</SelectItem>
            {essences.map(e => (
              <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)", background: "#fff" }}>
        {loading ? (
          <div className="py-16 text-center" style={{ color: "var(--text-muted-warm)" }}>
            <RefreshCw size={28} className="mx-auto mb-3 animate-spin opacity-30" />
            <p className="text-sm">Yükleniyor...</p>
          </div>
        ) : movements.length === 0 ? (
          <div className="py-16 text-center" style={{ color: "var(--text-muted-warm)" }}>
            <History size={28} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm">Kayıt bulunamadı</p>
          </div>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="rtable w-full text-sm md:min-w-[720px]">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--ivory)" }}>
                  {["Tarih", "Esans", "Hareket Tipi", "Miktar", "Parfüm / Parti", "Neden", "Kim"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{ color: "var(--text-muted-warm)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {movements.map((m, i) => {
                  const type = TYPE_LABELS[m.movementType] ?? { label: m.movementType, color: "#57534e" }
                  const isPositive = m.quantityMl >= 0
                  return (
                    <tr key={m.id} style={{ borderBottom: i < movements.length - 1 ? "1px solid var(--border)" : "none" }}>
                      <td data-label="Tarih" className="px-4 py-3 text-xs font-mono" style={{ color: "var(--text-muted-warm)" }}>
                        {new Date(m.createdAt).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" })}
                      </td>
                      <td className="rt-title px-4 py-3 font-medium" style={{ color: "var(--charcoal)" }}>{m.essence.name}</td>
                      <td data-label="Hareket" className="px-4 py-3">
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: `${type.color}14`, color: type.color, border: `1px solid ${type.color}44` }}>
                          {type.label}
                        </span>
                      </td>
                      <td data-label="Miktar" className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {isPositive
                            ? <ArrowUpCircle size={13} className="text-green-500 shrink-0" />
                            : <ArrowDownCircle size={13} className="text-red-400 shrink-0" />
                          }
                          <span className="font-mono text-xs" style={{ color: isPositive ? "#15803d" : "#b91c1c" }}>
                            {isPositive ? "+" : ""}{fmtMl(m.quantityMl)}
                          </span>
                        </div>
                      </td>
                      <td data-label="Parfüm / parti" className={`px-4 py-3 text-xs ${m.batch ? "" : "rt-empty"}`} style={{ color: "var(--text-muted-warm)" }}>
                        {m.batch ? `${m.batch.perfume.name} / ${formatBatchLabel(m.batch.batchLabel)}` : "—"}
                      </td>
                      <td data-label="Neden" className="rt-wide px-4 py-3 text-xs md:max-w-[240px] md:truncate" title={m.reason ?? undefined} style={{ color: "var(--text-muted-warm)" }}>
                        {m.reason ?? "—"}
                      </td>
                      <td data-label="Kim" className="rt-empty px-4 py-3 text-xs" style={{ color: "var(--text-muted-warm)" }}>
                        {m.createdBy ? m.createdBy.split("@")[0] : "—"}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => handlePage(page - 1)}
            disabled={page === 1}
            className="text-xs px-3 py-1.5 rounded border disabled:opacity-30 transition-opacity"
            style={{ borderColor: "var(--border)", color: "var(--charcoal)" }}
          >
            ← Önceki
          </button>
          <span className="text-xs" style={{ color: "var(--text-muted-warm)" }}>
            {page} / {totalPages}
          </span>
          <button
            onClick={() => handlePage(page + 1)}
            disabled={page === totalPages}
            className="text-xs px-3 py-1.5 rounded border disabled:opacity-30 transition-opacity"
            style={{ borderColor: "var(--border)", color: "var(--charcoal)" }}
          >
            Sonraki →
          </button>
        </div>
      )}
    </div>
  )
}
