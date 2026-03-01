#!/usr/bin/env bun

/**
 * ImageGen 辅助工具
 * 用于在技能中调用 CodeBuddy 的图片生成功能
 */

import { parseArgs } from "util";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { join, dirname } from "path";

interface ImageGenRequest {
  prompt: string;
  width?: number;
  height?: number;
  outputPath: string;
}

/**
 * 创建图片生成请求文件
 * 该文件将被 CodeBuddy 读取并执行
 */
function createImageGenRequest(request: ImageGenRequest): string {
  const requestFile = join(process.cwd(), ".imagegen-request.json");
  
  writeFileSync(requestFile, JSON.stringify(request, null, 2));
  
  return requestFile;
}

/**
 * 生成适合社交媒体的封面图片 prompt
 */
function generateCoverPrompt(title: string, customStyle?: string): string {
  // 默认极客风格
  const defaultStyle = "A futuristic geek style technology-themed illustration";
  const style = customStyle || defaultStyle;
  
  // 构建 prompt
  const prompt = `${style}, representing: "${title}". Modern, clean design with tech aesthetics, vibrant colors, suitable for WeChat Official Account cover image. High quality, professional, eye-catching.`;
  
  return prompt;
}

/**
 * 主函数
 */
async function main() {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      title: {
        type: "string",
        short: "t",
      },
      prompt: {
        type: "string",
        short: "p",
      },
      output: {
        type: "string",
        short: "o",
      },
      width: {
        type: "string",
        short: "w",
      },
      height: {
        type: "string",
        short: "h",
      },
      style: {
        type: "string",
        short: "s",
      },
      help: {
        type: "boolean",
      },
    },
  });

  if (values.help) {
    console.log(`
用法: bun image-gen-helper.ts [选项]

选项:
  -t, --title <标题>      文章标题(用于自动生成 prompt)
  -p, --prompt <提示>     自定义图片生成提示词
  -o, --output <路径>     输出文件路径(必需)
  -w, --width <宽度>      图片宽度(默认: 1200)
  -h, --height <高度>     图片高度(默认: 630)
  -s, --style <风格>      图片风格描述
  --help                  显示此帮助信息

说明:
  - 必须提供 --title 或 --prompt 之一
  - --title 会自动生成适合公众号封面的 prompt
  - --prompt 允许完全自定义生成提示词
  - 推荐尺寸: 1200x630 (适合公众号封面)

示例:
  bun image-gen-helper.ts -t "AI 编程革命" -o cover.png
  bun image-gen-helper.ts -p "futuristic AI robot" -o cover.png -w 1920 -h 1080
`);
    process.exit(0);
  }

  // 参数验证
  if (!values.title && !values.prompt) {
    console.error("❌ 错误: 必须提供 --title 或 --prompt");
    process.exit(1);
  }

  if (!values.output) {
    console.error("❌ 错误: 必须提供输出路径 --output");
    process.exit(1);
  }

  // 生成 prompt
  const prompt = values.prompt as string || 
                 generateCoverPrompt(
                   values.title as string, 
                   values.style as string | undefined
                 );

  // 图片尺寸(默认适合公众号封面)
  const width = values.width ? parseInt(values.width as string) : 1200;
  const height = values.height ? parseInt(values.height as string) : 630;
  const outputPath = values.output as string;

  // 确保输出目录存在
  const outputDir = dirname(outputPath);
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  // 创建请求
  const request: ImageGenRequest = {
    prompt,
    width,
    height,
    outputPath
  };

  console.log(`\n🎨 准备生成图片...`);
  console.log(`   Prompt: ${prompt}`);
  console.log(`   尺寸: ${width}x${height}`);
  console.log(`   输出: ${outputPath}`);

  // 输出请求信息(供 Claude 处理)
  console.log("\n" + "=".repeat(60));
  console.log("IMAGE_GENERATION_REQUEST");
  console.log("=".repeat(60));
  console.log(JSON.stringify(request, null, 2));
  console.log("=".repeat(60) + "\n");

  // 输出机器可读的结果
  process.stdout.write(JSON.stringify({
    status: "pending",
    request: request
  }));
}

main();
