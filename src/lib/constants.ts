export const APP_NAME = "MediQueue"

export const QUEUE_STATUS = {
    WAITING: "waiting",
    CONSULTING: "consulting",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
} as const

export const PRIORITY_LEVELS = {
    NORMAL: "normal",
    URGENT: "urgent",
    EMERGENCY: "emergency",
} as const

export const DEPARTMENTS = [
    "General Medicine",
    "Cardiology",
    "Orthopedics",
    "Pediatrics",
    "Dermatology",
    "ENT",
    "Neurology",
    "Gynecology",
] as const

export const GENDER_OPTIONS = ["Male", "Female", "Other"] as const
