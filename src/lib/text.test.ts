import { describe, expect, it } from "vitest"
import { foldText, formatBatchLabel, lastBatchNumber, matchesQuery } from "./text"

describe("foldText", () => {
  it("Türkçe harfleri ve büyük/küçük farkını yok sayar", () => {
    for (const v of ["Hacıvat", "HACIVAT", "hacivat", "HACİVAT"]) expect(foldText(v)).toBe("hacivat")
    expect(foldText("İssey Miyake")).toBe("issey miyake")
    expect(foldText("Gül, Şeftali & Çiçek")).toBe("gul seftali cicek")
  })
})

describe("matchesQuery", () => {
  const sauvage = ["Sauvage", "Christian Dior"]
  it("marka ve adı birlikte arar", () => {
    expect(matchesQuery(sauvage, "dior sauvage")).toBe(true)
    expect(matchesQuery(sauvage, "dior invictus")).toBe(false)
  })
  it("noktalama farklarını tolere eder", () => {
    expect(matchesQuery(["No:5", "Chanel"], "no5")).toBe(true)
    expect(matchesQuery(["L'eau D'issey"], "leau dissey")).toBe(true)
  })
  it("boş sorgu eşleşir, anlamsız sorgu eşleşmez", () => {
    expect(matchesQuery(sauvage, " ")).toBe(true)
    expect(matchesQuery(sauvage, "???")).toBe(false)
  })
})

describe("parti etiketleri", () => {
  it("numaralı etiketleri düzgün yazar", () => {
    expect(formatBatchLabel("6.PARTİ")).toBe("6. Parti")
    expect(formatBatchLabel("6. parti")).toBe("6. Parti")
    expect(formatBatchLabel("Yaz denemesi")).toBe("Yaz denemesi")
  })
  it("son parti numarasını bulur", () => {
    expect(lastBatchNumber(["1.PARTİ", "10. Parti", "Deneme"])).toBe(10)
    expect(lastBatchNumber([])).toBe(0)
  })
})
