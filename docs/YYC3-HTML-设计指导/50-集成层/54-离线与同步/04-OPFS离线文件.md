---
id: integ-offline-04
file: 04-OPFS离线文件.md
title: YYC³ 设计标规 — OPFS 离线文件
layer: 50-集成层
dim: 离线
scope: Origin Private File System 承载大体量文件离线存储
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, integ-offline-02]
description: OPFS 作为离线文件层：与 IndexedDB 分工、写入流程、配额与降级（P1 缺失项补齐）
author: YYC³ Team <admin@0379.email>
tags: [standard, offline, opfs]
language: zh-CN
---

# YYC³ 设计标规 — OPFS 离线文件

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

OPFS（Origin Private File System）是浏览器内私有文件系统，用于**大体量 / 二进制文件**的离线存储（拍照留证、导出包、附件）。它补上 IndexedDB 不适合作大文件读写的短板，与 [02-IndexedDB离线数据](02-IndexedDB离线数据.md) 形成「结构化数据 → IndexedDB / 文件内容 → OPFS」的分工。

## 规则

| # | 规则 | 判定 |
| :-: | --- | --- |
| R1 | 检测：`navigator.storage.getDirectory` 存在才启用；不存在降级 IndexedDB Blob | 对错可判 |
| R2 | 分工：结构化记录进 IndexedDB，文件二进制（> 1MB 或图片/PDF）进 OPFS，二者以 `fileRef` 关联 | 对错可判 |
| R3 | 写入：`getDirectory()` → `getFileHandle(name, { create: true })` → `createWritable()` → `write()` → `close()` | 对错可判 |
| R4 | 配额：写入前查 `navigator.storage.estimate()`，剩余空间不足时提示清理，不静默失败 | 对错可判 |
| R5 | 离线同步：文件先落 OPFS 并标记 `syncStatus: 'pending'`，恢复网络后随 Background Sync 上传 | 对错可判 |
| R6 | 权限：OPFS 仅同源可访问，不用于跨域共享；持久化用 `navigator.storage.persist()` 申请 | 对错可判 |

## 示例

```js
async function saveOfflineFile(name, blob) {
  if (!navigator.storage?.getDirectory) return fallbackToIndexedDB(name, blob);
  const dir = await navigator.storage.getDirectory();
  const fh = await dir.getFileHandle(name, { create: true });
  const w = await fh.createWritable();
  await w.write(blob);
  await w.close();                       // 落盘完成
  await markPending(name);               // 标记待同步
}
```

## 反例

- ✕ 把 5MB 图片塞进 localStorage / IndexedDB 单条记录——读写卡顿、配额易爆。
- ✕ OPFS 写入后不标记 `syncStatus`——恢复网络时文件永久滞留本地。

## 验收

- [ ] 无 OPFS 环境降级 IndexedDB Blob 可跑通
- [ ] 文件与结构化记录以 `fileRef` 正确关联
- [ ] 配额不足有明确提示
- [ ] 恢复网络后待同步文件可上送

## 关联

- 上游：[base-master-01]（六维基线 · 离线）、[integ-offline-02]
- 下游：[integ-offline-03]（Background Sync 消费文件队列）

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-05 | 依《核心技术规划》P1/P2 批次新增：OPFS 离线文件层（与 IndexedDB 分工、配额、降级） | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
