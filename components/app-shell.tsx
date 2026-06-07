"use client"

import type React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Sparkles,
  LayoutDashboard,
  Baby,
  HeartPulse,
  Syringe,
  Activity,
  TrendingUp,
  MessageSquareHeart,
  Users,
  Stethoscope,
  Search,
  BookOpen,
  Bell,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["parent", "doctor", "babysitter"] },
  { href: "/dashboard/children", label: "Children", icon: Baby, roles: ["parent"] },
  { href: "/dashboard/health-records", label: "Health Records", icon: HeartPulse, roles: ["parent"] },
  { href: "/dashboard/vaccinations", label: "Vaccinations", icon: Syringe, roles: ["parent"] },
  { href: "/dashboard/activities", label: "Activities", icon: Activity, roles: ["parent"] },
  { href: "/dashboard/growth", label: "Growth & Milestones", icon: TrendingUp, roles: ["parent"] },
  { href: "/dashboard/assistant", label: "AI Assistant", icon: MessageSquareHeart, roles: ["parent", "doctor", "babysitter"] },
  { href: "/dashboard/community", label: "Community", icon: Users, roles: ["parent", "doctor", "babysitter"] },
  { href: "/dashboard/doctors", label: "Doctors", icon: Stethoscope, roles: ["parent"] },
  { href: "/dashboard/babysitters", label: "Babysitters", icon: Search, roles: ["parent"] },
  { href: "/dashboard/resources", label: "Resources", icon: BookOpen, roles: ["parent", "doctor", "babysitter"] },
  { href: "/dashboard/appointments", label: "My Appointments", icon: Stethoscope, roles: ["doctor"] },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, roles: ["parent", "doctor", "babysitter"] },
  { href: "/dashboard/profile", label: "Profile & Settings", icon: Settings, roles: ["parent", "doctor", "babysitter"] },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.replace("/login")
  }, [loading, user, router])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <Sparkles className="h-8 w-8 animate-pulse text-primary" />
      </div>
    )
  }

  const items = navItems.filter((i) => i.roles.includes(user.role))

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Sparkles className="h-5 w-5" />
        </span>
        <span className="text-lg font-bold tracking-tight">BrightSteps</span>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {items.map((item) => {
          const active = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          )
        })}
        {user.role === "admin" && (
          <Link
            href="/admin"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname.startsWith("/admin")
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Shield className="h-4 w-4 shrink-0" />
            Admin Panel
          </Link>
        )}
      </nav>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="hidden w-64 shrink-0 border-r bg-card lg:block">{SidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 border-r bg-card">
            <button className="absolute right-3 top-4 text-muted-foreground" onClick={() => setMobileOpen(false)} aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card/80 px-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
            <span className="text-sm font-medium capitalize text-muted-foreground">{user.role} workspace</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/dashboard/notifications">
              <Button variant="ghost" size="icon" aria-label="Notifications">
                <Bell className="h-5 w-5" />
              </Button>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-full p-1 hover:bg-muted" aria-label="Account menu">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-xs text-primary-foreground">
                      {user.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="font-medium">{user.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile">
                    <Settings className="mr-2 h-4 w-4" /> Profile & Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    logout()
                    router.push("/")
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
