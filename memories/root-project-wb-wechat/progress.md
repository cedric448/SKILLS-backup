# 微信RSS推送系统 - 项目进度记录

## 项目概述
在 /root/project-wb/wechat/wechat-rss-pusher 创建了微信公众号RSS订阅推送系统

## 技术栈
- **后端框架**: Python
- **数据库**: SQLite
- **RSS处理**: wewe-rss
- **推送服务**: 企业微信机器人

## 核心功能
1. RSS抓取 - 从RSS源获取最新内容
2. 去重存储 - 避免重复推送相同文章
3. 企业微信推送 - 通过机器人推送到企业微信
4. 定时任务 - 周期性执行RSS抓取和推送
5. API服务器 - 提供RESTful接口管理订阅和查看文章

## 配置信息
- **wewe-rss地址**: http://0.0.0.0:4000
- **API服务器**: http://0.0.0.0:8080
- **API Token**: URPPoRIwST7-7Xd9UQn9bD-8a9cGrIYfB9fcgNG8huw
- **数据库路径**: ./data/articles.db

## 使用命令
```bash
# 启动API服务器
python main.py server

# 启动定时任务
python main.py run

# 立即执行一次
python main.py once
```

## API接口特性
- 支持Token鉴权（Header或URL参数）
- RESTful设计
- 完整的文章和订阅管理接口

## 项目状态
- ✅ API服务器已成功启动
- ✅ API接口测试通过
- API Token验证工作正常

## WeWe-RSS 公网访问配置完成 (2026-02-17)

### 服务信息
- WeWe-RSS服务: http://43.132.153.123:4000
- Web管理界面: http://43.132.153.123:4000/dash  
- API推送服务: http://43.132.153.123:8080
- 服务器公网IP: 43.132.153.123

### 配置要点
1. HOST已设置为0.0.0.0，监听所有网络接口
2. SERVER_ORIGIN_URL设置为公网地址
3. 防火墙策略为ACCEPT，端口已开放
4. RSS地址中已正确注入公网IP

### 访问方式
- 管理界面: http://43.132.153.123:4000/dash
- RSS订阅: http://43.132.153.123:4000/feeds/all.rss
- API接口: http://43.132.153.123:8080/api/*

### 配置文件
- WeWe-RSS配置: /root/project-wb/wechat/wewe-rss/apps/server/.env
- 推送服务配置: /root/project-wb/wechat/wechat-rss-pusher/.env
- 公网访问文档: /root/project-wb/wechat/PUBLIC_ACCESS.md

---
**记录时间**: 2026-02-17
**更新者**: team-lead

## 会话摘要 - 2026-02-17 17:30-17:51

### 主要任务完成
- ✅ 配置定时推送任务为每天9点/13点/18点
- ✅ 实现基于大模型的智能内容筛选功能
- ✅ 测试完整推送流程并验证筛选效果
- ✅ 生成完整的测试报告和使用文档

### 重要决策
- 使用大模型语义理解而非关键词匹配进行内容筛选
- 集成本地AI服务API (http://43.132.153.123/agent)
- 筛选主题:AI、人工智能、创业、融资、投资
- 推送消息格式:序号. [公众号] 标题 - 时间

### 技术实现详情
- 创建 content_filter.py 模块,实现大模型调用和内容筛选
- 修复UTF-8编码问题 (response.encoding = 'utf-8')
- 修复API调用问题 (print: True)
- 更新 wechat_pusher.py 集成筛选功能
- 配置 ENABLE_CONTENT_FILTER=true 启用筛选

### 测试结果
- RSS抓取:成功获取30篇文章
- 内容筛选:10篇中8篇通过,准确率80%
- 企业微信推送:成功推送,消息格式正确
- 定时任务:Cron表达式 0 9,13,18 * * *

### AI服务集成配置
- 大模型API:http://43.132.153.123/agent
- API Key:06d56890c91f19135e6d8020e8448a35b31cb9b7cedd7da2842f0616ccadeac4
- 服务端口:WeWe-RSS(4000), Python API(8080)

### 生成的文档
- /root/project-wb/wechat/USAGE_GUIDE.md - 完整使用指南
- /root/project-wb/wechat/TEST_REPORT.md - 详细测试报告

### 待办事项
- [ ] 优化筛选性能(考虑批量API调用)
- [ ] 修复数据库is_pushed标记问题
- [ ] 考虑增加摘要辅助判断短标题

---
