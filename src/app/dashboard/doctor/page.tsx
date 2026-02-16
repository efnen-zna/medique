import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, Users, CheckCircle, Stethoscope } from "lucide-react"

const dummyQueue = [
    { token: "T-001", patient: "Ahmed Khan", status: "consulting", time: "10:30 AM", priority: "normal" },
    { token: "T-002", patient: "Sara Ali", status: "waiting", time: "10:45 AM", priority: "urgent" },
    { token: "T-003", patient: "Rizwan Shah", status: "waiting", time: "11:00 AM", priority: "normal" },
    { token: "T-004", patient: "Fatima Noor", status: "waiting", time: "11:15 AM", priority: "emergency" },
]

const DoctorDashboard = () => {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Doctor Dashboard</h1>
                <p className="text-muted-foreground">Manage your patient queue</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">My Queue</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">4</div>
                        <p className="text-xs text-muted-foreground">3 waiting, 1 consulting</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Avg Wait Time</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">15 min</div>
                        <p className="text-xs text-muted-foreground">Below average today</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">8</div>
                        <p className="text-xs text-muted-foreground">Great progress!</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Stethoscope className="h-5 w-5" />
                        My Patient Queue
                    </CardTitle>
                    <CardDescription>Patients assigned to you today</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {dummyQueue.map((item) => (
                            <div key={item.token} className="flex items-center justify-between rounded-lg border p-4">
                                <div className="flex items-center gap-4">
                                    <span className="font-mono text-sm font-bold">{item.token}</span>
                                    <span className="font-medium">{item.patient}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm text-muted-foreground">{item.time}</span>
                                    <Badge variant={
                                        item.priority === "emergency" ? "destructive" :
                                            item.priority === "urgent" ? "default" : "outline"
                                    }>
                                        {item.priority}
                                    </Badge>
                                    <Badge variant={
                                        item.status === "consulting" ? "secondary" : "outline"
                                    }>
                                        {item.status}
                                    </Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default DoctorDashboard
