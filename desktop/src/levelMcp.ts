import { timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { ResultAsync } from "neverthrow";
import { z } from "zod";

const configSchema = z.object({
  token: z.string().min(32).max(256).regex(/^[!-~]+$/),
  port: z.coerce.number().int().min(1024).max(65535),
});

export function startLevelMcp(createRegistration: () => (server: Server) => void) {
  const token = process.env.PANGEA_MCP_TOKEN;
  if (!token) return;
  const config = configSchema.safeParse({ token, port: process.env.PANGEA_MCP_PORT ?? "37921" });
  if (!config.success) {
    console.error("Invalid Pangea MCP token or port.");
    return;
  }
  const address = `127.0.0.1:${config.data.port}`;
  const authorization = Buffer.from(`Bearer ${config.data.token}`);
  const register = createRegistration();
  const listener = createServer((request, response) => {
    if (request.headers.host !== address || request.headers.origin !== undefined) {
      response.writeHead(403).end();
      return;
    }
    if (request.url !== "/mcp") {
      response.writeHead(404).end();
      return;
    }
    const supplied = Buffer.from(request.headers.authorization ?? "");
    if (supplied.length !== authorization.length || !timingSafeEqual(supplied, authorization)) {
      response.writeHead(401, { "WWW-Authenticate": "Bearer" }).end();
      return;
    }
    void serveRequest(request, response, register);
  });
  listener.on("error", (error) => console.error("Pangea MCP listener failed", error.message));
  listener.listen(config.data.port, "127.0.0.1");
  return () => {
    listener.close();
    listener.closeAllConnections();
  };
}

async function serveRequest(request: IncomingMessage, response: ServerResponse, register: (server: Server) => void) {
  const server = new Server({ name: "pangea-rs-edit", version: "0.1.0" }, { capabilities: { tools: {} } });
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: 4 * 1024 * 1024,
  });
  register(server);
  response.once("close", () => {
    void ResultAsync.fromPromise(server.close(), () => console.error("Could not close Pangea MCP transport."));
  });
  const connected = await ResultAsync.fromPromise(server.connect(transport), () => "Could not connect MCP transport.");
  if (connected.isErr()) {
    response.writeHead(500).end();
    return;
  }
  const handled = await ResultAsync.fromPromise(transport.handleRequest(request, response), () => "Could not process MCP request.");
  if (handled.isErr() && !response.headersSent) response.writeHead(500).end();
}
