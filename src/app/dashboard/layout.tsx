"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Users, ClipboardList, UserCog, LogOut } from "lucide-react"

const sidebarItems = [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { title: "Queue", href: "/dashboard/queue", icon: ClipboardList },
    { title: "Patients", href: "/dashboard/patients", icon: Users },
    { title: "Staff", href: "/dashboard/staff", icon: UserCog },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()

    return (
        <div className="flex min-h-[calc(100vh-4rem)]">
            {/* Sidebar */}
            <aside className="hidden md:flex w-64 flex-col border-r bg-card">
                <div className="flex flex-col gap-2 p-4 pt-6">
                    <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                        Navigation
                    </p>
                    {sidebarItems.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Button
                                key={item.href}
                                variant={isActive ? "secondary" : "ghost"}
                                className={cn("justify-start gap-3", isActive && "font-semibold")}
                                asChild
                            >
                                <Link href={item.href}>
                                    <item.icon className="h-4 w-4" />
                                    {item.title}
                                </Link>
                            </Button>
                        )
                    })}
                </div>
                <div className="mt-auto p-4 border-t">
                    <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground" asChild>
                        <Link href="/">
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </Link>
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-6 lg:p-8">
                {children}
            </main>
        </div>
    )
}
