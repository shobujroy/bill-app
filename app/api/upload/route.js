import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Mistral } from '@mistralai/mistralai';
import { writeFile } from 'fs/promises';
import path from 'path';

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    // 1. Save Image to public/uploads
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `${Date.now()}-${file.name}`;
    const filePath = path.join(process.cwd(), 'public/uploads', filename);
    await writeFile(filePath, buffer);
    const imagePath = `/uploads/${filename}`;

    // 2. Mistral AI Scan
    const base64Image = `data:${file.type};base64,${buffer.toString('base64')}`;
    const response = await client.chat.complete({
      model: "pixtral-12b-2409",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Extract receipt data into FLAT JSON: supplier, date, reference_no, customer, net_amount, tax_amount, total_amount. Return ONLY JSON." },
            { type: "image_url", imageUrl: base64Image }
          ],
        },
      ],
      responseFormat: { type: "json_object" }
    });

    const data = JSON.parse(response.choices[0].message.content);

    // 3. Save to MySQL
    await db.query(
      `INSERT INTO invoices (supplier, bill_date, reference_no, customer, net_amount, tax_amount, total_amount, image_path) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.supplier, data.date, data.reference_no, data.customer, data.net_amount, data.tax_amount, data.total_amount, imagePath]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message });
  }
}