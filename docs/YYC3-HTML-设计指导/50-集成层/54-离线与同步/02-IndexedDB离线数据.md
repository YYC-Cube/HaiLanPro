---
id: integ-offline-02
file: 02-IndexedDB离线数据.md
title: YYC³ 设计标规 — IndexedDB 离线数据
layer: 50-集成层
dim: 离线
scope: 离线业务数据持久化规范
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, integ-offline-01, integ-offline-03]
description: IndexedDB 作为离线业务数据持久化层，本地优先写、乐观更新、标记待同步的规范定义
author: YYC³ Team <admin@0379.email>
tags: [standard, offline, indexeddb]
language: zh-CN
---

# YYC³ 设计标规 — IndexedDB 离线数据

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

本文件定义「离线可用」六维基线的**业务数据层**：用 IndexedDB 承载大体量 / 二进制业务数据，实现「所有录入操作本地优先写、不等待网络」。是 localStorage（5MB 级、仅同步字符串）之外的结构化大容量备份层。

## 规则

| # | 规则 | 判定 |
| :-: | --- | --- |
| R1 | 写优先：所有「发现 / 录入 / 拍照留证」操作优先写入本地，并强制标记 `syncStatus: 'pending'` | 对错可判 |
| R2 | 乐观更新：写入成功后（`tx.oncomplete`）立即更新 UI，不等待网络 | 对错可判 |
| R3 | 事务化读写：`transaction('store', 'readwrite')`；数据对象统一携带 `syncStatus` 字段 | 对错可判 |
| R4 | 降级：不支持 IndexedDB 时回退 localStorage，静默降级不报错 | 对错可判 |
| R5 | 禁止用 localStorage 存大体量 / 二进制数据，禁止存不可序列化对象 | 对错可判 |

## 示例

```js
function createOfflineTask(data) {
  const req = indexedDB.open('Yyc3DB', 1);
  req.onsuccess = (e) => {
    const db = e.target.result;
    const tx = db.transaction('tasks', 'readwrite');
    tx.objectStore('tasks').put({ ...data, syncStatus: 'pending' }); // 强制标记待同步
    tx.oncomplete = () => {
      showToast('已离线暂存，网络恢复后自动同步');
      updateUI(data); // 乐观更新 UI
    };
  };
}
```

## 反例

- ✕ 把离线数据塞进 localStorage，超出 5MB 抛 `QuotaExceededError` 且无法存二进制。
- ✕ 写入后不标 `syncStatus`，导致 [03-BackgroundSync上传](03-BackgroundSync上传.md) 无法识别待同步队列。
- ✕ 网络请求失败时直接丢弃数据，违背「断网不宕机」。

## 验收

- [ ] 断网状态下录入 / 拍照留证成功且 UI 即时更新
- [ ] 每条数据携带 `syncStatus`，可被同步队列识别
- [ ] localStorage 兜底路径可跑通、无报错
- [ ] 大数据 / 二进制数据不触发 localStorage 配额异常

## 关联

- 上游依据：[base-master-01]（六维现代基线 · 离线 Offline）
- 下游影响：[integ-offline-03]（Background Sync 消费 `syncStatus: 'pending'` 队列）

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
