import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { loadDocs } from "../utils/companyDocs";
import { SYSTEM_PROMPT } from "../utils/systemPrompt";

export default defineEventHandler(async (event) => {
  const { messages } = await readBody(event);
  const { geminiApiKey, geminiModel } = useRuntimeConfig(event);
  const employeeId = "E001"; // nantar login madhun
  const docs = await loadDocs();

  const client = new Client({ name: "chat-app", version: "1.0.0" });
  await client.connect(
    new StdioClientTransport({
      command: "npx",
      args: ["tsx", "server/mcp-server/server.ts"],
    }),
  );

  try {
    const { tools } = await client.listTools();
    const contents: any[] = messages.slice(-9).map((m: any) => ({
      role: m.role === "model" ? "model" : "user",
      parts: [{ text: m.text }],
    }));

    // jast vela tool call hou naye mhanun limit 3
    for (let i = 0; i < 3; i++) {
      const data = await $fetch<any>(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
        {
          method: "POST",
          headers: { "x-goog-api-key": geminiApiKey },
          body: {
            systemInstruction: {
              parts: [
                {
                  text: `${SYSTEM_PROMPT}\nThe user is employee ${employeeId}. For leave balance, always use the tool.\n${docs}`,
                },
              ],
            },
            contents,
            tools: [
              {
                functionDeclarations: tools.map((t) => ({
                  name: t.name,
                  description: t.description,
                  parametersJsonSchema: t.inputSchema,
                })),
              },
            ],
          },
        },
      );

      const reply = data.candidates?.[0]?.content;
      const parts = reply?.parts ?? [];
      const calls = parts.filter((p: any) => p.functionCall);
      if (!calls.length) return parts.map((p: any) => p.text ?? "").join("");

      const responses = [];
      for (const { functionCall: call } of calls) {
        const result = await client.callTool({
          name: call.name,
          arguments: { employeeId }, // ID app tharavte, AI nahi
        });
        responses.push({
          functionResponse: {
            id: call.id,
            name: call.name,
            response: { result: result.content },
          },
        });
      }
      contents.push(reply, { role: "user", parts: responses });
    }
    return "Sorry, I couldn't complete that.";
  } finally {
    await client.close();
  }
});
