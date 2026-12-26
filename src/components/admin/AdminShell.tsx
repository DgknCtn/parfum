"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "./Sidebar"
import Link from "next/link"
import { Menu, Plus } from "lucide-react"
import { ConfirmProvider } from "./ConfirmDialog"

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    if (!sidebarOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSidebarOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [sidebarOpen])

  return (
    <ConfirmProvider>
      {/* Mobile top bar */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-20 h-14 flex items-center justify-between px-4"
        style={{ background: "var(--obsidian)", borderBottom: "1px solid rgba(201,168,92,0.1)", ["--text-muted-warm" as string]: "#a8a092" }}
      >
        <div className="flex items-center gap-2">
          <span lang="en" className="text-[10px] tracking-[0.35em] uppercase" style={{ color: "var(--gold)" }}>
            Atelier
          </span>
          <span className="text-lg" style={{ color: "var(--ivory)", fontFamily: "var(--font-gloock)" }}>
            Parfum
          </span>
          <span className="text-[10px] tracking-widest uppercase ml-1" style={{ color: "var(--text-muted-warm)" }}>
            Admin
          </span>
        </div>
        <div className="flex items-center gap-1">
        <Link href="/admin/batches?yeni=1" className="inline-flex items-center gap-1 h-9 px-3 rounded-md text-xs font-semibold" style={{ background: "var(--gold)", color: "var(--obsidian)" }}>
          <Plus size={14} aria-hidden /> Üretim
        </Link>
        <button
          type="button"
          aria-expanded={sidebarOpen}
          aria-controls="admin-sidebar"
          onClick={() => setSidebarOpen(true)}
          className="p-2.5 rounded-md transition-opacity hover:opacity-70"
          aria-label="Menüyü aç"
        >
          <Menu size={20} style={{ color: "var(--ivory)" }} />
        </button>
        </div>
      </div>

      {/* Backdrop */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black/60"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="md:ml-56 min-h-screen pt-14 md:pt-0">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8">
          {children}
        </div>
      </main>
    </ConfirmProvider>
  )
}
