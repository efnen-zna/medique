import { NextResponse } from "next/server";
import { db } from "@/db";
import { patients } from "@/db/schema";

export async function GET() {
    const data = await db.select().from(patients);
    return NextResponse.json(data);
}
