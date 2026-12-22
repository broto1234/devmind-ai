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
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Not authenticated" },
        { status: 401 },
      );
    }

    const { documentId } = await params;

    const document = await prisma.document.findFirst({
      where: {
        id: documentId,
        userId: user.id,
      },
      include: {
        chunks: {
          orderBy: {
            chunkIndex: "asc",
          },
          select: {
            content: true,
          },
        },
      },
    });

    if (!document) {
      return Response.json(
        { error: "Document not found" },
        { status: 404 },
      );
    }

    const content = document.chunks
      .map((chunk) => chunk.content)
      .join("\n\n");

    return Response.json({
      document: {
        id: document.id,
        name: document.name,
        createdAt: document.createdAt,
        content,
      },
    });
  } catch (error) {
    console.error("Document preview error:", error);

    return Response.json(
      { error: "Could not load document preview" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: RouteContext,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Not authenticated" },
        { status: 401 },
      );
    }

    const { documentId } = await params;

    // Verify that this document belongs to the logged-in user.
    const document = await prisma.document.findFirst({
      where: {
        id: documentId,
        userId: user.id,
      },
      select: {
        id: true,
        filePath: true,
      },
    });

    if (!document) {
      return Response.json(
        { error: "Document not found" },
        { status: 404 },
      );
    }

    const supabase = getSupabase();
    
    // Delete the original file from Supabase Storage, if one exists.
    if (document.filePath) {
      const { error: storageError } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([document.filePath]);

      if (storageError) {
        console.error("Supabase file deletion error:", storageError);

        return Response.json(
          { error: "Could not delete the original file" },
          { status: 500 },
        );
      }
    }

    // Delete chunks and the document record from PostgreSQL.
    await prisma.$transaction([
      prisma.documentChunk.deleteMany({
        where: {
          documentId: document.id,
        },
      }),
      prisma.document.delete({
        where: {
          id: document.id,
        },
      }),
    ]);

    return Response.json({
      message: "Document deleted successfully.",
    });
  } catch (error) {
    console.error("Document deletion error:", error);

    return Response.json(
      { error: "Could not delete document" },
      { status: 500 },
    );
  }
}