#!/usr/bin/env node
/**
 * CarData MCP server: query the open repair manual (procedures, specs, trouble codes,
 * diagrams) and NHTSA's public VIN, recall and complaint data.
 *
 * Data source (first that applies):
 *   CARDATA_DATA_DIR  folder with the api/v1 JSON files
 *   CARDATA_API_URL   a deployed site's API, e.g. https://openshopmanual.github.io/cardata/api/v1
 *   ../site/dist/api/v1 in a repository checkout after `npm run build:site`
 *
 * Serves stdio. The same createServer() factory can be mounted over Streamable HTTP with
 * createMcpHandler(createServer) from @modelcontextprotocol/server (e.g. on a Cloudflare Worker).
 */
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { registerTools } from "./tools.js";

export function createServer(): McpServer {
  const server = new McpServer(
    { name: "cardata-mcp-server", version: "0.1.0" },
    {
      instructions:
        "CarData is a community-written automotive repair manual. Start with cardata_search or cardata_find_vehicle " +
        "(or cardata_decode_vin when the user has a VIN), then fetch full entries by id. Every spec, procedure and code has a trust " +
        "status: say when a value is unverified and recommend confirming torque values and capacities in the owner's manual. " +
        "Repeat the safety warnings from procedures. Recall and complaint tools call NHTSA live.",
    },
  );
  registerTools(server);
  return server;
}

serveStdio(createServer);
console.error("cardata-mcp-server running on stdio");
