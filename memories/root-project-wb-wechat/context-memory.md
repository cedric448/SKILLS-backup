# wechat-rss-pusher 项目记忆

## 会话摘要 - 2026-02-17

### 项目完成状态

**项目**: wechat-rss-pusher - 微信公众号RSS推送系统  
**版本**: v1.0.1  
**状态**: ✅ 生产就绪

### 完成的主要任务

1. **代码重构**（阶段1-3）
   - 安全性和健壮性改进（SQL注入防护、异常处理）
   - 代码结构重构（常量管理、时间段逻辑、调度器分离）
   - 可观测性和监控（日志、性能监控、健康检查）
   - 70项测试100%通过

2. **部署方案**
   - systemd服务部署（生产环境）
   - Docker容器部署（开发测试）
   - 一键部署脚本（deploy.sh, docker-deploy.sh）
   - Makefile简化命令

3. **端到端测试**
   - 22:02定时任务测试（验证调度精度）
   - 22:06端到端测试（验证完整推送流程）
   - 企业微信推送成功验证
   - LLM内容筛选功能验证

4. **Bug修复**（v1.0.1）
   - 修复文章标记问题（`a.get('id')` → `a.get('article_id')`）
   - 恢复生产定时配置（每天9/13/20点）
   - 详细修复报告：BUGFIX_REPORT.md

5. **文档完善**
   - README.md（项目说明）
   - DEPLOYMENT_GUIDE.md（systemd部署）
   - DOCKER_DEPLOYMENT.md（Docker部署）
   - VALIDATION_REPORT.md（70项测试报告）
   - SERVICE_VALIDATION_REPORT.md（服务验证）
   - BUGFIX_REPORT.md（Bug修复报告）
   - DOCKER_SUMMARY.md（Docker总结）
   - TECHNICAL_SUMMARY.md（技术实现总结）

### 技术架构

**核心组件**:
- Python 3.11 + Pydantic + Loguru + APScheduler
- SQLite数据库（articles.db）
- 双服务架构（scheduler + API server）
- systemd + Docker双部署方案

**关键功能**:
- 定时推送（Cron：0 9,13,20 * * *）
- 时间段过滤（18:00-9:00, 9:00-13:00, 13:00-20:00）
- LLM内容筛选（AI、创业、投资等主题）
- 分批推送（每批20条，间隔2秒）
- 完整监控（日志、性能、健康检查）

### 部署信息

**生产配置**:
```bash
# 定时规则
CRON_EXPRESSION=0 9,13,20 * * *

# 企业微信Webhook
WECHAT_WORK_WEBHOOK=https://qyapi.weixin.qq.com/...

# wewe-rss服务
WEWE_RSS_BASE_URL=http://0.0.0.0:4000

# 内容筛选
ENABLE_CONTENT_FILTER=true
FILTER_TOPICS=AI、人工智能、创业、融资、投资
```

**服务管理**:
```bash
# systemd
bash deploy.sh [install|start|stop|restart|status|logs]

# Docker
bash docker-deploy.sh [setup|build|up|down|status|health]
# 或
make [setup|build|up|down|status|health]
```

### 测试结果

**功能测试**: 70/70项通过（100%）
**端到端测试**: ✅ 成功
- 定时精度：秒级（22:06:00.001）
- 推送成功：2篇文章到企业微信
- LLM筛选：5篇筛选出2篇（40%通过率）
- 总耗时：36.967秒

**性能指标**:
- RSS更新：1.0s
- RSS获取：0.01s
- 数据库查询：0.001s
- LLM筛选：~7s/篇
- 企业微信推送：0.2s
- 内存占用：~30MB（systemd）、~100MB（Docker）

### 下次执行时间

```
当前定时：每天9:00、13:00、20:00
下次执行：2026-02-18 09:00:00
```

### 验证清单（明天9:00后）

- [ ] 验证推送成功（企业微信收到消息）
- [ ] 验证标记正确（日志显示 N/N 而非 0/N）
- [ ] 检查push_logs表记录
- [ ] 确认articles表is_pushed=1

### 已知问题

无严重问题。v1.0.1已修复文章标记Bug。

### 优化建议

1. **性能优化**：LLM筛选改为并行处理（35s → 7s）
2. **数据库优化**：添加索引，定期VACUUM
3. **监控告警**：集成Prometheus + Grafana
4. **自动化测试**：添加单元测试和集成测试

---

记录时间：2026-02-17 22:15

## 会话摘要 - 2026-02-18 01:15

### 主要任务
- ✅ 实现LLM筛选并行优化
- ✅ 测试并行性能提升
- ✅ 优化并发参数（线程数和超时时间）
- ✅ 生成优化报告文档

### 技术实现
1. **并行化改造**:
   - 在 `src/content_filter.py` 中引入 `ThreadPoolExecutor`
   - 重写 `filter_articles()` 方法支持并行处理
   - 添加 `_check_article_relevance()` 辅助方法

2. **参数优化**:
   - `max_workers=5` (从10降到5，避免API超时)
   - `api_timeout=60` (从30秒增加到60秒)

3. **性能测试**:
   - 创建 `test_parallel_performance.py` 测试脚本
   - 对比串行vs并行性能
   - 测试结果：速度提升1.09x (约9%)

### 重要发现
1. **性能提升有限**: 仅1.09x，远低于理论值
   - 原因：LLM API本身响应慢（平均6秒/篇）
   - 瓶颈在API服务端，不在客户端
   - 并发数过高会导致超时

2. **优化效果评估**:
   - 20篇文章：从130秒降到120秒
   - 50篇预计：从326秒降到300秒
   - 节省时间约8-9%

3. **未来优化方向**:
   - 批量API调用（预计可提升5-10倍）
   - 本地LLM部署
   - 混合策略（规则+LLM）

### 生成的文档
- `PARALLEL_OPTIMIZATION_REPORT.md` - 完整优化报告
- `test_parallel_performance.py` - 性能测试脚本

### 技术决策
- 保持 max_workers=5 和 timeout=60秒的配置
- 当前优化对日常使用（每天3次推送，每次20-50篇）已足够
- 批量API优化作为未来可选项

---

记录时间：2026-02-18 01:15

## 会话摘要 - 2026-02-18 09:15

### 主要任务
- ✅ 诊断定时任务未推送问题
- ✅ 修复时间段逻辑错误
- ✅ 重启服务并验证修复效果
- ✅ 生成完整问题修复报告

### 问题诊断

**用户反馈**: "定时任务到了时间，并没发送hook通知"

**实际情况**:
1. 服务正常运行 ✅
2. 定时任务按时触发（09:00）✅
3. 数据库有56篇未推送文章 ✅
4. 系统判断"无未推送文章"❌

**根本原因**: 时间段逻辑错误

### 问题分析

时间段计算逻辑严重错误：

| 推送时间 | 错误的 start_time | 正确的 start_time | 后果 |
|---------|-----------------|------------------|-----|
| 09:00 | 今天 09:00 | 昨天 20:00 | 漏掉昨晚20:00-今早09:00的所有文章 |
| 13:00 | 今天 13:00 | 今天 09:00 | 漏掉今早09:00-13:00的所有文章 |
| 20:00 | 今天 18:00 | 今天 13:00 | 从错误时间点开始筛选 |

**实际案例**:
- 数据库文章时间: `2026-02-17 20:00:00`
- 错误的筛选条件: `published_at >= 2026-02-18 09:00:00`
- 结果: 0篇文章符合条件 ❌

### 修复方案

**修改文件**: `src/time_slot_manager.py`

**核心修改**:
```python
# 修改前（错误）
start_time=now.replace(hour=9, minute=0, ...)  # 今天9:00

# 修改后（正确）
prev_day = now - timedelta(days=1)
start_time=prev_day.replace(hour=20, minute=0, ...)  # 昨天20:00
```

**修改的时间段映射**:
- 早间档(09:00): start_time = 昨天20:00 ✅
- 下午档(13:00): start_time = 今天09:00 ✅
- 晚间档(20:00): start_time = 今天13:00 ✅

**同步修改**: `src/constants.py`
- 更新 `TIME_SLOT_AFTERNOON` 从 "13:00-18:00" 到 "13:00-20:00"

### 验证结果

**修复前**:
```
筛选时间: 2026-02-18 09:00 之后的文章
没有新文章需要推送 ❌
```

**修复后**:
```
筛选时间: 2026-02-17 20:00 之后的文章 ✅
发现 5 篇未推送文章
筛选完成: 1/5 篇文章符合条件
✅ 成功推送 1 篇文章
```

**数据库验证**:
- 修复前: 56篇未推送
- 修复后: 55篇未推送，1篇已推送 ✅

**推送文章**: "特斯拉Cybercab今年4月投产；长安汽车董事长：智能汽车正在学会"思考"丨汽车交通日报"

### 生成的文档

- `ISSUE_FIX_REPORT.md` - 完整问题修复报告（含问题分析、修复方案、验证结果、预防措施）

### 技术要点

1. **时间逻辑复杂性**: 跨天的时间段计算需要特别注意
2. **配置一致性**: 代码常量必须与cron配置保持一致
3. **测试覆盖**: 时间逻辑必须有充分的单元测试
4. **可观测性**: 关键业务逻辑需要详细日志

### 后续行动

**短期**:
- [ ] 添加时间段逻辑的单元测试
- [ ] 添加推送流程的集成测试
- [ ] 检查历史推送记录

**中期**:
- [ ] 实施监控和告警机制
- [ ] 优化LLM超时处理
- [ ] 添加推送统计功能

### 服务状态

- ✅ 服务正常运行
- ✅ 问题已修复并验证
- ✅ 下次推送: 2026-02-18 13:00

---

记录时间：2026-02-18 09:15

## 会话摘要 - 2026-02-18 21:35

### 主要任务
- ✅ 整理 `/root` 下的临时文件到项目目录
- ✅ 移动调试脚本到 `scripts/` 目录
- ✅ 移动工具脚本到 `tools/` 目录
- ✅ 清理重复的data目录
- ✅ 创建整理文档和说明

### 问题背景

用户之前在 `/root` 下单独开了session工作，创建了：
- `/root/data/` - 包含旧数据库(30条记录)
- `/root/*.py` - 13个Python调试脚本

实际项目路径应该在 `/root/project-wb/wechat/`

### 整理方案

**移动的文件**:

1. **调试脚本** → `/root/project-wb/wechat/wechat-rss-pusher/scripts/`
   - check_articles.py
   - check_rss_articles.py
   - check_rss.py
   - check_today_articles.py
   - manual_push.py
   - push_13pm.py
   - push_13pm_articles.py
   - push_by_publish_time.py (最完整)
   - fix_timezone_and_push.py
   - fix_timezone_in_db.py

2. **工具脚本** → `/root/project-wb/wechat/tools/`
   - convert_to_html.py
   - md_to_pdf.py
   - md_to_pdf_playwright.py

3. **备份数据** → `/root/project-wb/wechat/backup/`
   - data-old-20260218/ (旧的/root/data，30条记录)
   - data-empty-20260218/ (空的data目录，0条记录)

### 数据库说明

**实际使用的数据库**: `/root/project-wb/wechat/wechat-rss-pusher/data/articles.db`
- 记录数: 56条
- 已推送: 45条
- 状态: ✅ 正常使用

**已移除的数据库**:
- `/root/data/articles.db` (30条，旧数据) → 已备份
- `/root/project-wb/wechat/data/articles.db` (0条，空数据) → 已备份

### 整理结果

**清理完成**:
- ✅ `/root/` 下的Python脚本全部移走
- ✅ `/root/data/` 已移至备份
- ✅ 重复的data目录已清理
- ✅ 项目结构规范化

**新建目录**:
- `wechat-rss-pusher/scripts/` - 调试运维脚本
- `tools/` - 通用工具脚本
- `backup/` - 备份数据

**生成文档**:
- `FILE_CONSOLIDATION_REPORT.md` - 完整整理报告
- `scripts/README.md` - 脚本使用说明

### 推荐的脚本

**日常使用**:
- `scripts/check_articles.py` - 检查待推送文章
- `scripts/push_by_publish_time.py` - 最完整的推送测试脚本
- `scripts/manual_push.py` - 手动推送

**故障排查**:
- `scripts/check_rss.py` - 检查RSS源
- `scripts/check_today_articles.py` - 检查今天的文章

### 注意事项

1. **工作路径**: 始终在项目目录下工作
   ```bash
   cd /root/project-wb/wechat/wechat-rss-pusher
   ```

2. **脚本使用**: 
   ```bash
   python3 scripts/xxx.py
   ```

3. **备份清理**: backup目录中的旧数据可以安全删除

### 项目结构

```
/root/project-wb/wechat/
├── wechat-rss-pusher/
│   ├── data/              # 实际使用的数据库
│   ├── scripts/           # 调试脚本 [新增]
│   └── ...
├── tools/                 # 工具脚本 [新增]
├── backup/                # 备份 [新增]
└── *.md                   # 文档
```

---

记录时间：2026-02-18 21:35
