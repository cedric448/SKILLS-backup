# 全局用户偏好

> 此文件存储跨所有项目的用户偏好和配置

**最后更新:** 2026-03-01

---

## 通用偏好

### 语言和沟通
- **主要语言:** 简体中文
- **代码注释语言:** 简体中文
- **技术术语:** 保持英文原文

### 编码风格
- **不可变性原则:** 始终创建新对象,永不修改现有对象
- **文件大小:** 优先小文件 (200-400行,最大800行)
- **函数大小:** 小型函数 (<50行)
- **嵌套深度:** 最多 4 层

### 工作流程
- **复杂任务:** 使用 TaskCreate 创建任务列表
- **任务完成:** 立即使用 TaskUpdate 标记为完成
- **工具优先级:** 优先使用专用工具(Read/Write/Edit)而非 Bash

---

## 技术栈偏好

### 前端
- **框架:** React / Next.js
- **样式:** Tailwind CSS
- **类型:** TypeScript
- **状态管理:** Zustand / React Context
- **UI 组件:** shadcn/ui

### 后端
- **语言:** TypeScript (Node.js) / Python / Go
- **API:** RESTful / GraphQL
- **数据库:** PostgreSQL / Supabase
- **ORM:** Prisma / Drizzle

### 工具链
- **包管理器:** pnpm (Node.js) / pip (Python) / go mod (Go)
- **测试:** Jest / Vitest / pytest / go test
- **Lint:** ESLint / Pylint / golangci-lint
- **格式化:** Prettier / Black / gofmt

---

## Agent 偏好

### 使用频率
- **高频使用:**
  - `code-reviewer` - 每次代码修改后
  - `tdd-guide` - 新功能开发时
  - `planner` - 复杂功能规划时

- **按需使用:**
  - `security-reviewer` - 提交前、敏感代码
  - `architect` - 架构决策时

### Agent 配置
- **并行执行:** 优先使用并行 agents 处理独立任务
- **模型选择:** 
  - 复杂任务: opus
  - 日常任务: sonnet
  - 轻量任务: haiku

---

## 安全偏好

- **密钥管理:** 使用环境变量,永不硬编码
- **密码哈希:** bcrypt (rounds=12) 或 argon2
- **HTTPS:** 生产环境强制使用
- **CORS:** 严格白名单配置
- **速率限制:** 所有公共 API 端点

---

## 测试偏好

- **最低覆盖率:** 80%
- **TDD 方法论:** RED → GREEN → REFACTOR
- **测试类型:** 单元测试 + 集成测试 + E2E 测试
- **Mock 策略:** 只 mock 外部依赖,不 mock 业务逻辑

---

## Git 工作流

- **提交格式:** Conventional Commits
- **提交频率:** 小而频繁的提交
- **分支策略:** feature/* → develop → main
- **PR 要求:** 详细描述 + 测试计划 + 覆盖率报告

---

## 其他偏好

### 文档
- **README:** 项目都应有清晰的 README
- **API 文档:** 使用 OpenAPI/Swagger
- **代码注释:** 只注释"为什么",不注释"是什么"

### 性能
- **优化时机:** 先让代码工作,后优化
- **性能指标:** FCP < 1.8s, LCP < 2.5s, TTI < 3.8s
- **数据库:** 查询优化 > 硬件升级

---

**注意:** 此文件会根据实际使用情况持续更新。
