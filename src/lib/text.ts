/**
 * Türkçe ve aksan duyarsız metin normalizasyonu: "Hacıvat" ≈ "HACIVAT" ≈ "hacivat", "İssey" ≈ "issey".
 * Harf/rakam dışındaki karakterler boşluğa çevrilir.
 */
export function foldText(s: string): string {
  return s
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
}

/** Sorgudaki her kelime alanlardan herhangi birinde geçiyorsa true ("dior sauvage" → marka + ad). */
export function matchesQuery(fields: (string | null | undefined)[], query: string): boolean {
  const tokens = foldText(query).split(" ").filter(Boolean)
  // Sorgu yalnızca noktalama/emoji ise hiçbir şeyle eşleşmez; boş sorgu her şeyle eşleşir.
  if (!tokens.length) return query.trim() === ""
  const folded = fields.filter((f): f is string => !!f).map(foldText)
  const words = folded.join(" ")
  // "no5" → "No:5", "dhermes" → "D'Hermes"
  const compact = folded.map((f) => f.replace(/ /g, ""))
  return tokens.every((t) => words.includes(t) || compact.some((c) => c.includes(t)))
}

const NUMBERED_LABEL = /^\s*(\d+)\s*\.?\s*part[iıİ]\s*$/i

/** "6.PARTİ" → "6. Parti". Tanınmayan etiketler olduğu gibi kalır. */
export function formatBatchLabel(label: string): string {
  const m = NUMBERED_LABEL.exec(label)
  return m ? `${Number(m[1])}. Parti` : label
}

/** Mevcut etiketlerdeki en yüksek parti numarası (yoksa 0). */
export function lastBatchNumber(labels: string[]): number {
  return labels.reduce((max, l) => {
    const m = NUMBERED_LABEL.exec(l)
    return m ? Math.max(max, Number(m[1])) : max
  }, 0)
}
