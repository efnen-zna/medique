"use client"

import { useState, useEffect } from "react"
import { AuthUser, getCurrentUser, isAuthenticated } from "@/lib/auth"

export function useAuth() {
    const [user, setUser] = useState<AuthUser | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        // TODO: Replace with real auth check
        if (isAuthenticated()) {
            setUser(getCurrentUser())
        }
        setLoading(false)
    }, [])

    return {
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
        isDoctor: user?.role === "doctor",
        isPatient: user?.role === "patient",
    }
}
