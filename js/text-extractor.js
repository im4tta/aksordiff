/* ════════════════════════════════════════════════════════════════════
   text-extractor.js — Client-Side Document Text Extraction Engine
   Supports: PDF (text layer), DOCX (Word), TXT, HTML, Markdown
   100% Client-side, lightweight, fast. No OCR dependencies.
   ════════════════════════════════════════════════════════════════════ */

pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const TextExtractor = {

  /* ── Main entry: extract text from any file ── */
  async extractText(file) {
    const ext = file.name.split('.').pop().toLowerCase();

    // Text formats
    if (['txt', 'html', 'md', 'css', 'js', 'json'].includes(ext)) {
      return await file.text();
    }

    const buf = await file.arrayBuffer();

    // Word documents (.docx)
    if (ext === 'docx') {
      try {
        if (typeof mammoth === 'undefined') {
          throw new Error('Mammoth.js library is not loaded. Check your internet connection.');
        }
        // mammoth.extractRawText takes an object { arrayBuffer: arrayBuffer }
        const r = await mammoth.extractRawText({ arrayBuffer: buf });
        if (!r || typeof r.value !== 'string') {
          throw new Error('No readable text returned from Mammoth.js');
        }
        return r.value;
      } catch (err) {
        console.error("Mammoth DOCX extract error:", err);
        throw new Error(`Failed to parse DOCX file: ${err.message}`);
      }
    }

    // PDF documents (.pdf) - Text Layer Only
    if (ext === 'pdf') {
      try {
        if (typeof pdfjsLib === 'undefined') {
          throw new Error('PDF.js library is not loaded. Check your internet connection.');
        }
        return await this.extractFromPDF(buf);
      } catch (err) {
        console.error("PDF.js extract error:", err);
        throw new Error(`Failed to parse PDF file: ${err.message}`);
      }
    }

    throw new Error(`Unsupported file extension: .${ext}`);
  },

  /* ── Extract text from PDF using PDF.js ── */
  async extractFromPDF(buf) {
    const pdf = await pdfjsLib.getDocument({
      data: new Uint8Array(buf),
      disableFontFace: false,
      useSystemFonts: true,
    }).promise;

    const numPages = pdf.numPages;
    const pageTexts = [];

    for (let p = 1; p <= numPages; p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();

      // Group text items by Y position (line reconstruction)
      const byY = {};
      tc.items.forEach(item => {
        if (!item.str || !item.str.trim()) return;
        const y = Math.round(item.transform[5] / 5) * 5; // round to 5px
        if (!byY[y]) byY[y] = [];
        byY[y].push({
          str: item.str,
          x: item.transform[4],
          w: item.width || 0,
        });
      });

      // Sort lines by Y (top to bottom = high Y to low Y in PDF coords)
      const lines = Object.keys(byY)
        .map(Number)
        .sort((a, b) => b - a)
        .map(y => {
          // Sort items in each line by X position
          const items = byY[y].sort((a, b) => a.x - b.x);
          // Reconstruct line with spacing
          let line = '';
          let prevX = -1;
          for (const item of items) {
            if (prevX >= 0 && item.x - prevX > 5) {
              line += ' '; // add space for gap
            }
            line += item.str;
            prevX = item.x + (item.w || 0);
          }
          return line.trim();
        })
        .filter(l => l.length > 0);

      const pageText = lines.join('\n');
      pageTexts.push(pageText);
    }

    return pageTexts.join('\n\n');
  },
};