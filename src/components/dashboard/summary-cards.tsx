"use client"

import { Card, CardContent } from "@/components/ui/card"
import { StatCardData } from "@/hooks/use-dashboard"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface SummaryCardsProps {
    stats: StatCardData[]
}

export function SummaryCards({ stats }: SummaryCardsProps) {
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    }

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: { y: 0, opacity: 1 }
    }

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
        >
            {stats.map((stat, index) => (
                <motion.div key={index} variants={item}>
                    <Card className="overflow-hidden border-l-4 border-l-primary/80 transition-shadow hover:shadow-lg dark:border-l-primary/60">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between space-y-0 pb-2">
                                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                                <div className="rounded-full bg-primary/10 p-2 text-primary">
                                    <stat.icon className="h-4 w-4" />
                                </div>
                            </div>
                            <div className="flex flex-col gap-1">
                                <div className="text-2xl font-bold">{stat.value}</div>
                                <div className="flex items-center text-xs text-muted-foreground">
                                    {stat.trend && (
                                        <span
                                            className={cn(
                                                "mr-1 flex items-center font-medium",
                                                stat.trend.positive ? "text-green-500" : "text-red-500"
                                            )}
                                        >
                                            {stat.trend.positive ? "+" : "-"}{stat.trend.value}%
                                        </span>
                                    )}
                                    <span>{stat.description}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            ))}
        </motion.div>
    )
}
