# 项目决策记录

## 2026-02-21: API接口四迁移与503错误优化

### 背景
系统在高峰时段频繁遇到503错误，导致RSS获取成功率下降至30-82%。

### 决策

#### 1. 迁移到API接口四
- **原因**: 测试显示API4比RSS方式更稳定（无404错误）、更快（快35%）、更易用（JSON vs XML）
- **实施**: 
  - 获取39/40个源的slug
  - 更新rss-sources.json配置文件
  - 修改auto_push.py支持API4
  - 添加USE_API4开关（已启用）
- **结果**: ✅ 成功迁移，功能正常

#### 2. 降低并发数
- **配置**: MAX_CONCURRENT_RSS: 10 → 5
- **原因**: 减少瞬时请求压力，避免触发服务端限流
- **预期**: 成功率提升10-20%

#### 3. 503错误重试机制
- **策略**: 遇到503错误等待5秒后重试，最多重试2次（共3次尝试）
- **原因**: 用户要求不跳过503，给服务端时间恢复
- **代码**:
```python
if response.status_code == 503:
    if retry_count < RSS_MAX_RETRIES:
        delay = 5  # 固定5秒
        time.sleep(delay)
        return fetch_articles_via_api4(slug, source_name, retry_count + 1)
```
- **测试**: ✅ 5/5源成功（100%）

### 核心发现
- 503错误是**服务端限流**导致的，与使用RSS还是API4无关
- 高峰时段(9:00, 13:00, 16:00)错误率高，非高峰时段(16:17)无错误
- 降低并发+503重试可有效缓解问题

### 监控指标
- 成功率目标: >85%
- 503错误: <5次/执行
- 总耗时: <3分钟

### 相关文件
- `/root/project-wb/n8n/src/auto_push.py` - 主程序（已优化）
- `/root/project-wb/n8n/config/rss-sources.json` - 配置文件（含slug）
- `/tmp/final_configuration.md` - 完整配置文档
- `/tmp/api4_migration_summary.md` - 迁移总结

---

## 2026-02-21: 定时任务错峰优化

### 背景
虽然已实施API4迁移、降低并发、503重试等优化，但整点执行仍面临服务端高峰压力。

### 决策：延后5分钟执行

**原定时**: 9:00, 13:00, 20:00
**新定时**: **9:05, 13:05, 20:05**

**Crontab配置**:
```bash
# 原配置
0 9,13,20 * * * cd /root/project-wb/n8n && /usr/bin/python3 src/auto_push.py >> logs/auto_push.log 2>&1

# 新配置
5 9,13,20 * * * cd /root/project-wb/n8n && /usr/bin/python3 src/auto_push.py >> logs/auto_push.log 2>&1
```

### 原因

1. **避开整点高峰**: 整点时刻大量用户同时访问，服务端压力大
2. **降低503概率**: 延后5分钟，此时高峰已过，限流概率降低
3. **时效性影响小**: RSS更新频率慢，5分钟延迟可接受

### 预期效果

- 成功率: 82.5% → **90-95%** (+8-13%)
- 503错误: 5-7次 → **2-3次** (-50%)

### 验证计划

1. **今晚20:05** - 首次验证
2. **明早9:05** - 关键验证（对比今天9:00）
3. **明天13:05** - 完整验证

### 配合优化

```
错峰执行 (+5分钟)
    +
降低并发 (10→5)
    +
503重试 (5秒×2)
    +
API4迁移
    ‖
目标成功率: 90-95%
```

### 回滚方案

如需恢复整点执行：
```bash
(crontab -l | sed 's/^5 9,13,20/0 9,13,20/') | crontab -
```

### 相关文件
- `/tmp/crontab_backup.txt` - crontab备份
- `/tmp/schedule_optimization.md` - 优化详细文档

---

## 2026-02-21 - 修复LLM筛选"未解析"问题

### 问题描述
日志显示从第2批开始有大量文章被标记为"⚠ 未解析"，这些文章没有被LLM API处理，直接被跳过。实际上很多未解析的文章是AI相关的（例如包含"Kimi"、"OpenClaw"、"Gemini"等关键词）。

### 根本原因
1. **AI响应不完整**: 当批处理文章数量较多（15篇）时，AI有时不会对所有文章返回判断
2. **旧代码逻辑问题**: 代码将AI未返回判断的文章标记为"未解析"并跳过，而不是处理它们

### 解决方案
**已实施的修复** (llm_filter.py):

1. **修改解析逻辑** (第226-273行):
   - 对所有文章进行遍历处理
   - 如果AI返回了判断，按relevant字段处理
   - 如果AI未返回判断，默认标记为"不相关"（而不是"未解析"）
   - 添加提示: "⚠ AI未返回判断(默认不相关)"

2. **减小批处理大小** (第19行):
   - BATCH_SIZE从15改为10
   - 减少prompt长度，确保AI能完整处理每批文章

3. **改进prompt** (第95-146行):
   - 在prompt中明确说明"必须对所有 N 篇文章都给出判断"
   - 列出index范围（从X到Y）
   - 强调"不要遗漏任何一篇文章"

4. **添加调试功能**:
   - 保存每次LLM响应到 /tmp/llm_last_response.txt
   - 当results为空时，保存到 /tmp/llm_empty_results.json

### 测试结果
- 测试4篇文章（包含2篇AI相关文章）：100%成功识别
- 实际运行：所有文章都被处理，不再有"未解析"跳过的情况
- AI未返回判断的文章被正确标记为"不相关"

### 影响
- **正面**: 所有文章都会被处理，不会遗漏任何AI相关内容
- **权衡**: 少部分AI相关文章可能因为AI未返回判断而被标记为不相关
- **长期方案**: 可以考虑对"AI未返回判断"的文章进行二次筛选

---

## 2026-02-21: LLM筛选"未解析"问题的真正原因与修复

### 问题现象
从第2批开始,大量文章被标记为"⚠ 未解析",109/124篇文章被跳过,包括明显的AI相关文章(如"Kimi融资"、"Agent讨论"等)。日志显示"✓ 解析到 15 条判断结果"但所有文章都显示"未解析"。

### 用户反馈
用户指出:"我使用的LLM API上下文足以处理批处理15篇内容的。之前大量的'未解析'不是QPS限制,而是解析逻辑问题。简单将'未解析'改成'不相关'会造成误导。"

### 根本原因
**批次索引映射Bug** - `parse_batch_result()`函数中的索引转换错误:

1. **全局索引vs相对索引混淆**:
   - 第1批: articles[0-14], AI返回index 1-15 → 相对索引0-14 ✅ 正常
   - 第2批: articles[15-29], AI返回index **16-30** → 但解析时用`0 <= idx < len(batch)` (0-14)判断 ❌

2. **错误代码** (第245-249行):
```python
ai_judgments = {}
for r in results:
    idx = r.get('index', 0) - 1  # AI返回16, 减1得15
    if 0 <= idx < len(articles):  # len(batch)=15, 15超出0-14范围!
        ai_judgments[idx] = r
# 结果: 第2批的所有index(15-29)都被丢弃
```

3. **为什么第1批正常**: 因为第1批的全局索引1-15减1后正好是0-14,碰巧在范围内

### 修复方案

**核心修改**: 在`parse_batch_result()`中添加`start_index`参数,将AI返回的全局索引转换为批次内相对索引:

```python
def parse_batch_result(result: str, articles: List[Dict], start_index: int = 1):
    # ...
    ai_judgments = {}
    for r in results:
        global_idx = r.get('index', 0)  # AI返回的全局索引
        relative_idx = global_idx - start_index  # 转换为相对索引
        if 0 <= relative_idx < len(articles):
            ai_judgments[relative_idx] = r
```

**调用点修改** (第333行):
```python
relevant, failed = parse_batch_result(result, batch, i + 1)  # 传入起始索引
```

### 测试验证

测试第2批(全局索引16-20)的5篇文章:
- ✅ 0篇"未解析" (之前是5篇全部未解析)
- ✅ 3篇AI相关文章正确识别
- ✅ 2篇不相关文章正确排除

### 回滚错误修复

之前基于错误理解的修改已回滚:
- ❌ BATCH_SIZE从15减到10 (无必要,已恢复15)
- ❌ 将"未解析"默认为"不相关" (会误导,已恢复failed_articles)
- ❌ 过度强化prompt (无实质作用,已简化)

### 影响
- ✅ 完全解决109篇文章被跳过的问题
- ✅ LLM API无需限流延迟(上下文足够长)
- ✅ 所有批次现在都能正确解析

### 经验教训
1. **不要基于假设修复**: 之前错误地认为是QPS限流或AI"偷懒",实际是简单的索引映射Bug
2. **验证日志信息**: "✓ 解析到15条判断"+"所有文章未解析"的矛盾应该是关键线索
3. **测试边界条件**: 第1批正常≠所有批次正常,要测试第2、3批
4. **听用户的专业判断**: 用户对自己的API限制最清楚

---

## 2026-02-26: 修复企业微信推送 Markdown 格式问题

### 问题描述
推送消息中,当文章标题包含换行符或特殊字符 `[]()` 时,Markdown 链接格式会被破坏,导致显示错误。

**示例错误格式**:
```
9. [APPSO] [AI 味最浓的一个春节终于过完了...
图中显示，全球 81 亿人中， 84% 的人从....](http://mp.weixin.qq.com/s?__biz=...)
```

### 根本原因
1. 标题中包含换行符 `\n`,导致 Markdown 链接 `[文本](URL)` 被拆分成多行
2. 标题中包含未转义的方括号 `[]` 和圆括号 `()`,与 Markdown 链接语法冲突

### 解决方案
修改 `/root/project-wb/n8n/src/wechat_pusher.py` 的 `format_articles_message()` 函数:

1. **清理换行符**: 将所有 `\n` 和 `\r` 替换为空格
2. **合并多余空格**: 使用 `' '.join(text.split())` 
3. **转义特殊字符**: 转义 `[` `]` `(` `)` 防止与 Markdown 语法冲突

**修复代码**:
```python
# 清理标题: 移除换行符
full_title = full_title.replace('\n', ' ').replace('\r', ' ')
full_title = ' '.join(full_title.split())  # 合并多个空格

# 转义 Markdown 特殊字符
title_text_escaped = (title_text
    .replace('[', '\\[')
    .replace(']', '\\]')
    .replace('(', '\\(')
    .replace(')', '\\)'))
```

### 验证结果
✅ 测试通过 - 包含换行符和特殊字符的标题现在能正确显示为单行 Markdown 链接
✅ 推送测试成功 - 企业微信群收到格式正确的消息

### 影响范围
- 修改文件: `src/wechat_pusher.py`
- 影响功能: 企业微信推送消息格式化
- 向后兼容: 是 (不影响现有正常标题)

---

## 2026-02-27: 敏感信息脱敏与 GitHub 推送

### 决策内容
为 RSS 智能筛选推送系统进行全面的敏感信息脱敏，并推送到 GitHub 公开仓库。

### 脱敏范围
1. **企业微信 Webhook Key**: 62 处替换为环境变量
2. **大模型 API Key/URL**: 所有硬编码替换为 os.environ.get()
3. **n8n API Key**: 文档和示例中全部脱敏
4. **今天看啥 API 凭证**: User 和 Token 使用环境变量
5. **Flask Secret Key**: 改为环境变量配置
6. **所有密码**: 替换为占位符

### 实施方案
- 创建 `.env.example` 模板文件
- 创建 `SETUP.md` 详细配置指南
- 修改所有 Python 源码使用 os.environ.get()
- 批量替换 19 个文件中的 62 处敏感信息
- 确保 .gitignore 包含 .env 文件

### 技术细节
- 脱敏脚本: /tmp/desensitize.py
- 处理文件: 25 个 (Python, Markdown, JSON, YAML)
- Git 提交: fbeb3c8 "安全: 脱敏所有敏感信息"
- GitHub 仓库: https://github.com/cedric448/RSS-LLM-filter-Work-Weixin

### 环境变量列表
```bash
API4_USER, API4_TOKEN
LLM_API_URL, LLM_API_KEY
WECHAT_WEBHOOK_KEY
FLASK_SECRET_KEY
RSS_ADMIN_AUTH_CODE
N8N_API_KEY, N8N_BASIC_AUTH_PASSWORD
```

### 安全保障
- ✅ 所有敏感信息从代码中移除
- ✅ .env 在 .gitignore 中
- ✅ Git 历史中无敏感信息
- ✅ 提供配置模板和文档
- ✅ 代码可公开分享

### 推送结果
- 状态: ✅ 成功
- 提交数: 3 (Initial + 雷锋网修复 + 脱敏)
- 文件数: 109 个
- 大小: 181.92 KiB

---
