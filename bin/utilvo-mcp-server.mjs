#!/usr/bin/env node
/**
 * Utilvo MCP Server CLI & Streamable HTTP Daemon
 * Usage:
 *   utilvo-mcp-server                  # Runs standard MCP stdio transport
 *   utilvo-mcp-server --http [port]    # Runs stateless MCP Streamable HTTP server
 */
import http from "node:http";
import readline from "node:readline";
import { handleJsonRpcMessage, SERVER_INFO, TOOLS } from "../src/core.mjs";

const args = process.argv.slice(2);

if (args.includes("--version") || args.includes("-v")) {
  process.stdout.write(`${SERVER_INFO.version}\n`);
  process.exit(0);
}

if (args.includes("--help") || args.includes("-h")) {
  process.stdout.write(
    `${SERVER_INFO.title} v${SERVER_INFO.version} (${SERVER_INFO.websiteUrl})\n` +
      `Usage:\n` +
      `  utilvo-mcp-server                Start MCP server over stdio\n` +
      `  utilvo-mcp-server --http [port]  Start Streamable HTTP MCP server (default 3098)\n`
  );
  process.exit(0);
}

if (args.includes("--http") || process.env.MCP_TRANSPORT === "http") {
  const idx = args.indexOf("--http");
  const port = Number((idx !== -1 && args[idx + 1]) || process.env.PORT || 3098);
  const host = process.env.HOST || "127.0.0.1";

  const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id");
    res.setHeader("X-Content-Type-Options", "nosniff");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method === "GET") {
      const accept = String(req.headers.accept || "");
      if (accept.includes("text/event-stream")) {
        // Stateless Streamable HTTP servers return 405 for standalone SSE GET streams per MCP 2025-03-26 spec
        res.writeHead(405, { "Content-Type": "application/json; charset=utf-8", Allow: "POST, OPTIONS" });
        res.end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32000, message: "Stateless Streamable HTTP endpoint: send JSON-RPC requests via POST." }, id: null }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(
        JSON.stringify(
          {
            status: "ok",
            protocol: "Model Context Protocol (Streamable HTTP)",
            server: SERVER_INFO,
            endpoint: "https://utilvo.com/api/mcp",
            tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description })),
            documentation: "https://github.com/utilvo/utilvo-mcp-server",
            privacyPolicy: "https://utilvo.com/privacy",
          },
          null,
          2
        )
      );
      return;
    }

    if (req.method === "DELETE") {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method !== "POST") {
      res.writeHead(405, { "Content-Type": "application/json; charset=utf-8", Allow: "GET, POST, DELETE, OPTIONS" });
      res.end(JSON.stringify({ error: "Method Not Allowed" }));
      return;
    }

    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_048_576) {
        req.destroy();
      }
    });
    req.on("end", () => {
      let parsed;
      try {
        parsed = JSON.parse(body);
      } catch {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: invalid JSON." } }));
        return;
      }

      if (Array.isArray(parsed)) {
        const responses = parsed.map((m) => handleJsonRpcMessage(m)).filter(Boolean);
        if (responses.length === 0) {
          res.writeHead(202);
          res.end();
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(responses));
        return;
      }

      const reply = handleJsonRpcMessage(parsed);
      if (reply === null) {
        res.writeHead(202);
        res.end();
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(reply));
    });
  });

  server.listen(port, host, () => {
    process.stderr.write(`[utilvo-mcp-server] Streamable HTTP listening on http://${host}:${port}\n`);
  });
} else {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n"
      );
      return;
    }

    if (Array.isArray(parsed)) {
      const responses = parsed.map((m) => handleJsonRpcMessage(m)).filter(Boolean);
      if (responses.length > 0) {
        process.stdout.write(JSON.stringify(responses) + "\n");
      }
      return;
    }

    const reply = handleJsonRpcMessage(parsed);
    if (reply !== null) {
      process.stdout.write(JSON.stringify(reply) + "\n");
    }
  });
}
