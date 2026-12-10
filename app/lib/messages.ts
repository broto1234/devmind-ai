import { prisma } from "@/app/lib/prisma";

type CreateMessageInput = {
  conversationId: string;
  role: "user" | "assistant";
  content: string;
};

export async function createMessage({
  conversationId,
  role,
  content,
}: CreateMessageInput) {
  return prisma.message.create({
    data: {
      conversationId,
      role,
      content,
    },
  });
}

export async function getConversationMessages(conversationId: string) {
  return prisma.message.findMany({
    where: {
      conversationId,
    },
    orderBy: {
      createdAt: "asc",
    },
  });
}