"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { NotificationItem } from "@/hooks/use-dashboard"
import { Bell, CheckCircle, Info, AlertTriangle, AlertCircle } from "lucide-react"

export function Notifications({ notifications }: { notifications: NotificationItem[] }) {
    const getIcon = (type: NotificationItem["type"]) => {
        switch (type) {
            case "info": return <Info className="h-4 w-4 text-blue-500" />
            case "success": return <CheckCircle className="h-4 w-4 text-green-500" />
            case "warning": return <AlertTriangle className="h-4 w-4 text-yellow-500" />
            case "error": return <AlertCircle className="h-4 w-4 text-red-500" />
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    Notifications
                </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
                {notifications.map((notification) => (
                    <div
                        key={notification.id}
                        className="mb-4 grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0"
                    >
                        <span className="flex h-2 w-2 translate-y-1 rounded-full bg-sky-500" />
                        <div className="space-y-1">
                            <p className="text-sm font-medium leading-none">
                                {notification.title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {notification.description}
                            </p>
                            <p className="text-xs text-muted-foreground">{notification.time}</p>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
