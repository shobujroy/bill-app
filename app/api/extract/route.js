import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';
import AdmZip from 'adm-zip';
import { PDFDocument } from 'pdf-lib';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const mode = formData.get('mode'); // "mixed" or "split-pdf"
    
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const uploadDir = path.join(process.cwd(), 'public/uploads');

    let fileList = [];

    // CASE 1: MULTI-PAGE PDF SPLITTING
    if (mode === "split-pdf" && file.type === "application/pdf") {
      const pdfDoc = await PDFDocument.load(buffer);
      for (let i = 0; i < pdfDoc.getPageCount(); i++) {
        const newPdf = await PDFDocument.create();
        const [page] = await newPdf.copyPages(pdfDoc, [i]);
        newPdf.addPage(page);
        const fName = `${Date.now()}-pg${i + 1}.pdf`;
        await writeFile(path.join(uploadDir, fName), Buffer.from(await newPdf.save()));
        fileList.push({ path: `/uploads/${fName}`, type: 'application/pdf' });
      }
    } 
    // CASE 2: ZIP EXTRACTION
    else if (file.name.endsWith('.zip')) {
      const zip = new AdmZip(buffer);
      for (const entry of zip.getEntries()) {
        if (!entry.isDirectory && (entry.name.match(/\.(pdf|jpg|jpeg|png)$/i))) {
          const fName = `${Date.now()}-${entry.name.replace(/\s/g, '_')}`;
          await writeFile(path.join(uploadDir, fName), entry.getData());
          fileList.push({ path: `/uploads/${fName}`, type: fName.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg' });
        }
      }
    }
    // CASE 3: SINGLE FILE (Return as list for consistency)
    else {
      const fName = `${Date.now()}-${file.name.replace(/\s/g, '_')}`;
      await writeFile(path.join(uploadDir, fName), buffer);
      fileList.push({ path: `/uploads/${fName}`, type: file.type });
    }

    return NextResponse.json({ success: true, files: fileList });
  } catch (error) { return NextResponse.json({ success: false, error: error.message }); }
}