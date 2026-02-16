import { NextResponse } from "next/server"

// Dummy doctors data
const dummyDoctors = [
    { id: 1, userId: 1, name: "Dr. Sarah Khan", specialization: "General Medicine", department: "General Medicine", isAvailable: "true" },
    { id: 2, userId: 2, name: "Dr. Ahmed Ali", specialization: "Cardiology", department: "Cardiology", isAvailable: "true" },
    { id: 3, userId: 3, name: "Dr. Fatima Noor", specialization: "Pediatrics", department: "Pediatrics", isAvailable: "false" },
]

// GET /api/doctor
export async function GET() {
    // TODO: Replace with real DB query
    return NextResponse.json({
        success: true,
        data: dummyDoctors,
    })
}
