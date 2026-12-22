import { randomUUID } from "node:crypto";
import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { getSupabase } from "@/app/lib/supabase";
import { uploadSchema } from "@/app/lib/documents/uploadSchema";
import { extractDocumentText } from "@/app/lib/documents/extractDocumentText";
import { ingestDocument } from "@/app/lib/ingestion/ingestDocument";

const BUCKET_NAME = "devmind-documents";

function hasValidFileSignature(
  file: File,
  buffer: Uint8Array,
) {
  if (file.type === "application/pdf") {
    return new TextDecoder().decode(buffer.slice(0, 5)) === "%PDF-";
  }

  if (
    file.type ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    );
  }

  if (file.type === "text/plain") {
    try {
      new TextDecoder("utf-8", { fatal: true }).decode(buffer);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

export async function POST(request: Request) {
  let documentId: string | null = null;
  let filePath: string | null = null;

  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Not authenticated" },
        { status: 401 },
      );
    }

    const formData = await request.formData();

    const validationResult = uploadSchema.safeParse({
      name: formData.get("name"),
      file: formData.get("file"),
    });

    if (!validationResult.success) {
      return Response.json(
        { error: "Invalid upload data" },
        { status: 400 },
      );
    }

    const { name, file } = validationResult.data;

    const fileBuffer = new Uint8Array(
      await file.arrayBuffer(),
    );

    if (!hasValidFileSignature(file, fileBuffer)) {
      return Response.json(
        { error: "The file content does not match its file type." },
        { status: 400 },
      );
    }

    const extractedText = await extractDocumentText(file);

    // Create a unique, user-specific storage path.
    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

    filePath = `${user.id}/${randomUUID()}-${safeFileName}`;

    // Create the document record.
    const document = await prisma.document.create({
      data: {
        name,
        userId: user.id,
      },
    });

    documentId = document.id;
    const supabase = getSupabase();

    // Upload the original file to private Supabase Storage.
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error("Original file upload failed.");
    }

    // Save original file metadata.
    await prisma.document.update({
      where: {
        id: document.id,
      },
      data: {
        filePath,
        fileType: file.type,
        fileSize: file.size,
      },
    });

    // Generate chunks and embeddings.
    const result = await ingestDocument(
      document.id,
      extractedText,
    );

    return Response.json(
      {
        message: "Document uploaded and indexed successfully.",
        document: {
          id: document.id,
          name: document.name,
          fileType: file.type,
          fileSize: file.size,
          chunkCount: result.chunkCount,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Document upload error:", error);

    // Clean up if any upload or ingestion step fails.
    if (documentId) {
      await prisma.documentChunk.deleteMany({
        where: { documentId },
      });

      await prisma.document.delete({
        where: { id: documentId },
      }).catch((cleanupError) => {
        console.error("Document cleanup error:", cleanupError);
      });
    }
    const supabase = getSupabase();

    if (filePath) {
      const { error: cleanupError } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([filePath]);

      if (cleanupError) {
        console.error("Storage cleanup error:", cleanupError);
      }
    }

    return Response.json(
      { error: "Document upload or indexing failed." },
      { status: 500 },
    );
  }
}