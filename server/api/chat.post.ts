import { loadDocs } from "../utils/companyDocs";
import { SYSTEM_PROMPT } from "../utils/systemPrompt";

export default defineEventHandler(async (event) => {
  const { messages } = await readBody(event);
  const { geminiApiKey, geminiModel } = useRuntimeConfig(event);

  // Since we don't have authentication or login user with designated id so we are hardcodding it for now
  const role = "employee";
  const employeeId = "E001";
  const docs = await loadDocs(role, employeeId);

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiApiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: `${SYSTEM_PROMPT}
The user is employee ${employeeId} with the role "${role}".

COMPANY DOCUMENTS:
${docs}`,
            },
          ],
        },
        contents: messages.slice(-9).map((m: any) => ({
          role: m.role === "model" ? "model" : "user",
          parts: [{ text: String(m.text).slice(0, 4000) }],
        })),
      }),
    },
  );

  if (!res.ok || !res.body) {
    const details = await res.text();
    console.error("Gemini error:", res.status, details);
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
