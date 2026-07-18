import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function PATCH(req, { params }) {
    const { id } = await params;
    const { password } = await req.json();
    const hash = bcrypt.hashSync(password, 10);
    await db.query("UPDATE users SET password = ? WHERE id = ?", [hash, id]);
    return NextResponse.json({ success: true });
}