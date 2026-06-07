"use client"

import useSWR from "swr"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { swrFetcher } from "@/lib/api-client"
import { PageHeader } from "@/components/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Baby, Syringe, Activity, HeartPulse, Bell, TrendingUp, Plus, ArrowRight } from "lucide-react"
import { format } from "date-fns"

export default function DashboardPage() {
  const { user } = useAuth()
  const { data, isLoading } = useSWR("/dashboard", swrFetcher)

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Loading your overview…" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  const stats = data?.stats ?? { children: 0, upcomingVaccinations: 0, activitiesThisWeek: 0, healthRecords: 0 }
  const upcoming = data?.upcomingVaccinations ?? []
  const notifications = data?.notifications ?? []
  const vaccinationProgress = data?.vaccinationProgress ?? { completed: 0, total: 0 }

  const cards = [
    { label: "Children", value: stats.children, icon: Baby, href: "/dashboard/children" },
    { label: "Upcoming Vaccines", value: stats.upcomingVaccinations, icon: Syringe, href: "/dashboard/vaccinations" },
    { label: "Activities This Week", value: stats.activitiesThisWeek, icon: Activity, href: "/dashboard/activities" },
    { label: "Health Records", value: stats.healthRecords, icon: HeartPulse, href: "/dashboard/health-records" },
  ]

  const pct = vaccinationProgress.total ? Math.round((vaccinationProgress.completed / vaccinationProgress.total) * 100) : 0

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? ""}`}
        description="Here's a snapshot of your family's health and progress."
        action={
          <Link href="/dashboard/children">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Add Child
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href}>
            <Card className="transition-colors hover:border-primary/50">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm text-muted-foreground">{c.label}</p>
                  <p className="mt-1 text-3xl font-bold">{c.value}</p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <c.icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Syringe className="h-4 w-4 text-primary" /> Upcoming Vaccinations
            </CardTitle>
            <Link href="/dashboard/vaccinations" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {upcoming.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No upcoming vaccinations scheduled.</p>
            ) : (
              <ul className="divide-y">
                {upcoming.map((v: any) => (
                  <li key={v._id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{v.name}</p>
                      <p className="text-sm text-muted-foreground">{v.childName}</p>
                    </div>
                    <span className="text-sm text-muted-foreground">{format(new Date(v.dueDate), "MMM d, yyyy")}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" /> Vaccination Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold">{pct}%</span>
              <span className="text-sm text-muted-foreground">
                {vaccinationProgress.completed}/{vaccinationProgress.total} done
              </span>
            </div>
            <Progress value={pct} className="mt-3" />
            <Link href="/dashboard/vaccinations">
              <Button variant="outline" className="mt-4 w-full bg-transparent">
                Manage schedule <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4 text-primary" /> Recent Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          {notifications.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">You're all caught up.</p>
          ) : (
            <ul className="divide-y">
              {notifications.map((n: any) => (
                <li key={n._id} className="flex items-start gap-3 py-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="text-sm text-muted-foreground">{n.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
