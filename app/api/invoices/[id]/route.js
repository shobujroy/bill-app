import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(req, { params }) {
    try {
        // Unwrap params for Next.js 15
        const resolvedParams = await params; 
        const id = resolvedParams.id;

        const [rows] = await db.query('SELECT * FROM invoices WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return NextResponse.json({ error: "Not Found" }, { status: 404 });
        }

        return NextResponse.json(rows[0]);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}


export async function DELETE(req, { params }) {
    try {
        const { id } = await params;
        await db.query('DELETE FROM invoices WHERE id = ?', [id]);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message });
    }
}