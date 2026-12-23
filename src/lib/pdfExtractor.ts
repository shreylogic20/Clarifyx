/**
 * Client-Side PDF Text Extraction Utility
 * Parses and extracts clean plain text from PDF files directly in the browser.
 * Strips out embedded image binary streams, font metadata, and binary artifacts
 * so only pure, readable text is passed to the Gemini AI API.
 */

/**
 * Loads PDF.js from reliable CDNs dynamically with worker support
 */
async function loadPdfJsLibrary(): Promise<any> {
  if (typeof window === 'undefined') return null;
  if ((window as any).pdfjsLib) return (window as any).pdfjsLib;

  return new Promise((resolve) => {
    const cdnUrls = [
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
      'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
      'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js',
    ];

    let currentIdx = 0;

    const tryNext = () => {
      if ((window as any).pdfjsLib) {
        return resolve((window as any).pdfjsLib);
      }
      if (currentIdx >= cdnUrls.length) {
        return resolve(null);
      }

      const script = document.createElement('script');
      script.src = cdnUrls[currentIdx];
      script.async = true;
      script.onload = () => {
        try {
          const lib = (window as any).pdfjsLib;
          if (lib) {
            lib.GlobalWorkerOptions.workerSrc =
              'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            return resolve(lib);
          }
        } catch {
          // Worker fallback
        }
        currentIdx++;
        tryNext();
      };
      script.onerror = () => {
        currentIdx++;
        tryNext();
      };
      document.head.appendChild(script);
    };

    tryNext();
  });
}

/**
 * Extracts plain text using PDF.js document and text content API.
 * Strips font metadata and structural tokens.
 */
async function extractWithPdfJs(arrayBuffer: ArrayBuffer, onProgress?: (page: number, total: number) => void): Promise<string | null> {
  try {
    const pdfjsLib = await loadPdfJsLibrary();
    if (!pdfjsLib || !pdfjsLib.getDocument) return null;

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useSystemFonts: true,
      disableFontFace: true,
      verbosity: 0,
    });

    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    const pagesText: string[] = [];

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      if (onProgress) onProgress(pageNum, numPages);
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent({
        normalizeWhitespace: true,
        disableCombineTextItems: false,
      });

      // Filter out empty items and glyph font metadata
      const items: string[] = [];
      let lastY: number | null = null;

      for (const item of textContent.items as any[]) {
        if (!item || !item.str) continue;
        const str = item.str.trim();
        if (!str) continue;

        // Add line breaks when vertical coordinate shifts significantly
        if (lastY !== null && item.transform && Math.abs(item.transform[5] - lastY) > 8) {
          items.push('\n');
        }
        items.push(item.str);
        if (item.transform) {
          lastY = item.transform[5];
        }
      }

      const pageStr = items.join(' ').replace(/\s*\n\s*/g, '\n').replace(/ {2,}/g, ' ').trim();
      if (pageStr.length > 0) {
        pagesText.push(`--- Page ${pageNum} ---\n${pageStr}`);
      }
    }

    if (pagesText.length > 0) {
      return pagesText.join('\n\n');
    }
  } catch (err) {
    console.warn('PDF.js text parsing encountered non-fatal issue, checking fallback parser:', err);
  }
  return null;
}

/**
 * Self-contained stream decoder fallback for environments or PDFs where PDF.js cannot execute.
 * Decodes compressed text streams while completely skipping image and font binary blobs.
 */
async function extractWithStreamParser(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const bytes = new Uint8Array(arrayBuffer);
    const textDecoder = new TextDecoder('latin1');
    const rawPdf = textDecoder.decode(bytes);

    const extractedSections: string[] = [];

    // 1. Identify and extract uncompressed and flate-compressed text streams
    // Regex isolates stream contents between 'stream' and 'endstream'
    const streamRegex = /<<([\s\S]*?)>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let match: RegExpExecArray | null;

    while ((match = streamRegex.exec(rawPdf)) !== null) {
      const dictionary = match[1] || '';
      const rawStream = match[2] || '';

      // Skip image streams, XObjects with Subtype Image, font binaries, and large DCT/JBIG streams
      if (
        dictionary.includes('/Subtype /Image') ||
        dictionary.includes('/Subtype/Image') ||
        dictionary.includes('/Type /XObject') && dictionary.includes('/Image') ||
        dictionary.includes('/DCTDecode') ||
        dictionary.includes('/JPXDecode') ||
        dictionary.includes('/JBIG2Decode') ||
        dictionary.includes('/FontFile')
      ) {
        continue;
      }

      if (typeof DecompressionStream !== 'undefined' && rawStream.length > 8) {
        try {
          const streamBytes = new Uint8Array(rawStream.length);
          for (let i = 0; i < rawStream.length; i++) {
            streamBytes[i] = rawStream.charCodeAt(i);
          }

          const ds = new DecompressionStream('deflate');
          const writer = ds.writable.getWriter();
          writer.write(streamBytes);
          writer.close();

          const buffer = await new Response(ds.readable).arrayBuffer();
          const decompressed = new TextDecoder('utf-8', { fatal: false }).decode(buffer);

          // Extract text operators: Tj, TJ, ', "
          const textMatches = decompressed.match(/\(([^()]*)\)\s*(?:Tj|'|")|\[([^\]]*)\]\s*TJ/g);
          if (textMatches && textMatches.length > 0) {
            const block = textMatches
              .map((op) => {
                return op
                  .replace(/^\[|\s*\]\s*TJ$/g, '')
                  .replace(/^\(|\s*\)\s*(?:Tj|'|")$/g, '')
                  .replace(/\(([^()]*)\)/g, '$1')
                  .replace(/-\d+/g, ' ')
                  .replace(/\\[nrtbf()]/g, ' ')
                  .replace(/\s+/g, ' ')
                  .trim();
              })
              .filter((s) => s.length > 0 && !/^[\x00-\x1F\x7F-\x9F]+$/.test(s))
              .join(' ');

            if (block.length > 15) {
              extractedSections.push(block);
            }
          }
        } catch {
          // Not standard deflate stream, continue
        }
      }
    }

    if (extractedSections.length > 0) {
      return extractedSections.join('\n\n');
    }

    // 2. Direct string literal extractor as a final fallback
    const parenMatches = rawPdf.match(/\(([^()]{3,})\)/g);
    if (parenMatches && parenMatches.length > 0) {
      const sanitized = parenMatches
        .map((m) => m.slice(1, -1))
        .filter((t) => {
          // Discard binary hex / font metadata / object descriptors
          if (/^[\\\/0-9a-f]{8,}$/i.test(t)) return false;
          if (/^obj\b|^endobj\b|^\/Filter\b|^\/Type\b/i.test(t)) return false;
          return t.trim().length > 2;
        })
        .join(' ')
        .replace(/\\([()\\])/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();

      if (sanitized.length > 30) {
        return sanitized;
      }
    }
  } catch (err) {
    console.warn('PDF stream parser notice:', err);
  }

  return '';
}

/**
 * Main client-side PDF plain text extraction function
 * Guarantees pure text extraction without image binaries or font metadata.
 */
export async function extractPdfText(
  file: File,
  onProgress?: (page: number, total: number) => void
): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  // 1. Primary extraction via PDF.js (in-browser layout and glyph rendering)
  const pdfJsResult = await extractWithPdfJs(arrayBuffer, onProgress);
  if (pdfJsResult && pdfJsResult.trim().length > 20) {
    return pdfJsResult.trim();
  }

  // 2. Structural text stream fallback parser
  const streamResult = await extractWithStreamParser(arrayBuffer);
  if (streamResult && streamResult.trim().length > 20) {
    return streamResult.trim();
  }

  return '';
}
