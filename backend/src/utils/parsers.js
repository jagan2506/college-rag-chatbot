import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

/**
 * Extracts clean text and page/section structure from uploaded files
 * Supports: .pdf, .docx, .doc, .txt, .md
 */
export async function parseDocument(filePath, originalFilename) {
  const ext = path.extname(originalFilename).toLowerCase();
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found at path: ${filePath}`);
  }

  let text = '';
  let totalPages = 1;
  let metadata = {};

  try {
    if (ext === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      text = pdfData.text || '';
      totalPages = pdfData.numpages || 1;
      metadata = {
        numpages: pdfData.numpages,
        info: pdfData.info
      };
    } else if (ext === '.docx' || ext === '.doc') {
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value || '';
      totalPages = Math.max(1, Math.ceil(text.split(/\n\s*\n/).length / 4));
      metadata = {
        warnings: result.messages
      };
    } else if (ext === '.txt' || ext === '.md') {
      text = fs.readFileSync(filePath, 'utf-8');
      totalPages = Math.max(1, Math.ceil(text.split(/\n\s*\n/).length / 4));
    } else {
      throw new Error(`Unsupported document extension: ${ext}`);
    }

    // Clean and normalize text
    const cleanText = text
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\t/g, ' ')
      .replace(/[ \u00A0]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    if (!cleanText || cleanText.length < 10) {
      throw new Error('Document appears to be empty or contains no extractable text.');
    }

    return {
      text: cleanText,
      totalPages,
      metadata
    };
  } catch (err) {
    console.error(`[Parser Error] Failed to parse ${originalFilename}:`, err.message);
    throw err;
  }
}
