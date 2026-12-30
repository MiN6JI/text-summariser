// import { GoogleGenAI } from '@google/genai';

export default defineEventHandler(async (event) => {
  const { messages } = await readBody(event);
  const { geminiApiKey, geminiModel } = useRuntimeConfig(event);
  
  const valid =
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= 9 &&
    messages.every(
      (m) =>
        (m?.role === "user" || m?.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.length <= 4000,
    );

  if (!valid) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid messages",
    });
  }


  const data = await $fetch<any>(
    "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    {
      method: "POST",
      timeout: 60000,
      retry: 2,
      retryDelay: 2000,
      headers: { Authorization: `Bearer ${geminiApiKey}` },
      body: {
        model: geminiModel,
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant.",
          },
          ...messages,
        ],
      },
    },
  );

  return {
    answer: data.choices[0].message.content,
  };
});
