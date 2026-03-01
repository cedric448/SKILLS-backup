# 用户偏好

## 项目目录
所有执行任务都放在 ~/project-wb 文件夹下面。

## 任务管理
每次创建任务时自动记录到任务系统，确保所有工作都被跟踪和管理。

## 默认工作路径配置

**配置时间**: 2026-02-28
**默认路径**: /root/project-wb/bot-workspace

### 配置说明
- 已修改 /root/.bashrc 实现持久化
- 所有新会话自动切换到此目录
- 目录不存在时自动创建

### 配置内容
```bash
export PS1='\u@\h:\w\$ '
cd /root/project-wb/bot-workspace 2>/dev/null || mkdir -p /root/project-wb/bot-workspace && cd /root/project-wb/bot-workspace
```
