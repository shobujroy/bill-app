import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function GET() {
    const [rows] = await db.query("SELECT id, name, email, role FROM users");
    return NextResponse.json(rows);
}

export async function POST(req) {
    const { name, email, password } = await req.json();
    const hash = bcrypt.hashSync(password, 10);
    await db.query("INSERT INTO users (name, email, password) VALUES (?, ?, ?)", [name, email, hash]);
    return NextResponse.json({ success: true });
}