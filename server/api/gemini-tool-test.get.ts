import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

export default defineEventHandler(async (event) => {
  const { geminiApiKey, geminiModel } = useRuntimeConfig(event);

  const client = new Client({ name: "chat-app", version: "1.0.0" });
  await client.connect(
    new StdioClientTransport({
      command: "npx",
      args: ["tsx", "server/mcp-server/server.ts"],
    }),
  );

  try {
    const { tools } = await client.listTools();
    const contents: any[] = [
      { role: "user", parts: [{ text: "How many sick leaves do I have?" }] },
    ];

    const askGemini = () =>
      $fetch<any>(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent`,
        {
          method: "POST",
          headers: { "x-goog-api-key": geminiApiKey },
          body: {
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

    // 1. Gemini picks a tool
    let data = await askGemini();
    const modelContent = data.candidates[0].content;
    const call = modelContent.parts.find(
      (p: any) => p.functionCall,
    )?.functionCall;
    if (!call) return modelContent.parts;

    // 2. Your app runs it, with the employee ID set by the app
    const result = await client.callTool({
      name: call.name,
      arguments: { employeeId: "E001" },
    });

    // 3. Send the result back to Gemini
    contents.push(modelContent, {
      role: "user",
      parts: [
        {
          functionResponse: {
            id: call.id,
            name: call.name,
            response: { result: result.content },
          },
        },
      ],
    });
    data = await askGemini();
    return data.candidates[0].content.parts
      .map((p: any) => p.text ?? "")
      .join("");
  } finally {
    await client.close();
  }
});
