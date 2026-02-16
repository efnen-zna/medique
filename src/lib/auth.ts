// Placeholder auth utilities
// Will be replaced with real auth (e.g., NextAuth, JWT) later

import { Role } from "@/types/role.types"

export type AuthUser = {
    id: number
    name: string
    email: string
    role: Role
}

// Dummy current user for development
export function getCurrentUser(): AuthUser {
    return {
        id: 1,
        name: "Admin User",
        email: "admin@mediqueue.com",
        role: "admin",
    }
}

export function isAuthenticated(): boolean {
    // TODO: implement real auth check
    return true
}

export function hasRole(user: AuthUser, requiredRole: Role): boolean {
    return user.role === requiredRole
}

export function hasAnyRole(user: AuthUser, roles: Role[]): boolean {
    return roles.includes(user.role)
}
