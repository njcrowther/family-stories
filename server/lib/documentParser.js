/**
 * Unified document parser: supports .pdf, .txt, .docx
 * Accepts a Buffer (from multer memStorage) and filename.
 */

let pdfParse;
try {
  pdfParse = require('pdf-parse');
} catch {
  console.warn('[documentParser] pdf-parse not available');
}

let mammoth;
try {
  mammoth = require('mammoth');
} catch {
  console.warn('[documentParser] mammoth not available');
}

const path = require('path');

async function parseDocument(buffer, filename) {
  const ext = path.extname(filename).toLowerCase();

  if (ext === '.txt') {
    return buffer.toString('utf-8');
  }

  if (ext === '.pdf') {
    if (!pdfParse) throw new Error('pdf-parse is not installed');
    const data = await pdfParse(buffer);
    return data.text;
  }

  if (ext === '.docx') {
    if (!mammoth) throw new Error('mammoth is not installed');
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  throw new Error(`Unsupported file type: ${ext}`);
}

function isSupportedType(filename) {
  const ext = path.extname(filename).toLowerCase();
  return ['.pdf', '.txt', '.docx'].includes(ext);
}

module.exports = { parseDocument, isSupportedType };
