import { GoogleGenAI } from "@google/genai";
import { getCurrentUser } from "@/app/lib/auth/session";
import { chatSchema } from "@/app/lib/schemas/chatSchema";
import {
  createConversation,
  getConversation,
  updateConversation,
} from "@/app/lib/conversations";
import { createMessage } from "@/app/lib/messages";
import { searchChunks } from "@/app/lib/embeddings/searchChunks";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { error: "Not authenticated" },
        { status: 401 },
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: "Invalid JSON body" },
        { status: 400 },
      );
    }

    const validationResult = chatSchema.safeParse(body);

    if (!validationResult.success) {
      return Response.json(
        { error: "Invalid chat data" },
        { status: 400 },
      );
    }

    const {
      message,
      conversationId,
      mode,
    } = validationResult.data;

    let databaseConversationId: string | null = null;

    // Check whether this conversation exists and belongs to the user.
    if (conversationId) {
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

      // A conversation must stay in the mode in which it was created.
      if (conversation.mode !== mode) {
        return Response.json(
          {
            error:
              "You cannot change modes in an existing conversation. Please start a new chat.",
          },
          { status: 400 },
        );
      }

      databaseConversationId = conversation.id;
    }

    // Retrieve relevant document chunks only in document mode.
    let documentContext = "";

    if (mode === "documents") {
      const chunks = await searchChunks(message, user.id);

      if (chunks.length === 0) {
        return Response.json(
          {
            error:
              "I couldn't find relevant information in your uploaded documents. Try another question or upload a relevant document.",
          },
          { status: 404 },
        );
      }

      documentContext = chunks
        .map(
          (chunk, index) =>
            `Document excerpt ${index + 1}:\n${chunk.content}`,
        )
        .join("\n\n---\n\n");
    }

    const currentDate = new Intl.DateTimeFormat("en-GB", {
      dateStyle: "full",
      timeZone: "Europe/Copenhagen",
    }).format(new Date());

    const systemInstruction =
      mode === "documents"
        ? `
          You are DevMind AI, an assistant that answers questions using
          the user's uploaded documents.

          Today's date is ${currentDate}.

          Answer using only the document excerpts provided in the user's
          message. Do not use outside knowledge to fill gaps.

          If the excerpts do not contain enough information, clearly
          say that the documents do not provide enough information.

          Do not invent facts, sources, or document content.
        `
        : `
          You are DevMind AI, a helpful AI assistant.

          Today's date is ${currentDate}.

          When the user asks about today's date or the current date,
          use the date provided above.

          Do not guess or invent the current date.
        `;

    const input =
      mode === "documents"
        ? `
          Document excerpts:

          ${documentContext}

          User question:
          ${message}
        `
        : message;

    const stream = await ai.interactions.create({
      model: "gemini-3.6-flash",
      system_instruction: systemInstruction,
      input,
      previous_interaction_id: conversationId ?? undefined,
      stream: true,
    });

    const encoder = new TextEncoder();

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          let assistantResponse = "";

          for await (const event of stream) {
            if (event.event_type === "interaction.created") {
              const interactionId = event.interaction.id;

              if (conversationId) {
                await updateConversation(
                  conversationId,
                  interactionId,
                  user.id,
                );
              } else {
                const conversation = await createConversation(
                  user.id,
                  interactionId,
                  message,
                  mode,
                );

                databaseConversationId = conversation.id;
              }

              if (!databaseConversationId) {
                throw new Error("Conversation could not be identified");
              }

              await createMessage({
                conversationId: databaseConversationId,
                role: "user",
                content: message,
              });

              controller.enqueue(
                encoder.encode(
                  `event: interaction\ndata: ${JSON.stringify({
                    id: interactionId,
                  })}\n\n`,
                ),
              );
            }

            if (
              event.event_type === "step.delta" &&
              event.delta.type === "text"
            ) {
              assistantResponse += event.delta.text;

              controller.enqueue(
                encoder.encode(
                  `event: text\ndata: ${JSON.stringify(event.delta.text)}\n\n`,
                ),
              );
            }
          }

          if (assistantResponse.trim() && databaseConversationId) {
            await createMessage({
              conversationId: databaseConversationId,
              role: "assistant",
              content: assistantResponse,
            });
          }

          controller.close();
        } catch (error) {
          console.error("Streaming error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Chat route error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "";

    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
        ? error.status
        : 500;

    if (status === 503 || errorMessage.includes("service_unavailable")) {
      return Response.json(
        {
          error:
            "Our AI service is temporarily experiencing high demand. Please try again in a few minutes.",
        },
        { status: 503 },
      );
    }

    return Response.json(
      {
        error:
          "Something went wrong while generating your response. Please try again.",
      },
      { status: 500 },
    );
  }
}
