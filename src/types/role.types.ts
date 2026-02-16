export type Role = "admin" | "doctor" | "patient"

export const ROLES = {
    ADMIN: "admin" as Role,
    DOCTOR: "doctor" as Role,
    PATIENT: "patient" as Role,
} as const

export type RolePermissions = {
    canManageUsers: boolean
    canManageDoctors: boolean
    canManageQueue: boolean
    canViewOwnQueue: boolean
}

export const ROLE_PERMISSIONS: Record<Role, RolePermissions> = {
    admin: {
        canManageUsers: true,
        canManageDoctors: true,
        canManageQueue: true,
        canViewOwnQueue: true,
    },
    doctor: {
        canManageUsers: false,
        canManageDoctors: false,
        canManageQueue: true,
        canViewOwnQueue: true,
    },
    patient: {
        canManageUsers: false,
        canManageDoctors: false,
        canManageQueue: false,
        canViewOwnQueue: true,
    },
}
