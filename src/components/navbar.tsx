"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"
import { Settings } from "lucide-react"

export function Navbar() {
    const pathname = usePathname()
    const isDashboard = pathname.startsWith("/dashboard")

    return (
        <nav className="border-b">
            <div className="container mx-auto flex h-16 items-center px-4">
                <Link href="/" className="mr-8 flex items-center space-x-2 font-bold text-xl">
                    🏥 MediQueue
                </Link>
                <div className="flex flex-1 items-center justify-end space-x-4">
                    <div className="hidden md:flex items-center space-x-4">
                        <Button variant="ghost" asChild>
                            <Link href="/dashboard">Dashboard</Link>
                        </Button>
                    </div>
                    <ModeToggle />
                    {isDashboard ? (
                        <Button variant="outline" size="icon">
                            <Settings className="h-4 w-4" />
                        </Button>
                    ) : (
                        <Button asChild>
                            <Link href="/login">Login</Link>
                        </Button>
                    )}
                </div>
            </div>
        </nav>
    )
}
