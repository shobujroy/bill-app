import { NextResponse } from 'next/server';
import { Mistral } from '@mistralai/mistralai';
import { readFile } from 'fs/promises';
import path from 'path';

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

function extractJSON(text) {
    try {
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("No JSON found");
        return JSON.parse(match[0]);
    } catch (e) { return JSON.parse(text); }
}

export async function POST(req) {
  try {
    const { filePath, type } = await req.json();
    const fullPath = path.join(process.cwd(), 'public', filePath);
    const buffer = await readFile(fullPath);
    const base64File = buffer.toString('base64');

    let extractedText = "";

    // 1. OCR OR VISION STEP
    if (type === "application/pdf" || filePath.toLowerCase().endsWith('.pdf')) {
      const ocrResponse = await client.ocr.process({
        model: "mistral-ocr-latest",
        document: { type: "document_url", documentUrl: `data:application/pdf;base64,${base64File}` }
      });
      extractedText = ocrResponse.pages.map(page => page.markdown).join("\n\n");
    } else {
      const visionResponse = await client.chat.complete({
        model: "pixtral-12b-2409",
        messages: [{
          role: "user",
          content: [
            { type: "text", text: "Extract receipt data into a FLAT JSON: supplier, date, reference_no, customer, net_amount, tax_amount, total_amount." },
            { type: "image_url", imageUrl: `data:${type};base64,${base64File}` }
          ]
        }],
        response_format: { type: "json_object" }
      });
      extractedText = visionResponse.choices[0].message.content;
    }

    // 2. CONVERT TO JSON WITH STRICT NAME RULES
    // We update the prompt here to fix your specific "Kathir and Sons" issue
    const jsonResponse = await client.chat.complete({
        model: "mistral-large-latest",
        messages: [{
            role: "user",
            content: `TASK: Convert this text into FLAT JSON.
            
            STRICT RULES FOR NAMES (supplier and customer):
            - Extract ONLY the legal name (e.g., "Kathir and Sons Limited").
            - REMOVE all addresses, street names, cities, and zip codes.
            - REMOVE all Registration numbers, VAT numbers, and Agent numbers.
            - Limit name fields to a maximum of 6 words.
            - If you see a long block of address text, ignore it.

            Keys: supplier, date, reference_no, customer, net_amount, tax_amount, total_amount.
            
            TEXT:
            ${extractedText}`
        }],
        response_format: { type: "json_object" }
    });

    const finalData = extractJSON(jsonResponse.choices[0].message.content);
    const raw = finalData.receipt_data || finalData.invoice || finalData;

    const getSafeStr = (val, def = "N/A") => {
        if (!val) return def;
        let str = typeof val === 'object' ? (val.name || val.supplier_name || def) : String(val);
        // Secondary safety: If AI still sends a long string, cut it at the first comma
        return str.split(',')[0].trim().substring(0, 50); 
    };

    const cleanNum = (val) => {
        if (!val || val === "N/A") return 0;
        return parseFloat(String(val).replace(/[^0-9.]/g, '')) || 0;
    };

    const flattened = {
      supplier: getSafeStr(raw.supplier, "Unknown Business"),
      customer: getSafeStr(raw.customer, "N/A"),
      date: raw.date || "N/A",
      reference_no: raw.reference_no || "N/A",
      net_amount: cleanNum(raw.net_amount || raw.sub_total),
      tax_amount: cleanNum(raw.tax_amount),
      total_amount: cleanNum(raw.total_amount)
    };

    return NextResponse.json({ success: true, data: flattened });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}