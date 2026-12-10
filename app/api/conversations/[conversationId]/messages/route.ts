
import { getCurrentUser } from "@/app/lib/auth/session";
import { getConversation } from "@/app/lib/conversations";
import { getConversationMessages } from "@/app/lib/messages";

type RouteContext = {
  params: Promise<{
    conversationId: string;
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

    const { conversationId } = await params;

    const conversation = await getConversation(
      conversationId,
      user.id,
    );

    if (!conversation) {
      return Response.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    const messages = await getConversationMessages(
      conversation.id,
    );

    return Response.json({ messages });
  } catch (error) {
    console.error("Get conversation messages error:", error);

    return Response.json(
      { error: "Failed to retrieve messages" },
      { status: 500 },
    );
  }
}