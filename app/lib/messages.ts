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
  return prisma.$transaction(async (transaction) => {
    const message = await transaction.message.create({
      data: {
        conversationId,
        role,
        content,
      },
    });

    await transaction.conversation.update({
      where: {
        id: conversationId,
      },
      data: {
        updatedAt: new Date(),
      },
    });

    return message;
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