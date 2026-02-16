"use client"

import { useState, useEffect, useCallback } from "react"

// Dummy queue data for development
const DUMMY_QUEUE = [
    { id: 1, patientId: 1, patientName: "Ahmed Khan", doctorId: 1, tokenNumber: 1, status: "consulting", priority: "normal", createdAt: new Date() },
    { id: 2, patientId: 2, patientName: "Sara Ali", doctorId: 1, tokenNumber: 2, status: "waiting", priority: "urgent", createdAt: new Date() },
    { id: 3, patientId: 3, patientName: "Rizwan Shah", doctorId: 2, tokenNumber: 3, status: "waiting", priority: "normal", createdAt: new Date() },
    { id: 4, patientId: 4, patientName: "Fatima Noor", doctorId: 1, tokenNumber: 4, status: "completed", priority: "normal", createdAt: new Date() },
    { id: 5, patientId: 5, patientName: "Bilal Ahmed", doctorId: 2, tokenNumber: 5, status: "waiting", priority: "emergency", createdAt: new Date() },
]

export function useQueue() {
    const [queue, setQueue] = useState(DUMMY_QUEUE)
    const [loading, setLoading] = useState(false)

    const refreshQueue = useCallback(async () => {
        setLoading(true)
        // TODO: Replace with real API call
        // const res = await fetch("/api/queue")
        // const data = await res.json()
        // setQueue(data)
        setQueue(DUMMY_QUEUE)
        setLoading(false)
    }, [])

    useEffect(() => {
        refreshQueue()
    }, [refreshQueue])

    const waitingCount = queue.filter((q) => q.status === "waiting").length
    const consultingCount = queue.filter((q) => q.status === "consulting").length
    const completedCount = queue.filter((q) => q.status === "completed").length

    return {
        queue,
        loading,
        refreshQueue,
        waitingCount,
        consultingCount,
        completedCount,
        totalToday: queue.length,
    }
}
