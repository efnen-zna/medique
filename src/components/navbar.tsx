"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"
import { Settings, Stethoscope } from "lucide-react"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"

export function Navbar() {
    const pathname = usePathname()
    const isDashboard = pathname.startsWith("/dashboard")
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20)
        }
        window.addEventListener("scroll", handleScroll)
        return () => window.removeEventListener("scroll", handleScroll)
    }, [])

    return (
        <nav
            className={cn(
                "fixed top-0 z-50 w-full transition-all duration-300",
                isDashboard
                    ? "border-b bg-background"
                    : scrolled
                        ? "border-b bg-background/80 backdrop-blur-md"
                        : "bg-transparent"
            )}
        >
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <div className="flex items-center gap-2">
                    <div className="flex bg-primary/10 p-1.5 rounded-lg text-primary">
                        <Stethoscope className="h-6 w-6" />
                    </div>
                    <Link href="/" className="flex flex-col leading-none">
                        <span className="font-bold text-xl tracking-tight">Medique</span>
                        <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Queue System</span>
                    </Link>
                </div>

                {isDashboard ? (
                    <div className="flex items-center gap-4">
                        <ModeToggle />
                        <Button variant="ghost" size="icon" asChild>
                            <Link href="/settings">
                                <Settings className="h-5 w-5" />
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <div className="flex items-center gap-6">
                        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
                            <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
                            <Link href="#how-it-works" className="hover:text-primary transition-colors">How it works</Link>
                            <Link href="#preview" className="hover:text-primary transition-colors">Preview</Link>
                        </div>
                        <div className="flex items-center gap-2">
                            <ModeToggle />
                            <div className="hidden sm:flex gap-2">
                                <Button variant="ghost" asChild className="hidden sm:inline-flex">
                                    <Link href="/login">Log in</Link>
                                </Button>
                                <Button className="rounded-full px-6" asChild>
                                    <Link href="/register">Get Started</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    )
}
