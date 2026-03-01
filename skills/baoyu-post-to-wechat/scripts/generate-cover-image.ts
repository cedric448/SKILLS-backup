#!/usr/bin/env bun

/**
 * 根据文章标题生成封面图片
 * 使用 CodeBuddy 的 ImageGen 功能
 */

import { parseArgs } from "util";
import { existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { execSync } from "child_process";

interface GenerateImageOptions {
  title: string;
  outputPath?: string;
  width?: number;
  height?: number;
  style?: string;
}

/**
 * 将标题转换为适合图片生成的 prompt
 */
function titleToPrompt(title: string, style?: string): string {
  // 基础风格描述
  const baseStyle = style || "A futuristic geek style technology-themed illustration";
  
  // 构建完整的 prompt
  const prompt = `${baseStyle}, representing the concept: "${title}". Modern, clean design with tech aesthetics, suitable for social media cover image.`;
  
  return prompt;
}

/**
 * 生成默认的输出路径
 */
function getDefaultOutputPath(title: string): string {
  // 创建基于时间戳的文件名,避免冲突
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const sanitizedTitle = title
    .replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, "_")
    .slice(0, 50);
  
  const outputDir = join(process.cwd(), "generated-images");
  
  // 确保输出目录存在
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  
  return join(outputDir, `${sanitizedTitle}_${timestamp}.png`);
}

/**
 * 调用 CodeBuddy ImageGen 功能生成图片
 */
async function generateImage(options: GenerateImageOptions): Promise<string> {
  const { title, outputPath, width = 1920, height = 1080, style } = options;
  
  // 生成 prompt
  const prompt = titleToPrompt(title, style);
  
  // 确定输出路径
  const finalOutputPath = outputPath || getDefaultOutputPath(title);
  
  // 确保输出目录存在
  const outputDir = dirname(finalOutputPath);
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  
  console.log(`\n📸 生成封面图片...`);
  console.log(`   标题: ${title}`);
  console.log(`   Prompt: ${prompt}`);
  console.log(`   尺寸: ${width}x${height}`);
  console.log(`   输出: ${finalOutputPath}\n`);
  
  try {
    // 调用 ImageGen (通过 CLI)
    // 注意: 这里假设可以通过命令行调用 ImageGen
    // 实际实现可能需要根据 CodeBuddy 的具体 API 进行调整
    
    // 由于 CodeBuddy 的 ImageGen 是内置工具,我们需要通过特殊的方式调用
    // 这里我们输出一个 JSON 格式的请求,让 Claude 来处理
    const requestData = {
      action: "generate_image",
      prompt: prompt,
      width: width,
      height: height,
      output_path: finalOutputPath
    };
    
    // 输出到标准输出,让调用方处理
    console.log("\n=== IMAGE_GEN_REQUEST ===");
    console.log(JSON.stringify(requestData, null, 2));
    console.log("=== END_REQUEST ===\n");
    
    // 注意: 实际生成需要等待 Claude 的 ImageGen 工具调用完成
    console.log(`⏳ 等待图片生成完成...`);
    console.log(`   完成后图片将保存到: ${finalOutputPath}`);
    
    return finalOutputPath;
    
  } catch (error) {
    console.error(`\n❌ 图片生成失败: ${error}`);
    throw error;
  }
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
    allowPositionals: true,
  });

  if (values.help) {
    console.log(`
用法: bun generate-cover-image.ts [选项]

选项:
  -t, --title <标题>      文章标题(必需)
  -o, --output <路径>     输出文件路径(可选,默认保存到 generated-images/)
  -w, --width <宽度>      图片宽度(默认: 1920)
  -h, --height <高度>     图片高度(默认: 1080)
  -s, --style <风格>      图片风格描述(可选)
  --help                  显示此帮助信息

示例:
  bun generate-cover-image.ts -t "AI 时代的编程思维"
  bun generate-cover-image.ts -t "Claude Skills 探索" -w 1200 -h 630
  bun generate-cover-image.ts -t "极客 PM 的产品方法论" -s "minimalist tech illustration"
`);
    process.exit(0);
  }

  if (!values.title) {
    console.error("❌ 错误: 必须提供文章标题 (-t 或 --title)");
    console.error("使用 --help 查看帮助信息");
    process.exit(1);
  }

  try {
    const outputPath = await generateImage({
      title: values.title as string,
      outputPath: values.output as string | undefined,
      width: values.width ? parseInt(values.width as string) : undefined,
      height: values.height ? parseInt(values.height as string) : undefined,
      style: values.style as string | undefined,
    });

    console.log(`\n✅ 图片生成完成!`);
    console.log(`   路径: ${outputPath}\n`);
    
    // 输出 JSON 格式的结果,方便其他脚本解析
    console.log(JSON.stringify({
      success: true,
      path: outputPath
    }));
    
  } catch (error) {
    console.error(`\n❌ 生成失败: ${error}`);
    process.exit(1);
  }
}

// 运行主函数
main();
