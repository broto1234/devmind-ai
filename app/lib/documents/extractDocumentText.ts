import { extractText } from "unpdf";
import mammoth from "mammoth";


function cleanExtractedText(text: string): string {
  return text
    // Normalize Windows and Mac line endings
    .replace(/\r\n?/g, "\n")
    // Join lines within paragraphs
    .replace(/([^\n])\n(?!\n)/g, "$1 ")
    // Remove excessive spaces
    .replace(/[ \t]+/g, " ")
    // Preserve paragraph separation
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractDocumentText(
  file: File,
): Promise<string> {
  let extractedText = "";

  if (file.type === "text/plain") {
    // TXT: Read the text directly.
    extractedText = await file.text();
  } else if (file.type === "application/pdf") {
    // PDF: Extract text from all pages.
    const buffer = new Uint8Array(await file.arrayBuffer());

    const result = await extractText(buffer, {
      mergePages: true,
    });

    extractedText = Array.isArray(result.text)
      ? result.text.join("\n\n")
      : result.text;
  } else if (
    file.type ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    // DOCX: Extract raw text from the Word document.
    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await mammoth.extractRawText({ buffer });

    extractedText = result.value;
  } else {
    throw new Error("Unsupported file type.");
  }

  if (!extractedText.trim()) {
    throw new Error(
      "No readable text found in this document.",
    );
  }

  return cleanExtractedText(extractedText);
}