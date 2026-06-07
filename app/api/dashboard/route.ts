import type { NextRequest } from "next/server"
import { connectToDatabase } from "@/lib/mongodb"
import { Child, Vaccination, GrowthRecord, Activity, Milestone, Notification, Appointment } from "@/lib/models"
import { requireAuth } from "@/lib/auth"
import { ok, handleError } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase()
    const auth = requireAuth(req)
    const parentId = auth.userId

    const children = await Child.find({ parent: parentId }).sort({ createdAt: -1 })
    const childCount = children.length

    const now = new Date()
    const upcomingVaccinations = await Vaccination.find({
      parent: parentId,
      status: { $ne: "completed" },
      dueDate: { $gte: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 365) },
    })
      .populate("child", "name")
      .sort({ dueDate: 1 })
      .limit(5)

    const completedVaccinations = await Vaccination.countDocuments({ parent: parentId, status: "completed" })
    const totalVaccinations = await Vaccination.countDocuments({ parent: parentId })

    // latest growth per child
    const latestGrowth = await GrowthRecord.find({ parent: parentId }).sort({ date: -1 }).limit(10).populate("child", "name")

    // activity totals for last 7 days
    const weekAgo = new Date(now.getTime() - 1000 * 60 * 60 * 24 * 7)
    const recentActivities = await Activity.find({ parent: parentId, date: { $gte: weekAgo } })
    const activityStats: Record<string, number> = {}
    for (const a of recentActivities) {
      activityStats[a.type] = (activityStats[a.type] || 0) + a.value
    }

    const milestonesAchieved = await Milestone.countDocuments({ parent: parentId, achieved: true })
    const totalMilestones = await Milestone.countDocuments({ parent: parentId })

    const upcomingAppointments = await Appointment.find({
      parent: parentId,
      date: { $gte: now },
      status: { $ne: "cancelled" },
    })
      .populate("doctor", "name specialization")
      .sort({ date: 1 })
      .limit(3)

    const unreadNotifications = await Notification.countDocuments({ user: parentId, read: false })

    return ok({
      children,
      childCount,
      upcomingVaccinations,
      vaccinationProgress: {
        completed: completedVaccinations,
        total: totalVaccinations,
      },
      latestGrowth,
      activityStats,
      milestoneProgress: { achieved: milestonesAchieved, total: totalMilestones },
      upcomingAppointments,
      unreadNotifications,
    })
  } catch (error) {
    return handleError(error)
  }
}
