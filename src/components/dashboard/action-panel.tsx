"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Ticket, FileText, Settings, UserPlus, Calendar } from "lucide-react"

export function ActionPanel() {
    const actions = [
        { label: "New Patient", icon: UserPlus, variant: "default" as const },
        { label: "Issue Token", icon: Ticket, variant: "outline" as const },
        { label: "Reports", icon: FileText, variant: "ghost" as const },
        { label: "Schedule", icon: Calendar, variant: "ghost" as const },
        { label: "Settings", icon: Settings, variant: "ghost" as const },
    ]

    return (
        <Card>
            <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
                {actions.map((action) => (
                    <Button
                        key={action.label}
                        variant={action.variant}
                        className="w-full justify-start gap-2"
                    >
                        <action.icon className="h-4 w-4" />
                        {action.label}
                    </Button>
                ))}
            </CardContent>
        </Card>
    )
}
