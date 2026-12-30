import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

export default defineEventHandler(async () => {
  const client = new Client({ name: "chat-app", version: "1.0.0" });
  await client.connect(
    new StdioClientTransport({
      command: "npx",
      args: ["tsx", "server/mcp-server/server.ts"],
    }),
  );

  try {
    const result = await client.callTool({
      name: "get_leave_balance",
      arguments: { employeeId: "E001" },
    });
    return result.content;
  } finally {
    await client.close();
  }
});
