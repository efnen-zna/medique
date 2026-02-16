"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ActivityItem } from "@/hooks/use-dashboard"

export function RecentActivity({ activities }: { activities: ActivityItem[] }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                <ScrollArea className="h-full">
                    <div className="space-y-4 pr-4">
                        {activities.map((item) => (
                            <div key={item.id} className="flex items-start gap-4 text-sm">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={`https://avatar.vercel.sh/${item.user}`} />
                                    <AvatarFallback>{item.user.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="grid gap-1">
                                    <div className="font-medium">
                                        {item.user}{" "}
                                        <span className="font-normal text-muted-foreground">
                                            {item.action}
                                        </span>{" "}
                                        <span className="font-medium text-foreground">
                                            {item.target}
                                        </span>
                                    </div>
                                    <div className="text-xs text-muted-foreground">{item.time}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    )
}
