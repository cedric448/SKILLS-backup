# CodeBuddy Plugin 优化方案

> 基于 Everything Claude Code (ECC) 思路的个性化优化计划
> 
> **创建时间:** 2026-03-01

---

## 📊 当前状态评估

### ✅ 已有资源
- **Rules 体系:** 完整的 common + TypeScript/Python/Go/Swift 规则
- **Skills 库:** 25+ 技能(文档、设计、前端、Office文件处理等)
- **记忆系统:** 基础的会话记忆配置(CODEBUDDY.md)

### ⚠️ 待优化项
- **Agents:** 仅有 1 个 agent (git-auto-manager),需补充核心 agents
- **Commands:** 无快捷命令,需添加常用工作流命令
- **Hooks:** 无自动化触发器,需配置质量检查 hooks
- **记忆持久化:** 记忆文件夹结构未创建

---

## 🎯 优化目标

1. **Agent-First 工作流:** 构建完整的 agent 编排体系
2. **自动化质量保障:** 通过 hooks 实现代码自动检查
3. **快捷命令体系:** 添加高频操作的 slash commands
4. **上下文持久化:** 完善项目记忆和全局记忆系统

---

## 📦 Phase 1: 核心 Agents 构建

### 优先级 P0 (必须立即添加)

#### 1. `planner` - 实现规划 Agent
**用途:** 复杂功能的实现规划
**触发时机:** 用户提出复杂功能需求时自动调用

```markdown
# planner agent
- 输入: 功能需求描述
- 输出: 详细实现计划(PRD、架构设计、任务分解)
- 关键能力: 依赖分析、风险识别、阶段拆解
```

#### 2. `code-reviewer` - 代码审查 Agent
**用途:** 代码质量和可维护性检查
**触发时机:** 代码编写/修改后立即自动调用

```markdown
# code-reviewer agent
- 输入: 修改的代码文件
- 输出: 代码审查报告(CRITICAL/HIGH/MEDIUM问题)
- 关键能力: 代码异味检测、最佳实践验证、安全漏洞扫描
```

#### 3. `tdd-guide` - TDD 引导 Agent
**用途:** 测试驱动开发工作流
**触发时机:** 新功能开发、Bug修复时自动调用

```markdown
# tdd-guide agent
- 输入: 功能需求或 Bug 描述
- 输出: 测试用例 → 实现代码 → 重构建议
- 关键能力: 测试用例生成、覆盖率验证(80%+)
```

#### 4. `security-reviewer` - 安全审查 Agent
**用途:** 安全漏洞检测和修复
**触发时机:** commit 前、处理敏感代码时自动调用

```markdown
# security-reviewer agent
- 输入: 待提交的代码
- 输出: 安全审查报告(OWASP Top 10检查)
- 关键能力: 硬编码密钥检测、注入漏洞扫描、敏感数据泄露检查
```

### 优先级 P1 (重要但可延后)

5. `architect` - 系统架构 Agent
6. `build-error-resolver` - 构建错误修复 Agent
7. `refactor-cleaner` - 重构清理 Agent
8. `doc-updater` - 文档更新 Agent

### 优先级 P2 (按需添加)

9. `database-reviewer` - 数据库审查 Agent (如使用 PostgreSQL)
10. `python-reviewer` - Python 专项审查 Agent (如主要用 Python)
11. `go-reviewer` - Go 专项审查 Agent (如主要用 Go)
12. `e2e-runner` - E2E 测试 Agent (如有 E2E 测试需求)

---

## ⚡ Phase 2: Commands 快捷命令

### 核心命令 (立即添加)

#### `/review` - 一键代码审查
```bash
# 功能: 对当前修改的文件执行完整代码审查
# 调用: code-reviewer agent
# 输出: 审查报告 + 修复建议
```

#### `/plan` - 功能规划
```bash
# 功能: 生成功能实现计划
# 调用: planner agent
# 输出: PRD、架构设计、任务清单
```

#### `/secure` - 安全检查
```bash
# 功能: 执行安全审查
# 调用: security-reviewer agent
# 输出: 安全漏洞报告
```

#### `/tdd` - TDD 工作流
```bash
# 功能: 启动测试驱动开发
# 调用: tdd-guide agent
# 输出: 测试用例 → 实现 → 验证
```

### 辅助命令 (可选)

- `/memory-save` - 手动保存会话记忆
- `/memory-load` - 加载历史记忆
- `/docs` - 生成/更新文档
- `/refactor` - 代码重构建议

---

## 🔗 Phase 3: Hooks 自动化触发

### PostToolUse Hooks (工具执行后触发)

#### 1. `post-edit-format` - 编辑后自动格式化
```yaml
trigger: Edit/Write 工具执行后
action: 
  - 运行语言特定的格式化工具(Prettier/Black/gofmt)
  - 如果格式化失败,回滚修改并提示用户
```

#### 2. `post-edit-lint` - 编辑后自动 Lint
```yaml
trigger: Edit/Write 工具执行后
action:
  - 运行 ESLint/Pylint/golangci-lint
  - 自动修复可修复的问题
  - 报告无法自动修复的问题
```

#### 3. `post-commit-security` - 提交前安全检查
```yaml
trigger: git commit 前
action:
  - 扫描硬编码密钥(使用 gitleaks 或自定义正则)
  - 检查敏感文件(.env, credentials.json)
  - 如果发现问题,阻止提交
```

### PreToolUse Hooks (工具执行前触发)

#### 4. `pre-bash-validate` - Bash 命令安全验证
```yaml
trigger: Bash 工具执行前
action:
  - 检查危险命令(rm -rf /, dd, mkfs 等)
  - 需要用户确认才能执行
```

---

## 💾 Phase 4: 记忆系统完善

### 目录结构创建

```bash
/root/.codebuddy/
├── memories/
│   ├── global/                    # 全局记忆(跨项目)
│   │   ├── preferences.md         # 用户偏好
│   │   ├── coding-patterns.md     # 常用代码模式
│   │   └── tools-config.md        # 工具配置偏好
│   │
│   └── root-project-wb-everything-claude-code/  # 项目级记忆
│       ├── context-memory.md      # 会话上下文摘要
│       ├── preferences.md         # 项目偏好
│       ├── task-history.md        # 任务历史
│       └── decisions.md           # 技术决策记录
```

### 自动化触发规则

#### 会话开始时
```yaml
action: 自动读取
files:
  - /root/.codebuddy/memories/global/preferences.md
  - /root/.codebuddy/memories/{project}/context-memory.md
  - /root/.codebuddy/memories/{project}/preferences.md
```

#### 会话结束时
```yaml
trigger: 用户说"结束"/"再见" 或 超过50轮对话
action: 自动保存会话摘要到 context-memory.md
format:
  - 会话日期时间
  - 主要任务列表
  - 重要决策
  - 待办事项
  - 关键技术细节
```

#### 用户说"记住这个"
```yaml
action: 立即保存到 preferences.md 或 decisions.md
```

---

## 🔌 Phase 5: MCP 集成配置

### 推荐 MCP Servers

#### 1. **Jina MCP** (Web搜索与内容提取)
```json
{
  "mcpServers": {
    "jina": {
      "command": "npx",
      "args": ["-y", "@jina-ai/mcp-server"]
    }
  }
}
```

**用途:**
- Web 搜索和内容抓取
- PDF 提取
- 图片去重
- arXiv 论文搜索

#### 2. **COS MCP** (腾讯云对象存储)
```json
{
  "mcpServers": {
    "cos": {
      "command": "node",
      "args": ["path/to/cos-mcp-server"]
    }
  }
}
```

**用途:**
- 文件上传/下载
- 图片处理(抠图、超分辨率)
- 文档转换(Doc to PDF)

#### 3. **Trends Hub MCP** (热点资讯)
```json
{
  "mcpServers": {
    "trends": {
      "command": "npx",
      "args": ["-y", "@trends-hub/mcp-server"]
    }
  }
}
```

**用途:**
- 获取技术热点(36氪、掘金、InfoQ)
- 跟踪行业动态

---

## 🚀 实施步骤

### Week 1: 核心 Agents
- [ ] 创建 `/root/.codebuddy/agents/` 目录
- [ ] 添加 `planner.md`
- [ ] 添加 `code-reviewer.md`
- [ ] 添加 `tdd-guide.md`
- [ ] 添加 `security-reviewer.md`
- [ ] 测试 agents 编排

### Week 2: Commands & Hooks
- [ ] 创建 `/root/.codebuddy/commands/` 目录
- [ ] 添加核心 commands (`/review`, `/plan`, `/secure`, `/tdd`)
- [ ] 创建 `/root/.codebuddy/hooks/` 目录
- [ ] 配置 PostToolUse hooks (format, lint, security)
- [ ] 测试自动化触发

### Week 3: 记忆系统
- [ ] 创建 `/root/.codebuddy/memories/` 目录结构
- [ ] 初始化 `global/preferences.md`
- [ ] 初始化 `{project}/context-memory.md`
- [ ] 配置自动读取和保存逻辑
- [ ] 测试记忆持久化

### Week 4: MCP 集成
- [ ] 安装 Jina MCP
- [ ] 配置 COS MCP (如需要)
- [ ] 配置 Trends Hub MCP (可选)
- [ ] 测试 MCP 工具调用

---

## 📈 成功指标

- ✅ 所有核心 agents 可正常调用
- ✅ Hooks 自动触发且无误报
- ✅ 记忆系统能正确保存和加载上下文
- ✅ Commands 能快速执行常用操作
- ✅ MCP 工具集成成功且稳定

---

## 🔄 后续迭代

1. **监控 agents 使用频率**,优化高频 agent
2. **收集 hooks 误报**,调整触发阈值
3. **扩展 skills 库**,添加特定领域技能
4. **优化记忆系统**,增加智能上下文检索

---

**最后更新:** 2026-03-01
