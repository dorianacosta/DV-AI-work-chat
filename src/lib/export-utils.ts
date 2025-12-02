export type ExportFormat = "txt" | "md" | "json";

export type ExportMessage = {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
};

export function exportChatToText(messages: ExportMessage[], title: string): string {
  const header = `${title}\nExported: ${new Date().toLocaleString()}\n${"=".repeat(60)}\n\n`;
  const body = messages
    .map((msg) => {
      const time = msg.timestamp.toLocaleTimeString();
      const role = msg.role === "user" ? "YOU" : "ASSISTANT";
      return `[${time}] ${role}:\n${msg.content}\n`;
    })
    .join("\n");
  return header + body;
}

export function exportChatToMarkdown(messages: ExportMessage[], title: string): string {
  const header = `# ${title}\n\n**Exported:** ${new Date().toLocaleString()}\n\n---\n\n`;
  const body = messages
    .map((msg) => {
      const time = msg.timestamp.toLocaleTimeString();
      const role = msg.role === "user" ? "**You**" : "**Assistant**";
      return `### ${role} _(${time})_\n\n${msg.content}\n`;
    })
    .join("\n");
  return header + body;
}

export function exportChatToJSON(messages: ExportMessage[], title: string): string {
  return JSON.stringify(
    {
      title,
      exported: new Date().toISOString(),
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp.toISOString(),
      })),
    },
    null,
    2
  );
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportChat(
  messages: ExportMessage[],
  title: string,
  format: ExportFormat
) {
  const sanitizedTitle = title.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  const timestamp = new Date().toISOString().split("T")[0];

  let content: string;
  let filename: string;
  let mimeType: string;

  switch (format) {
    case "txt":
      content = exportChatToText(messages, title);
      filename = `${sanitizedTitle}_${timestamp}.txt`;
      mimeType = "text/plain";
      break;
    case "md":
      content = exportChatToMarkdown(messages, title);
      filename = `${sanitizedTitle}_${timestamp}.md`;
      mimeType = "text/markdown";
      break;
    case "json":
      content = exportChatToJSON(messages, title);
      filename = `${sanitizedTitle}_${timestamp}.json`;
      mimeType = "application/json";
      break;
  }

  downloadFile(content, filename, mimeType);
}
