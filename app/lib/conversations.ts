
import { prisma } from "@/app/lib/prisma";

export type ConversationMode = "chat" | "documents";

export async function createConversation(
  userId: string,
  geminiInteractionId: string,
  title: string,
  mode: ConversationMode = "chat",
) {
  const conversation = await prisma.conversation.create({
    data: {
      userId,
      geminiInteractionId,
      title: title.slice(0, 60),
      mode,
    },
  });

  return conversation;
}

export async function getConversation(
  geminiInteractionId: string,
  userId: string,
) {
  const conversation = await prisma.conversation.findFirst({
    where: {
      geminiInteractionId,
      userId,
    },
  });

  return conversation;
}

export async function updateConversation(
  conversationId: string,
  newGeminiInteractionId: string,
  userId: string,
) {
  const conversation = await prisma.conversation.updateMany({
    where: {
      geminiInteractionId: conversationId,
      userId,
    },
    data: {
      geminiInteractionId: newGeminiInteractionId,
    },
  });

  return conversation;
}

export async function getUserConversations(userId: string) {
  const conversations = await prisma.conversation.findMany({
    where: {
      userId,
    },
    select: {
      geminiInteractionId: true,
      title: true,
      createdAt: true,
      updatedAt: true,
      mode: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  return conversations;
}