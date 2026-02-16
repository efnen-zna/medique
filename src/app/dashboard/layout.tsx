"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    LayoutDashboard,
    Users,
    ClipboardList,
    UserCog,
    LogOut,
    PanelLeftClose,
    PanelLeftOpen,
} from "lucide-react"

const sidebarItems = [
    { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { title: "Queue", href: "/dashboard/queue", icon: ClipboardList },
    { title: "Patients", href: "/dashboard/patients", icon: Users },
    { title: "Staff", href: "/dashboard/staff", icon: UserCog },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const [collapsed, setCollapsed] = useState(false)

    return (
        <div className="flex min-h-[calc(100vh-4rem)]">
            {/* Sidebar */}
            <aside
                className={cn(
                    "hidden md:flex flex-col border-r bg-card transition-all duration-300 ease-in-out",
                    collapsed ? "w-16" : "w-64"
                )}
            >
                {/* Toggle Button */}
                <div className={cn("flex items-center p-2", collapsed ? "justify-center" : "justify-end")}>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setCollapsed(!collapsed)}
                        className="h-8 w-8"
                    >
                        {collapsed ? (
                            <PanelLeftOpen className="h-4 w-4" />
                        ) : (
                            <PanelLeftClose className="h-4 w-4" />
                        )}
                    </Button>
                </div>

                {/* Nav Items */}
                <div className="flex flex-col gap-2 px-2 pt-2">
                    {!collapsed && (
                        <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                            Navigation
                        </p>
                    )}
                    {sidebarItems.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Button
                                key={item.href}
                                variant={isActive ? "secondary" : "ghost"}
                                className={cn(
                                    collapsed ? "justify-center px-0" : "justify-start gap-3",
                                    isActive && "font-semibold"
                                )}
                                asChild
                                title={collapsed ? item.title : undefined}
                            >
                                <Link href={item.href}>
                                    <item.icon className="h-4 w-4 shrink-0" />
                                    {!collapsed && <span>{item.title}</span>}
                                </Link>
                            </Button>
                        )
                    })}
                </div>

                {/* Sign Out */}
                <div className="mt-auto p-2 border-t">
                    <Button
                        variant="ghost"
                        className={cn(
                            "w-full text-muted-foreground",
                            collapsed ? "justify-center px-0" : "justify-start gap-3"
                        )}
                        asChild
                        title={collapsed ? "Sign Out" : undefined}
                    >
                        <Link href="/">
                            <LogOut className="h-4 w-4 shrink-0" />
                            {!collapsed && <span>Sign Out</span>}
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
