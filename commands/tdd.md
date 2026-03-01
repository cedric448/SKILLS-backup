---
name: tdd
description: 启动测试驱动开发(TDD)工作流,强制先写测试后写实现,确保 80%+ 覆盖率
---

# /tdd - 测试驱动开发命令

严格执行 TDD 方法论: RED → GREEN → REFACTOR

## 用法

```bash
/tdd [功能描述或 Bug 描述]
```

## 功能

此命令会调用 `tdd-guide` agent 执行以下 TDD 循环:

### 1. RED - 先写测试
- 编写覆盖快乐路径的测试
- 编写边界情况的测试
- 编写错误场景的测试
- 运行测试,验证它们**失败**

### 2. GREEN - 最小实现
- 编写刚好足够的代码使测试通过
- 不过度工程化
- 不添加未测试的功能
- 运行测试,验证它们**通过**

### 3. REFACTOR - 优化代码
- 提取重复代码
- 改进命名和结构
- 优化性能
- 每次修改后重新运行测试

### 4. VERIFY - 验证覆盖率
- 检查测试覆盖率(目标: 80%+)
- 识别未覆盖的分支
- 补充缺失的测试

## 示例

```bash
# 新功能开发
/tdd 实现用户注册功能,包含邮箱验证和密码强度检查

# 输出:
# 🧪 TDD 工作流启动
# 
# ## 步骤 1: RED - 编写测试
# 
# 创建测试文件: src/auth/register.test.ts
# 
# ```typescript
# describe('用户注册', () => {
#   it('应该成功注册有效用户', async () => {
#     const user = { email: 'test@example.com', password: 'SecurePass123!' };
#     const result = await registerUser(user);
#     expect(result.success).toBe(true);
#   });
# 
#   it('应该拒绝无效邮箱', async () => {
#     const user = { email: 'invalid', password: 'SecurePass123!' };
#     await expect(registerUser(user)).rejects.toThrow('邮箱格式无效');
#   });
#   // ... 更多测试
# });
# ```
# 
# 运行测试...
# ❌ FAIL: registerUser is not defined
# 
# ✅ 测试失败符合预期 (RED 阶段完成)
# 
# ## 步骤 2: GREEN - 编写实现
# 
# 创建实现文件: src/auth/register.ts
# 
# ```typescript
# export async function registerUser(user: UserInput) {
#   if (!isValidEmail(user.email)) {
#     throw new Error('邮箱格式无效');
#   }
#   // ... 实现代码
# }
# ```
# 
# 运行测试...
# ✅ PASS: All tests passed
# 
# ## 步骤 3: REFACTOR - 优化代码
# [优化建议...]
# 
# ## 步骤 4: VERIFY - 覆盖率报告
# 覆盖率: 85%
# ✅ 达到目标 (80%+)
```

## 何时使用

- ✅ **开发任何新功能** (强制要求)
- ✅ 修复 Bug
- ✅ 重构现有代码
- ✅ 添加新的 API 端点
- ✅ 实现业务逻辑

## TDD 优势

1. **更高的信心** - 每个功能都有测试保护
2. **更好的设计** - 先写测试促进更好的 API 设计
3. **快速反馈** - 立即知道代码是否正确
4. **重构安全** - 有测试保护,重构无惧破坏功能
5. **文档作用** - 测试即文档,展示如何使用代码

## 测试类型

此命令会指导创建:

### 单元测试
- 测试单个函数/方法
- 使用 mock 隔离依赖
- 快速运行 (<100ms)
- 覆盖所有分支

### 集成测试
- 测试多个模块交互
- 数据库操作
- API 端点
- 外部服务集成

### E2E 测试
- 完整用户流程
- 关键业务路径
- 使用 Playwright/Cypress

## 相关命令

- `/review` - 代码审查
- `/plan` - 功能规划
- `/secure` - 安全审查

## 配置

此命令使用以下 agent:
- **tdd-guide** (model: sonnet)
- 工具权限: Read, Write, Edit, Bash, Grep

## 语言支持

### TypeScript/JavaScript
- 框架: Jest / Vitest
- Mock: `jest.fn()` / `vi.fn()`
- 覆盖率: `--coverage` flag

### Python
- 框架: pytest
- Mock: `unittest.mock` / `pytest-mock`
- 覆盖率: `pytest --cov=src`

### Go
- 框架: `testing` 包
- Mock: `testify/mock`
- 覆盖率: `go test -cover`

## 最佳实践

### ✅ 做这些
- **先写测试** - 永远不要跳过这一步
- **小步前进** - 每次只添加一个小功能
- **频繁提交** - 每个 RED-GREEN-REFACTOR 循环后提交
- **保持测试快速** - 单元测试应该在毫秒级运行
- **测试行为** - 测试"做什么",不是"怎么做"

### ❌ 不要做
- **不要跳过 RED** - 必须先看到测试失败
- **不要过度实现** - GREEN 阶段只写通过测试所需的代码
- **不要忽略重构** - 不要让技术债累积
- **不要测试实现细节** - 测试公共接口
- **不要提交失败的测试** - 确保所有测试通过

## TDD 循环详解

```
1. RED: 写一个失败的测试
   ↓
2. GREEN: 写最少代码使测试通过
   ↓
3. REFACTOR: 清理代码,保持测试通过
   ↓
4. REPEAT: 回到步骤1,添加下一个测试
```

## 覆盖率目标

- **80%+ 必需** - 所有新代码
- **100% 目标** - 关键路径(认证、支付、数据验证)
- **不要为覆盖率而覆盖率** - 重点是有意义的测试

## 注意事项

- TDD 可能一开始会慢,但长期看会更快
- 不要跳过任何步骤,严格遵守 RED-GREEN-REFACTOR
- 测试应该快速,如果太慢就需要优化
- 如果难以测试,可能是设计有问题
- 好的测试应该在需求变化时容易修改

## 故障排除

### 测试难以编写
→ 代码可能耦合度太高,考虑重构

### 测试运行太慢
→ 使用 mock 隔离外部依赖

### 测试不稳定(flaky)
→ 检查异步操作,随机数据,时间依赖

### 覆盖率不够
→ 检查分支覆盖,添加边界情况测试

## 成功指标

完成后,应该达到:
- ✅ 所有测试通过
- ✅ 覆盖率 ≥ 80%
- ✅ 快乐路径有测试
- ✅ 边界情况有测试
- ✅ 错误场景有测试
- ✅ 代码可读且可维护
