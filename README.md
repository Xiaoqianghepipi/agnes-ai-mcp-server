# 🎨 Agnes AI MCP Server

## 在cherry studio中使用Agnes AI 图片和视频生成

## 功能
- 🖼️ 图片生成 (agnes-image-2.1-flash)
- 🎥 视频生成 (agnes-video-v2.0)

## 快速开始
在cherry studio中的MCP服务器中点击添加，然后再点击从JSON导入：

```bash
{
  "mcpServers": {
    "agnes-ai": {
      "name": "agnes-ai",
      "type": "stdio",
      "command": "node",
      "args": ["项目位置/mcp-server.js"],
      "env": {
        "AGNES_API_KEY": "YOUR API KEY"
      }
    }
  }
}
```
## 工具

### generate-image
生成图片，支持多种尺寸和参数。

### generate-video
生成视频，支持自定义分辨率和帧率。
