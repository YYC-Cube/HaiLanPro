---
id: integ-offline-03
file: 03-BackgroundSync上传.md
title: YYC³ 设计标规 — Background Sync 上传
layer: 50-集成层
dim: 离线
scope: 网络恢复自动上传与冲突合并规范
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, integ-offline-02]
description: Background Sync 监听网络恢复、触发待同步队列自动上传，按服务端时间戳优先合并的规范定义
author: YYC³ Team <admin@0379.email>
tags: [standard, offline, background-sync]
language: zh-CN
---

# YYC³ 设计标规 — Background Sync 上传

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

本文件定义「离线可用」六维基线的**恢复同步层**：监听网络恢复信号，触发 [02-IndexedDB离线数据](02-IndexedDB离线数据.md) 中 `syncStatus: 'pending'` 队列的自动上传，实现「恢复秒同步」。

## 规则

| # | 规则 | 判定 |
| :-: | --- | --- |
| R1 | 触发：`navigator.onLine === true`（或 `online` 事件）触发同步队列，非轮询驱动 | 对错可判 |
| R2 | 冲突：记录已被他人认领 / 修改时，依**服务端时间戳优先**原则合并，本地不覆盖远端 | 对错可判 |
| R3 | 队列：`syncStatus: 'pending'` 记录按时间序入队，逐条上送；失败保留 pending 待下轮，不丢数据 | 对错可判 |
| R4 | 反馈：同步完成后 Toast 由「已离线暂存，网络恢复后自动同步」切换为「已同步」 | 对错可判 |

## 示例

```js
window.addEventListener('online', () => {
  syncPendingQueue(); // 读取 IndexedDB 中 syncStatus === 'pending' 的记录，按时间序上送
});

async function syncPendingQueue() {
  const pending = await readPending(); // 时间序
  for (const rec of pending) {
    const remote = await fetchRemote(rec.id);
    if (remote && remote.updatedAt > rec.updatedAt) {
      await mergeByServerTimestamp(rec, remote); // 服务端时间戳优先
    } else {
      await upload(rec);
    }
    await markSynced(rec.id); // syncStatus -> 'synced'
  }
}
```

## 反例

- ✕ 本地时间戳覆盖远端更新，丢失他人已提交的修改。
- ✕ 同步失败即清空待同步标记，导致数据永久丢失。
- ✕ 用 `setInterval` 轮询网络状态代替 `online` 事件，浪费资源且延迟高。

## 验收

- [ ] 断网录入 → 恢复网络后自动上传，无需手动刷新
- [ ] 冲突记录按服务端时间戳优先合并，远端修改不丢失
- [ ] 同步失败记录保留 `pending`，下次恢复可重试
- [ ] 同步完成 UI 有「已同步」反馈

## 关联

- 上游依据：[base-master-01]（六维现代基线 · 离线 Offline）、[integ-offline-02]（待同步队列来源）
- 下游影响：无（离线闭环的末端）

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-05 | 分类目录 P0/P1/P2 批次迁移生成 · 六段结构（定位/规则/示例/反例/验收/关联）· 标头标尾统一 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
