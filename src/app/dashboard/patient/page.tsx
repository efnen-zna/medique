import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, Ticket, CheckCircle } from "lucide-react"

const PatientDashboard = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Queue Status</h1>
                <p className="text-muted-foreground">Track your position in the queue</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Your Token</CardTitle>
                        <Ticket className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">T-048</div>
                        <p className="text-xs text-muted-foreground">Issued at 10:30 AM</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Estimated Wait</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">~20 min</div>
                        <p className="text-xs text-muted-foreground">3 patients ahead of you</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Status</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <Badge className="text-lg px-3 py-1">Waiting</Badge>
                        <p className="text-xs text-muted-foreground mt-2">Dr. Sarah — General Medicine</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Queue Progress</CardTitle>
                    <CardDescription>Live updates on the current queue</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {[
                            { token: "T-045", status: "completed" },
                            { token: "T-046", status: "completed" },
                            { token: "T-047", status: "consulting" },
                            { token: "T-048", status: "waiting", isMine: true },
                            { token: "T-049", status: "waiting" },
                        ].map((item) => (
                            <div
                                key={item.token}
                                className={`flex items-center justify-between rounded-lg border p-3 ${item.isMine ? "border-primary bg-primary/5 ring-1 ring-primary" : ""}`}
                            >
                                <span className={`font-mono text-sm font-bold ${item.isMine ? "text-primary" : ""}`}>
                                    {item.token} {item.isMine && "(You)"}
                                </span>
                                <Badge variant={
                                    item.status === "completed" ? "outline" :
                                        item.status === "consulting" ? "secondary" : "default"
                                }>
                                    {item.status}
                                </Badge>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default PatientDashboard
