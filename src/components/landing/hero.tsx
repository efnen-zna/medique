"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Clock, Activity } from "lucide-react"
import { motion } from "framer-motion"

export function Hero() {
    return (
        <section className="relative overflow-hidden pt-32 pb-16 md:pt-48 md:pb-32">
            <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
                <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#2563eb] to-[#10b981] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" />
            </div>

            <div className="container px-4 md:px-6">
                <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex flex-col justify-center space-y-8"
                    >
                        <div className="space-y-4">
                            <Badge variant="outline" className="w-fit rounded-full py-1 border-primary/20 bg-primary/5 text-primary">
                                <span className="mr-2 flex h-2 w-2 rounded-full bg-primary animate-pulse" />
                                Smart Hospital Queue System
                            </Badge>
                            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-7xl/none bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-200">
                                Smart Queue Management for Modern Hospitals
                            </h1>
                            <p className="max-w-[600px] text-zinc-500 md:text-xl dark:text-zinc-400 leading-relaxed">
                                Real-time patient tracking, role-based dashboards, and intelligent scheduling — all in one platform.
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Button size="lg" className="h-12 px-8 text-base rounded-full shadow-lg shadow-primary/20 transition-transform hover:scale-105" asChild>
                                <Link href="/register">
                                    Get Started <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                            <Button size="lg" variant="outline" className="h-12 px-8 text-base rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800" asChild>
                                <Link href="/demo">
                                    Watch Demo
                                </Link>
                            </Button>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                <span>Free Setup</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                <span>HIPAA Compliant</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                <span>24/7 Support</span>
                            </div>
                        </div>
                    </motion.div>

                    <div className="relative mx-auto w-full max-w-[500px] lg:max-w-none">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="relative z-10"
                        >
                            {/* Main Dashboard Card */}
                            <div className="relative rounded-xl border bg-background/50 backdrop-blur-xl shadow-2xl p-6">
                                <div className="flex items-center justify-between border-b pb-4 mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="h-3 w-3 rounded-full bg-red-500" />
                                        <div className="h-3 w-3 rounded-full bg-yellow-500" />
                                        <div className="h-3 w-3 rounded-full bg-green-500" />
                                    </div>
                                    <div className="h-2 w-20 rounded-full bg-muted" />
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-1">
                                            <div className="h-4 w-24 rounded bg-muted" />
                                            <div className="h-8 w-32 rounded bg-primary/10" />
                                        </div>
                                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                            <Activity className="h-5 w-5" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">Waiting Time</span>
                                            <span className="font-bold">12 mins</span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                            <div className="h-full w-[45%] bg-primary rounded-full" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 pt-2">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="h-16 rounded-lg bg-muted/50 border flex flex-col items-center justify-center gap-1">
                                                <div className="h-2 w-8 rounded bg-muted-foreground/20" />
                                                <div className="h-4 w-4 rounded-full bg-primary/20" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Floating Elements */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -right-4 -top-8 z-20 rounded-lg border bg-background p-4 shadow-xl hidden md:block"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-600">
                                        <Clock className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-muted-foreground">Avg Wait</p>
                                        <p className="text-lg font-bold">14 min</p>
                                    </div>
                                </div>
                            </motion.div>

                            <motion.div
                                animate={{ y: [0, 10, 0] }}
                                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                className="absolute -bottom-8 -left-8 z-20 rounded-lg border bg-background p-4 shadow-xl hidden md:block"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                                        <CheckCircle2 className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-muted-foreground">Completed</p>
                                        <p className="text-lg font-bold">128</p>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    )
}
