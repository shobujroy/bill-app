import { NextResponse } from 'next/server';
import { extractText } from 'unpdf';
import { parseBankStatement } from '@/lib/bankParser';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const buffer = await file.arrayBuffer();
    
    // Extract raw text
    const { text } = await extractText(new Uint8Array(buffer));
    
    // Join all pages into one giant string for the pattern matcher
    const fullText = Array.isArray(text) ? text.join(' ') : text;

    const data = parseBankStatement(fullText);

    if (data.length === 0) {
        // Log for developer to see the actual structure in terminal
        console.log("--- DEBUG RAW TEXT ---");
        console.log(fullText);
        console.log("----------------------");
        throw new Error("Could not find any transactions in the PDF.");
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message });
  }
}