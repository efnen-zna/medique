import { NextResponse } from "next/server"

// Dummy queue data
const dummyQueue = [
    { id: 1, patientId: 1, doctorId: 1, tokenNumber: 1, status: "consulting", priority: "normal", createdAt: new Date() },
    { id: 2, patientId: 2, doctorId: 1, tokenNumber: 2, status: "waiting", priority: "urgent", createdAt: new Date() },
    { id: 3, patientId: 3, doctorId: 2, tokenNumber: 3, status: "waiting", priority: "normal", createdAt: new Date() },
]

// GET /api/queue
export async function GET() {
    // TODO: Replace with real DB query
    return NextResponse.json({
        success: true,
        data: dummyQueue,
    })
}

// POST /api/queue
export async function POST() {
    // TODO: Implement real queue creation
    return NextResponse.json({
        success: true,
        message: "Patient added to queue",
    })
}
