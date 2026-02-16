"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { QueueItem } from "@/hooks/use-dashboard"
import { ArrowRight, MoreHorizontal, User } from "lucide-react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/ui/data-table"

interface LiveQueueProps {
    queue: QueueItem[]
}

const columns: ColumnDef<QueueItem>[] = [
    {
        accessorKey: "token",
        header: "Token",
        cell: ({ row }) => <div className="font-medium">{row.getValue("token")}</div>,
    },
    {
        accessorKey: "patient",
        header: "Patient",
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                <div className="hidden h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary md:flex">
                    <User className="h-4 w-4" />
                </div>
                <div className="font-medium">{row.getValue("patient")}</div>
            </div>
        ),
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.getValue("status") as string
            return (
                <Badge
                    variant={
                        status === "waiting"
                            ? "secondary"
                            : status === "consulting"
                                ? "default"
                                : "outline"
                    }
                    className="capitalize"
                >
                    {status}
                </Badge>
            )
        },
    },
    {
        accessorKey: "waitTime",
        header: "Wait Time",
    },
    {
        id: "actions",
        cell: ({ row }) => {
            const item = row.original

            return (
                <div className="text-right">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(item.token)}>
                                Copy token
                            </DropdownMenuItem>
                            <DropdownMenuItem>View details</DropdownMenuItem>
                            <DropdownMenuItem>Prioritize</DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                                Cancel appointment
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )
        },
    },
]

export function LiveQueue({ queue }: LiveQueueProps) {
    return (
        <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="space-y-1">
                    <CardTitle>Live Queue</CardTitle>
                    <CardDescription>Real-time patient status updates</CardDescription>
                </div>
                <Button variant="outline" size="sm" className="hidden h-8 lg:flex">
                    View All
                    <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </CardHeader>
            <CardContent>
                <DataTable columns={columns} data={queue} />
            </CardContent>
        </Card>
    )
}
