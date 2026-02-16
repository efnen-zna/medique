"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Users, Clock, ShieldCheck, Activity } from "lucide-react"

const stats = [
    {
        icon: Users,
        value: "10,000+",
        label: "Patients Managed",
        color: "text-blue-500",
        bg: "bg-blue-500/10",
    },
    {
        icon: Activity,
        value: "50+",
        label: "Doctors & Staff",
        color: "text-green-500",
        bg: "bg-green-500/10",
    },
    {
        icon: Clock,
        value: "99.9%",
        label: "System Uptime",
        color: "text-purple-500",
        bg: "bg-purple-500/10",
    },
    {
        icon: ShieldCheck,
        value: "24/7",
        label: "Real-time Monitoring",
        color: "text-indigo-500",
        bg: "bg-indigo-500/10",
    },
]

export function Stats() {
    return (
        <section className="w-full py-12">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-8">
                    {stats.map((stat, index) => (
                        <Card key={index} className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
                            <CardContent className="p-6">
                                <div className="flex flex-col items-center space-y-2 text-center">
                                    <div className={`rounded-full p-3 ${stat.bg} ${stat.color}`}>
                                        <stat.icon className="h-6 w-6" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-2xl font-bold tracking-tight">{stat.value}</h3>
                                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    )
}
