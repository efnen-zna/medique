import { NextResponse } from "next/server"

// POST /api/auth/login
export async function POST() {
    // TODO: Implement real login with bcrypt + JWT/session
    return NextResponse.json({
        success: true,
        data: {
            id: 1,
            name: "Admin User",
            email: "admin@mediqueue.com",
            role: "admin",
        },
        message: "Login successful",
    })
}
