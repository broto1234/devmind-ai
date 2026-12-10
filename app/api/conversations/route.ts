import { getCurrentUser } from "@/app/lib/auth/session";
import { getUserConversations } from "@/app/lib/conversations";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return Response.json(
      { error: "Not authenticated" },
      { status: 401 },
    );
  }

  const conversations = await getUserConversations(user.id);

  return Response.json({ conversations });
}