import { prisma } from "@/app/lib/prisma";
import { getCurrentUser } from "@/app/lib/auth/session";
import { getSupabase } from "@/app/lib/supabase";

const BUCKET_NAME = "devmind-documents";

type RouteContext = {
  params: Promise<{
    documentId: string;
  }>;
};

export async function GET(
  request: Request,
  { params }: RouteContext,
) {
  try {
    // 1. Authenticate the user.
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Not authenticated" },
        { status: 401 },
      );
    }

    const { documentId } = await params;

    // 2. Verify document ownership.
    const document = await prisma.document.findFirst({
      where: {
        id: documentId,
        userId: user.id,
      },
      select: {
        name: true,
        filePath: true,
        fileType: true,
      },
    });

    if (!document) {
      return Response.json(
        { error: "Document not found" },
        { status: 404 },
      );
    }

    if (!document.filePath) {
      return Response.json(
        { error: "Original file is not available" },
        { status: 404 },
      );
    }

    const supabase = getSupabase();
    // 3. Download the original file from Supabase.
    const { data: file, error } = await supabase.storage
      .from(BUCKET_NAME)
      .download(document.filePath);

    if (error || !file) {
      console.error("Supabase download error:", error);

      return Response.json(
        { error: "Could not download the original file" },
        { status: 500 },
      );
    }

    // 4. Return the file to the browser.
    return new Response(file, {
      headers: {
        "Content-Type": document.fileType || "application/octet-stream",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(document.name)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Document download error:", error);

    return Response.json(
      { error: "Could not download document" },
      { status: 500 },
    );
  }
}