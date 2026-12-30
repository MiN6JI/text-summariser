import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import ExcelJS from "exceljs";
import * as z from "zod/v4";

// tumchya Excel file cha purna path
const EXCEL_PATH =
  "C:/Users/kefit/Documents/Personal Projects/My Company/HR System/hr-leaves.xlsx";

serveStdio(() => {
  const server = new McpServer({ name: "leave-server", version: "1.0.0" });

  server.registerTool(
    "get_leave_balance",
    {
      description: "Get an employee's remaining paid, sick and casual leaves",
      inputSchema: z.object({ employeeId: z.string() }),
    },
    async ({ employeeId }) => {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(EXCEL_PATH);
      const sheet = workbook.getWorksheet("Balances");

      let text = `No record found for ${employeeId}.`;
      sheet?.eachRow((row) => {
        // columns: employeeId, name, paid, sick, casual
        if (row.getCell(1).value === employeeId) {
          text = `${employeeId} has ${row.getCell(3).value} paid, ${row.getCell(4).value} sick and ${row.getCell(5).value} casual leaves left.`;
        }
      });

      return { content: [{ type: "text", text }] };
    },
  );

  return server;
});
