#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import axios from "axios";
import z from "zod";

const server = new Server(
    {
  name: "api-testing-mcp",
  version: "1.0.0",
},
{
    capabilities:{
        tools:{}
    }
}
);


server.setRequestHandler(ListToolsRequestSchema, async()=>{
    return {
        tools:[
           {
        name: "send_get_request",
        description: "Send GET API request",
        inputSchema: {
          type: "object",
          properties: {
            url: {
              type: "string"
            }
          },
          required: ["url"]
        }
      },
      {
        name: "send_post_request",
        description: "Send POST API request",
        inputSchema: {
          type: "object",
          properties: {
            url: {
              type: "string"
            },
            body: {
              type: "object"
            }
          },
          required: ["url"]
        }
      }
        ]
    }
})


server.setRequestHandler(CallToolRequestSchema, async (request) => {

  const { name, arguments: args } = request.params;

  if (name === "send_get_request") {

    const schema = z.object({
      url: z.string()
    });

    const parsed = schema.parse(args);

    const response = await axios.get(parsed.url);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(response.data, null, 2)
        }
      ]
    };
  }

  if (name === "send_post_request") {

    const schema = z.object({
      url: z.string(),
      body: z.any().optional()
    });

    const parsed = schema.parse(args);

    const response = await axios.post(
      parsed.url,
      parsed.body || {}
    );

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(response.data, null, 2)
        }
      ]
    };
  }

  throw new Error("Tool not found");
});

async function main() {

  const transport = new StdioServerTransport();

  await server.connect(transport);

  console.error("API Testing MCP running...");
}

main();
