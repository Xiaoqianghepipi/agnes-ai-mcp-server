#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// 注意：stdio 模式下 stdout 被 JSON-RPC 协议占用，
// 所有日志必须写到 stderr（console.error），否则会破坏与客户端的通信。

// Agnes AI 配置
const AGNES_API_KEY = process.env.AGNES_API_KEY;
const AGNES_BASE_URL = process.env.AGNES_BASE_URL || "https://apihub.agnes-ai.com";

if (!AGNES_API_KEY) {
  console.error("❌ 错误: 缺少环境变量 AGNES_API_KEY");
  console.error("   请在 .env 文件中填入从 https://platform.agnes-ai.com 获取的 API Key");
  process.exit(1);
}

console.error("🚀 Agnes AI MCP Server 启动中...");

// 创建 MCP Server
const server = new McpServer({
  name: "agnes-ai",
  version: "1.0.0"
});

// 注册图片生成工具
server.tool(
  "generate-image",
  "使用 Agnes AI 生成图片，支持多种尺寸和参数",
  {
    prompt: z.string().describe("图片描述提示词（支持中文）"),
    size: z
      .enum(["1024x1024", "1024x768", "1024x1536", "1536x1024"])
      .optional()
      .default("1024x1024")
      .describe("图片尺寸"),
    n: z.number().int().min(1).max(4).optional().default(1).describe("生成数量 (1-4)"),
    seed: z.number().int().optional().describe("随机种子，用于复现结果")
  },
  async ({ prompt, size, n, seed }) => {
    try {
      console.error("🖼️ 正在生成图片...");

      const body = {
        model: "agnes-image-2.1-flash",
        prompt,
        size,
        n
      };

      if (seed !== undefined) {
        body.seed = seed;
      }

      const response = await fetch(`${AGNES_BASE_URL}/v1/images/generations`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${AGNES_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `API 错误: ${response.status}`);
      }

      const data = await response.json();
      console.error("✅ 图片生成成功");

      return {
        content: [{
          type: "text",
          text: JSON.stringify(data, null, 2)
        }]
      };
    } catch (error) {
      console.error("❌ 图片生成失败:", error.message);
      return {
        content: [{
          type: "text",
          text: `生成失败: ${error.message}`
        }],
        isError: true
      };
    }
  }
);

// 注册视频生成工具
server.tool(
  "generate-video",
  "使用 Agnes AI 生成视频，支持多种参数",
  {
    prompt: z.string().describe("视频描述提示词"),
    width: z.number().int().min(480).max(1920).optional().default(1152).describe("视频宽度"),
    height: z.number().int().min(480).max(1920).optional().default(768).describe("视频高度"),
    num_frames: z.number().int().min(1).max(500).optional().default(121).describe("帧数"),
    frame_rate: z.number().int().min(1).max(60).optional().default(24).describe("帧率 (fps)"),
    seed: z.number().int().optional().describe("随机种子")
  },
  async ({ prompt, width, height, num_frames, frame_rate, seed }) => {
    try {
      console.error("🎥 正在生成视频...");

      const body = {
        model: "agnes-video-v2.0",
        prompt,
        width,
        height,
        num_frames,
        frame_rate
      };

      if (seed !== undefined) {
        body.seed = seed;
      }

      const response = await fetch(`${AGNES_BASE_URL}/v1/videos`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${AGNES_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.message || `API 错误: ${response.status}`);
      }

      const data = await response.json();
      console.error("✅ 视频生成成功");

      return {
        content: [{
          type: "text",
          text: JSON.stringify(data, null, 2)
        }]
      };
    } catch (error) {
      console.error("❌ 视频生成失败:", error.message);
      return {
        content: [{
          type: "text",
          text: `生成失败: ${error.message}`
        }],
        isError: true
      };
    }
  }
);

// 启动服务器
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error("✅ Agnes AI MCP Server 已就绪");
  console.error("📝 可用工具:");
  console.error("   - generate-image: 生成图片");
  console.error("   - generate-video: 生成视频");
}

main().catch((error) => {
  console.error("❌ Server 启动失败:", error);
  process.exit(1);
});
