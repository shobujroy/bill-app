import { NextResponse } from 'next/server';
import { Mistral } from '@mistralai/mistralai';

const client = new Mistral({ apiKey: process.env.MISTRAL_API_KEY });

export async function POST(req) {
  try {
    const { image } = await req.json();

    // Mistral accepts the base64 image directly
    const response = await client.chat.complete({
      model: "pixtral-12b-2409",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Extract receipt data into JSON: supplier, date, reference_no, customer, net_amount, tax_amount, total_amount. Return ONLY JSON." },
            { type: "image_url", imageUrl: image }
          ],
        },
      ],
      responseFormat: { type: "json_object" }
    });

    const extractedData = JSON.parse(response.choices[0].message.content);

    return NextResponse.json({ success: true, extractedData });

  } catch (error) {
    console.error("Mistral Error:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Mistral failed to process the image. " + error.message 
    });
  }
}