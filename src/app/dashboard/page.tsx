import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, Clock, Activity, CheckCircle } from "lucide-react"

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Welcome back! Here&apos;s an overview of today&apos;s activity.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    title="Total Patients Today"
                    value="48"
                    description="+12% from yesterday"
                    icon={<Users className="h-4 w-4 text-muted-foreground" />}
                />
                <StatsCard
                    title="Currently Waiting"
                    value="12"
                    description="Avg wait: 15 min"
                    icon={<Clock className="h-4 w-4 text-muted-foreground" />}
                />
                <StatsCard
                    title="Being Consulted"
                    value="4"
                    description="Across 4 doctors"
                    icon={<Activity className="h-4 w-4 text-muted-foreground" />}
                />
                <StatsCard
                    title="Completed"
                    value="32"
                    description="Today so far"
                    icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
                />
            </div>

            {/* Recent Queue Activity */}
            <Card>
                <CardHeader>
                    <CardTitle>Recent Queue Activity</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {[
                            { token: "T-048", patient: "Ahmed Khan", status: "waiting", time: "2 min ago" },
                            { token: "T-047", patient: "Sara Ali", status: "consulting", time: "8 min ago" },
                            { token: "T-046", patient: "Rizwan Shah", status: "completed", time: "15 min ago" },
                            { token: "T-045", patient: "Fatima Noor", status: "completed", time: "22 min ago" },
                            { token: "T-044", patient: "Bilal Ahmed", status: "completed", time: "30 min ago" },
                        ].map((item) => (
                            <div key={item.token} className="flex items-center justify-between rounded-lg border p-4">
                                <div className="flex items-center gap-4">
                                    <span className="font-mono text-sm font-bold">{item.token}</span>
                                    <span className="font-medium">{item.patient}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-sm text-muted-foreground">{item.time}</span>
                                    <Badge
                                        variant={
                                            item.status === "waiting" ? "default" :
                                                item.status === "consulting" ? "secondary" : "outline"
                                        }
                                    >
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

function StatsCard({ title, value, description, icon }: {
    title: string; value: string; description: string; icon: React.ReactNode
}) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground">{description}</p>
            </CardContent>
        </Card>
    )
}
