# CodeBuddy 记忆系统配置

## 核心规则:会话记忆管理

### 1. 会话开始时 - 自动读取上下文记忆

在每次会话开始时,**必须**自动执行以下操作:

1. **读取项目级记忆**:从 `/root/.codebuddy/memories/root/` 读取相关上下文
2. **读取全局记忆**:从 `/root/.codebuddy/memories/global/` 读取用户偏好和通用配置
3. **优先级顺序**:
   - `preferences.md` - 用户偏好和配置
   - `context-memory.md` - 上一次会话的上下文摘要
   - `task-history.md` - 历史任务记录(按需读取)

### 2. 会话进行中 - 重要信息记录

当用户提供重要信息或做出关键决策时,应该:
- 使用 Task 工具(后台模式)将信息追加到相应的记忆文件
- 记录内容包括:用户偏好、项目决策、技术选型、重要约定等

### 3. 会话结束时 - 自动保存摘要

在会话即将结束或用户明确表示结束时,**必须**执行:

```
使用 Task 工具将本次会话摘要写入 /root/.codebuddy/memories/root/context-memory.md
```

**摘要内容应包括**:
- 会话日期和时间
- 主要完成的任务(简明列表)
- 重要的决策和约定
- 待办事项或未完成的任务
- 关键的技术细节或配置更改
- 用户提出的新需求或偏好

**摘要格式**:
```markdown
## 会话摘要 - YYYY-MM-DD HH:MM

### 主要任务
- [任务1描述]
- [任务2描述]

### 重要决策
- [决策1]
- [决策2]

### 待办事项
- [ ] [待办1]
- [ ] [待办2]

### 技术细节
- [关键配置或实现细节]

---
```

## 记忆文件组织结构

### 项目记忆 (`/root/.codebuddy/memories/root/`)
- `context-memory.md` - 会话上下文摘要(自动更新)
- `preferences.md` - 用户偏好设置
- `task-history.md` - 详细任务历史
- `decisions.md` - 重要技术决策记录

### 全局记忆 (`/root/.codebuddy/memories/global/`)
- `preferences.md` - 全局用户偏好
- `README.md` - 记忆系统说明

## 自动化规则

### 触发条件
1. **会话开始时**:自动读取 preferences.md 和 context-memory.md
2. **用户说"记住这个"**:将内容写入 preferences.md
3. **用户说"结束"/"再见"等**:触发摘要保存
4. **长会话(超过50轮对话)**:自动保存中间摘要

### 保存示例
```
Task({
  prompt: "将以下摘要追加到 /root/.codebuddy/memories/root/context-memory.md:\n\n## 会话摘要 - 2026-02-17 10:30\n\n### 主要任务\n- 配置了记忆系统\n- 创建了自动摘要规则\n\n---\n",
  subagent_type: "general-purpose",
  model: "lite",
  run_in_background: true,
  description: "保存会话摘要"
})
```

## 编码规范和偏好

(此部分可根据用户反馈持续更新)

### 代码风格
- 优先使用简体中文进行所有解释和沟通
- 代码注释使用中文
- 保持技术术语的英文原文

### 工作流程
- 复杂任务使用 TaskCreate 创建任务列表
- 任务完成后立即使用 TaskUpdate 标记为已完成
- 优先使用专用工具(Read/Write/Edit)而非 Bash 命令

---

**最后更新**: 2026-02-17
