"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"
import {
  LayoutDashboard,
  Droplets,
  FlaskConical,
  Package,
  FileSpreadsheet,
  LogOut,
  Globe,
  X,
  Plus,
  History,
  ScrollText,
  Settings,
} from "lucide-react"

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/perfumes", label: "Parfümler", icon: FlaskConical },
  { href: "/admin/essences", label: "Esanslar", icon: Droplets },
  { href: "/admin/batches", label: "Üretimler", icon: Package },
  { href: "/admin/stock-movements", label: "Stok Geçmişi", icon: History },
  { href: "/admin/activity", label: "Etkinlik Günlüğü", icon: ScrollText },
  { href: "/admin/import", label: "Excel İçe Aktar", icon: FileSpreadsheet },
  { href: "/admin/settings", label: "Katalog Ayarları", icon: Settings },
]

interface SidebarProps {
  open?: boolean
  onClose?: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success("Çıkış yapıldı")
    router.push("/login")
    router.refresh()
  }

  function handleNavClick() {
    onClose?.()
  }

  return (
    <aside
      id="admin-sidebar"
      aria-label="Yönetim menüsü"
      className={[
        "fixed left-0 top-0 h-full w-64 md:w-56 flex flex-col z-40 overflow-y-auto",
        "transition-[translate,visibility] duration-200 ease-in-out",
        open ? "translate-x-0" : "-translate-x-full invisible md:visible md:translate-x-0",
      ].join(" ")}
      style={{
        background: "var(--obsidian)",
        borderRight: "1px solid rgba(201,168,92,0.1)",
        // Koyu zeminde soluk metin için açık ton (admin-theme açık zemine göre koyulaştırıyor)
        ["--text-muted-warm" as string]: "#a8a092",
      }}
    >
      {/* Logo */}
      <div className="px-6 py-6 border-b flex items-start justify-between" style={{ borderColor: "rgba(201,168,92,0.1)" }}>
        <div>
          <div lang="en" className="text-[10px] tracking-[0.4em] uppercase mb-1" style={{ color: "var(--gold)" }}>
            Atelier
          </div>
          <div
            className="text-2xl"
            style={{ color: "var(--ivory)", fontFamily: "var(--font-gloock)", lineHeight: 1 }}
          >
            Parfum
          </div>
          <div className="text-[10px] mt-1.5 tracking-widest uppercase" style={{ color: "var(--text-muted-warm)" }}>
            Admin Paneli
          </div>
        </div>
        {/* Close button — only visible on mobile */}
        <button
          type="button"
          onClick={onClose}
          className="md:hidden p-2.5 -mr-2.5 -mt-1 rounded"
          aria-label="Menüyü kapat"
        >
          <X size={20} style={{ color: "var(--ivory)" }} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <Link
          href="/admin/batches?yeni=1"
          onClick={handleNavClick}
          className="flex items-center justify-center gap-2 h-10 mb-3 rounded-md text-sm font-semibold transition-colors bg-[var(--gold)] text-[var(--obsidian)] hover:bg-[var(--gold-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        >
          <Plus size={15} aria-hidden /> Yeni üretim
        </Link>
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              aria-current={active ? "page" : undefined}
              className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-all duration-150 group hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              style={{
                background: active ? "rgba(201,168,92,0.12)" : "transparent",
                color: active ? "var(--gold)" : "var(--text-muted-warm)",
              }}
            >
              <Icon
                size={15}
                style={{ color: active ? "var(--gold)" : "var(--text-muted-warm)" }}
              />
              <span className="text-sm">{item.label}</span>
              {active && (
                <div
                  className="ml-auto w-1 h-1 rounded-full"
                  style={{ background: "var(--gold)" }}
                />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 space-y-0.5 border-t" style={{ borderColor: "rgba(201,168,92,0.1)" }}>
        <Link
          href="/"
          target="_blank"
          onClick={handleNavClick}
          className="flex items-center gap-3 px-3 py-2.5 rounded-md text-xs transition-all duration-150"
          style={{ color: "var(--text-muted-warm)" }}
        >
          <Globe size={15} />
          <span className="tracking-wide">Public Katalog</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs transition-all duration-150 hover:text-red-400"
          style={{ color: "var(--text-muted-warm)" }}
        >
          <LogOut size={15} />
          <span className="tracking-wide">Çıkış Yap</span>
        </button>
      </div>
    </aside>
  )
}
