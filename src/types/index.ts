export interface Patient {
    id: number;
    name: string;
    phone: string;
    createdAt: Date | null;
}

export interface QueueItem {
    id: number;
    patientId: number;
    tokenNumber: number;
    status: "waiting" | "consulting" | "completed" | "cancelled";
    createdAt: Date | null;
    patient?: Patient;
}
