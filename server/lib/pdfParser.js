const fs = require('fs');
const path = require('path');

let pdfParse;
try {
  pdfParse = require('pdf-parse');
} catch (e) {
  console.warn('pdf-parse not available, using text file fallback');
}

async function parsePDF(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.txt') {
    return fs.readFileSync(filePath, 'utf-8');
  }

  if (!pdfParse) {
    throw new Error('pdf-parse is not installed');
  }

  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return data.text;
}

async function parseAllMemories(memoriesDir) {
  if (!fs.existsSync(memoriesDir)) {
    fs.mkdirSync(memoriesDir, { recursive: true });
    return [];
  }

  const files = fs.readdirSync(memoriesDir).filter(f => {
    const ext = path.extname(f).toLowerCase();
    return ext === '.pdf' || ext === '.txt';
  });

  if (files.length === 0) return [];

  const results = await Promise.allSettled(
    files.map(async (filename) => {
      const filePath = path.join(memoriesDir, filename);
      const text = await parsePDF(filePath);
      return { filename, text };
    })
  );

  return results
    .filter(r => r.status === 'fulfilled')
    .map(r => r.value);
}

module.exports = { parsePDF, parseAllMemories };
