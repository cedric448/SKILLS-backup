# AI 封面图片自动生成功能

## 概述

`baoyu-post-to-wechat` 技能现在支持使用 CodeBuddy 内置的 ImageGen 工具自动生成文章封面图片。当发布文章时如果没有找到封面图片,系统可以根据文章标题自动生成一张符合主题的专业封面。

## 特性

- ✅ **智能生成**: 根据文章标题自动生成相关主题的封面图
- ✅ **可定制风格**: 支持自定义图片风格和视觉主题
- ✅ **优化尺寸**: 生成 1200x630 尺寸,完美适配微信公众号
- ✅ **零等待**: 异步生成,不阻塞发布流程
- ✅ **自动回退**: 生成失败时自动提示手动提供封面

## 快速开始

### 1. 启用自动生图

在项目或用户目录创建 EXTEND.md 配置文件:

**项目级** (仅当前项目):
```bash
mkdir -p .baoyu-skills/baoyu-post-to-wechat
vi .baoyu-skills/baoyu-post-to-wechat/EXTEND.md
```

**用户级** (所有项目):
```bash
mkdir -p ~/.baoyu-skills/baoyu-post-to-wechat
vi ~/.baoyu-skills/baoyu-post-to-wechat/EXTEND.md
```

添加以下配置:

```yaml
# 启用 AI 封面生成
auto_generate_cover: 1

# 可选: 自定义图片风格
cover_image_style: A futuristic geek style technology-themed illustration

# 其他配置...
default_theme: default
default_publish_method: api
default_author: 宝玉
```

### 2. 发布文章

正常使用 `wechat-api.ts` 发布文章,如果没有封面,会自动触发生成:

```bash
npx -y bun wechat-api.ts article.md
```

或使用 CLI 参数强制启用:

```bash
npx -y bun wechat-api.ts article.md --auto-generate-cover
```

## 工作流程

当发布文章时,系统按以下顺序查找封面:

```
1. CLI 参数 (--cover)
   ↓ 未提供
2. Frontmatter 字段 (coverImage, cover, image 等)
   ↓ 未找到
3. 默认路径 (imgs/cover.png)
   ↓ 不存在
4. 文章内第一张图片
   ↓ 没有图片
5. 🎨 AI 自动生成 (如果 auto_generate_cover=1)
   ↓ 生成失败
6. ❌ 提示手动提供封面
```

## 配置选项

### EXTEND.md 配置项

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `auto_generate_cover` | `0` 或 `1` | `0` | 是否启用自动生图 |
| `cover_image_style` | 字符串 | `"A futuristic geek style technology-themed illustration"` | 图片风格描述 |

### CLI 参数

```bash
npx -y bun wechat-api.ts article.md --auto-generate-cover
```

使用 `--auto-generate-cover` 参数会覆盖 EXTEND.md 中的配置,强制启用生图功能。

## 风格定制

### 默认风格

默认风格为 **极客/科技主题**,适合技术类文章:

```
A futuristic geek style technology-themed illustration, representing: "[文章标题]". 
Modern, clean design with tech aesthetics, suitable for WeChat Official Account cover image.
```

### 自定义风格示例

**极简风格**:
```yaml
cover_image_style: A minimalist illustration with clean lines and simple shapes
```

**商务风格**:
```yaml
cover_image_style: A professional business-style illustration with modern corporate aesthetics
```

**艺术风格**:
```yaml
cover_image_style: An artistic illustration with vibrant colors and creative composition
```

**扁平化设计**:
```yaml
cover_image_style: A flat design illustration with bold colors and geometric shapes
```

## 生成过程示例

```
🎨 正在生成封面图片...
   标题: Claude Skills 完全指南
   Prompt: A futuristic geek style technology-themed illustration, representing: "Claude Skills 完全指南". Modern, clean design with tech aesthetics, suitable for WeChat Official Account cover image.
   尺寸: 1200x630
   
⏳ 等待图片生成完成...

✅ 封面生成完成!
   路径: generated-images/claude-skills-guide_2026-02-27T15-30-00.png

[wechat-api] Uploading cover: generated-images/claude-skills-guide_2026-02-27T15-30-00.png
[wechat-api] Publishing to draft...

✓ Draft saved to WeChat Official Account
• media_id: xxx
```

## 注意事项

### 生成时间

- 图片生成需要 10-30 秒
- 生成过程中会显示进度提示
- 不会阻塞其他操作

### 图片质量

- 分辨率: 1200x630 像素
- 格式: PNG
- 优化: 适合微信公众号展示

### 存储位置

生成的图片保存在项目的 `generated-images/` 目录:

```
generated-images/
├── article-title-1_2026-02-27T15-30-00.png
├── article-title-2_2026-02-27T16-45-00.png
└── ...
```

文件命名规则: `[标题简化]_[时间戳].png`

### 失败处理

如果 AI 生成失败:

1. 系统会显示错误信息
2. 回退到手动模式
3. 提示用户提供封面图片
4. 不会影响文章的其他部分

## 技术实现

### 脚本

- `scripts/image-gen-helper.ts` - 图片生成辅助工具
- `scripts/generate-cover-image.ts` - 封面生成脚本(备用)

### 集成方式

生图功能直接集成到 `wechat-api.ts` 的发布流程中:

```typescript
// Step 4: 检查封面
if (!coverPath && autoGenerateCover) {
  // 调用 ImageGen
  const generatedCover = await generateCoverImage(title, style);
  coverPath = generatedCover;
}
```

### 依赖

- CodeBuddy ImageGen 工具(内置)
- Bun 运行时
- TypeScript 支持

## 常见问题

### Q: 生成的图片不符合预期怎么办?

A: 可以通过以下方式调整:
1. 修改 `cover_image_style` 使用更具体的风格描述
2. 在标题中包含更多视觉提示词
3. 手动提供封面图片覆盖自动生成

### Q: 如何禁用自动生图?

A: 设置 `auto_generate_cover: 0` 或删除该配置项

### Q: 生成的图片在哪里?

A: 在项目根目录的 `generated-images/` 文件夹中

### Q: 可以手动调用生图功能吗?

A: 可以,使用辅助脚本:

```bash
npx -y bun scripts/image-gen-helper.ts -t "文章标题" -o cover.png
```

### Q: 支持什么图片格式?

A: 目前生成 PNG 格式,这是微信公众号推荐的格式

## 更新日志

### v1.1.0 (2026-02-27)

- ✨ 新增 AI 封面图片自动生成功能
- ✨ 新增 `auto_generate_cover` 配置项
- ✨ 新增 `cover_image_style` 风格定制
- ✨ 新增 `--auto-generate-cover` CLI 参数
- 📝 更新 SKILL.md 文档
- 🔧 优化封面查找流程

## 贡献

欢迎提交 Issue 和 PR 来改进这个功能!

## 许可证

与 `baoyu-post-to-wechat` 技能保持一致。
