"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, Users, ShieldCheck, Activity, Calendar, Lock } from "lucide-react"

const features = [
    {
        icon: Clock,
        title: "Real-Time Tracking",
        description: "Patients can track their token status live from their mobile devices.",
        color: "text-blue-500",
    },
    {
        icon: Users,
        title: "Role-Based Dashboards",
        description: "Dedicated interfaces for Doctors, Receptionists, and Admins.",
        color: "text-green-500",
    },
    {
        icon: Activity,
        title: "Priority Handling",
        description: "Smart algorithms to manage emergency cases and VIP patients.",
        color: "text-red-500",
    },
    {
        icon: Calendar,
        title: "Smooth Scheduling",
        description: "Integrated appointment booking to reduce peak-hour congestion.",
        color: "text-purple-500",
    },
    {
        icon: Lock,
        title: "Secure Authentication",
        description: "Enterprise-grade security for staff accounts and patient data.",
        color: "text-indigo-500",
    },
    {
        icon: ShieldCheck,
        title: "HIPAA Compliant",
        description: "Built with privacy-first architecture to protect sensitive health data.",
        color: "text-orange-500",
    },
]

export function Features() {
    return (
        <section id="features" className="w-full py-24 bg-slate-50 dark:bg-slate-900/50">
            <div className="container mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Features designed for efficiency</h2>
                        <p className="max-w-[900px] text-zinc-500 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed dark:text-zinc-400">
                            Everything you need to modernize your hospital's patient flow management.
                        </p>
                    </div>
                </div>
                <div className="mx-auto grid max-w-5xl items-center gap-6 py-12 lg:grid-cols-3">
                    {features.map((feature, index) => (
                        <Card key={index} className="relative overflow-hidden border-none shadow-md transition-shadow hover:shadow-xl bg-background">
                            <CardHeader>
                                <feature.icon className={`h-10 w-10 ${feature.color}`} />
                            </CardHeader>
                            <CardContent>
                                <CardTitle className="mb-2 text-xl">{feature.title}</CardTitle>
                                <CardDescription className="text-base">{feature.description}</CardDescription>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    )
}
