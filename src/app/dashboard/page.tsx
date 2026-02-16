"use client"

import { useDashboard, Role } from "@/hooks/use-dashboard"
import { SummaryCards } from "@/components/dashboard/summary-cards"
import { LiveQueue } from "@/components/dashboard/live-queue"
import { ActionPanel } from "@/components/dashboard/action-panel"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { Notifications } from "@/components/dashboard/notifications"
import { PatientTrendChart } from "@/components/dashboard/patient-trend-chart"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChevronDown, RefreshCcw } from "lucide-react"
import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import { toast } from "sonner" // Ensure sonner is installed

export default function DashboardPage() {
    const { role, setRole, isLoading, stats, liveQueue, recentActivity, notifications } = useDashboard()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    const handleRoleChange = (newRole: Role) => {
        setRole(newRole)
        toast.success(`Switched to ${newRole.charAt(0).toUpperCase() + newRole.slice(1)} view`)
    }

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <div className="space-y-1">
                    <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                    <p className="text-muted-foreground">
                        Welcome back, Dr. Afnan
                    </p>
                </div>
                <div className="flex items-center space-x-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="ml-auto">
                                View as: {role.charAt(0).toUpperCase() + role.slice(1)} <ChevronDown className="ml-2 h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleRoleChange("admin")}>
                                Admin
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRoleChange("doctor")}>
                                Doctor
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleRoleChange("receptionist")}>
                                Receptionist
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Button onClick={() => toast.info("Refreshing data...")} size="icon" variant="outline">
                        <RefreshCcw className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-4"
            >
                <SummaryCards stats={stats} />

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <div className="col-span-4 lg:col-span-4 space-y-4">
                        <PatientTrendChart />
                        <LiveQueue queue={liveQueue} />
                        <RecentActivity activities={recentActivity} />
                    </div>
                    <div className="col-span-3 lg:col-span-3 space-y-4">
                        <ActionPanel />
                        <Notifications notifications={notifications} />
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
