export default defineEventHandler(async (event) => {
  const { messages } = await readBody(event);
  const { geminiApiKey, geminiModel } = useRuntimeConfig(event);

  const model = geminiModel;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiApiKey,
      },
      body: JSON.stringify({
        contents: messages.map((m: any) => ({
          role: m.role,
          parts: [{ text: m.text }],
        })),
      }),
    },
  );

  if (!res.ok || !res.body) {
    throw createError({
      statusCode: res.status,
      statusMessage: "Gemini request failed",
    });
  }

  let buffer = "";
  const extractText = new TransformStream<string, string>({
    transform(chunk, controller) {
      buffer += chunk;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = JSON.parse(line.slice(5));
        const parts = data.candidates?.[0]?.content?.parts ?? [];
        for (const part of parts) {
          if (part.text) controller.enqueue(part.text);
        }
      }
    },
  });

  setHeader(event, "Content-Type", "text/plain; charset=utf-8");

  return res.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(extractText)
    .pipeThrough(new TextEncoderStream());
});
