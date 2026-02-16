import { NextRequest, NextResponse } from "next/server"

// Middleware for route protection
// TODO: Replace with real auth token/session validation

const protectedRoutes = ["/dashboard"]
const authRoutes = ["/login", "/register"]

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl

    // TODO: Check real auth token/session
    const isAuthenticated = true // Dummy: always authenticated for now

    // Redirect unauthenticated users away from protected routes
    if (protectedRoutes.some((route) => pathname.startsWith(route))) {
        if (!isAuthenticated) {
            return NextResponse.redirect(new URL("/login", request.url))
        }
    }

    // Redirect authenticated users away from auth routes
    if (authRoutes.some((route) => pathname.startsWith(route))) {
        if (isAuthenticated) {
            return NextResponse.redirect(new URL("/dashboard", request.url))
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/dashboard/:path*", "/login", "/register"],
}
