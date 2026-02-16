import { useState, useEffect } from "react"
import { Users, Clock, Activity, TrendingUp, UserCheck, AlertCircle } from "lucide-react"

export type Role = "admin" | "doctor" | "receptionist"

export interface StatCardData {
    title: string
    value: string
    description: string
    icon: any
    trend?: {
        value: number
        label: string
        positive: boolean
    }
}

export interface QueueItem {
    token: string
    patient: string
    status: "waiting" | "consulting" | "completed" | "cancelled"
    waitTime: string
    doctor?: string
    service: string
}

export interface ActivityItem {
    id: string
    user: string
    action: string
    target: string
    time: string
    avatar?: string
}

export interface NotificationItem {
    id: string
    title: string
    description: string
    time: string
    read: boolean
    type: "info" | "success" | "warning" | "error"
}

export function useDashboard() {
    const [role, setRole] = useState<Role>("admin")
    const [isLoading, setIsLoading] = useState(true)

    // Mock Data
    const stats: Record<Role, StatCardData[]> = {
        admin: [
            {
                title: "Total Patients",
                value: "1,248",
                description: "Total registered patients",
                icon: Users,
                trend: { value: 12, label: "from last month", positive: true }
            },
            {
                title: "Avg Wait Time",
                value: "14 min",
                description: "Average across all departments",
                icon: Clock,
                trend: { value: 2, label: "faster than yesterday", positive: true }
            },
            {
                title: "Active Staff",
                value: "24",
                description: "Doctors and nurses on duty",
                icon: Activity,
            },
            {
                title: "Daily Revenue",
                value: "$12,450",
                description: "Total revenue today",
                icon: TrendingUp,
                trend: { value: 8, label: "from yesterday", positive: true }
            }
        ],
        doctor: [
            {
                title: "Patients Waiting",
                value: "8",
                description: "Currently in your queue",
                icon: Users,
            },
            {
                title: "Avg Consult Time",
                value: "12 min",
                description: "Per patient today",
                icon: Clock,
            },
            {
                title: "Completed Today",
                value: "14",
                description: "Patients consulted",
                icon: UserCheck,
                trend: { value: 4, label: "more than average", positive: true }
            },
            {
                title: "Pending Reports",
                value: "3",
                description: "Lab results to review",
                icon: AlertCircle,
                trend: { value: 1, label: "urgent", positive: false }
            }
        ],
        receptionist: [
            {
                title: "Active Queue",
                value: "42",
                description: "Total patients waiting",
                icon: Users,
                trend: { value: 5, label: "peak time", positive: false }
            },
            {
                title: "Check-ins Today",
                value: "156",
                description: "Patients registered",
                icon: UserCheck,
            },
            {
                title: "Doctors Available",
                value: "8/12",
                description: "Currently consulting",
                icon: Activity,
            },
            {
                title: "Avg Wait Time",
                value: "18 min",
                description: "Current estimation",
                icon: Clock,
                trend: { value: 4, label: "increasing", positive: false }
            }
        ]
    }

    const liveQueue: QueueItem[] = [
        { token: "A-042", patient: "Sarah Williams", status: "consulting", waitTime: "0 min", doctor: "Dr. Smith", service: "General" },
        { token: "A-043", patient: "Michael Chen", status: "waiting", waitTime: "12 min", doctor: "Dr. Smith", service: "General" },
        { token: "B-015", patient: "Emma Davis", status: "waiting", waitTime: "45 min", doctor: "Dr. Jones", service: "Cardiology" },
        { token: "A-044", patient: "James Wilson", status: "waiting", waitTime: "15 min", doctor: "Dr. Smith", service: "General" },
        { token: "C-008", patient: "Linda Taylor", status: "completed", waitTime: "22 min", doctor: "Dr. Brown", service: "Pediatrics" },
    ]

    const recentActivity: ActivityItem[] = [
        { id: "1", user: "Dr. Smith", action: "completed consultation", target: "A-041", time: "2 mins ago" },
        { id: "2", user: "Reception Desk", action: "registered new patient", target: "James Wilson", time: "5 mins ago" },
        { id: "3", user: "System", action: "generated report", target: "Daily Summary", time: "1 hour ago" },
        { id: "4", user: "Nurse Joy", action: "updated vitals", target: "A-043", time: "15 mins ago" },
    ]

    const notifications: NotificationItem[] = [
        { id: "1", title: "System Maintenance", description: "Scheduled for tonight at 2 AM", time: "1 hour ago", read: false, type: "info" },
        { id: "2", title: "High Wait Times", description: "Cardiology department wait time > 45 mins", time: "2 hours ago", read: false, type: "warning" },
        { id: "3", title: "New Policy Update", description: "Please review the new hygiene protocols", time: "5 hours ago", read: true, type: "info" },
    ]

    useEffect(() => {
        // Simulate loading
        setTimeout(() => setIsLoading(false), 1000)
    }, [])

    return {
        role,
        setRole,
        isLoading,
        stats: stats[role],
        liveQueue,
        recentActivity,
        notifications
    }
}
