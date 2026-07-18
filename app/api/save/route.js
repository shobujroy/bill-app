import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req) {
  try {
    const data = await req.json();

    await db.query(
      `INSERT INTO invoices (supplier, bill_date, reference_no, customer, net_amount, tax_amount, total_amount, image_path) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.supplier, data.date, data.reference_no, data.customer, data.net_amount, data.tax_amount, data.total_amount, data.image_path]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message });
  }
}