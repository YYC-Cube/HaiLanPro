---
id: data-link-05
file: 05-WebTransport实时通道.md
title: YYC³ 设计标规 — WebTransport 实时通道
layer: 40-数据层
dim: 数据
scope: 低延迟双向流：作为第五接入通道
version: v1.0.0
status: 生效
updated: 2026-12-05
source_of_truth: true
related: [base-master-01, data-link-02]
description: WebTransport 作为实时接入第五通道——多路复用、可靠/不可靠流、与 WebSocket/SSE 降级关系（P2 配方 16）
author: YYC³ Team <admin@0379.email>
tags: [standard, data, webtransport]
language: zh-CN
---

# YYC³ 设计标规 — WebTransport 实时通道

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 定位

WebTransport 是基于 HTTP/3 的低延迟双向传输，补齐 [02-接入四通道](02-接入四通道.md) 的实时短板：多路复用、可靠流与不可靠数据报并行、支持背压。适用于实时指标大屏、协同编辑、直播数据流。

## 规则

| # | 规则 | 判定 |
| :-: | --- | --- |
| R1 | 检测：`'WebTransport' in window` 才启用；不支持降级 WebSocket（再降 SSE） | 对错可判 |
| R2 | 连接：`new WebTransport(url)` → `await transport.ready`；失败重连走指数退避（同 WS） | 对错可判 |
| R3 | 通道选型：需可靠有序 → 双向流 `createBidirectionalStream()`；低价值高频 → 数据报 `datagrams` | 对错可判 |
| R4 | 背压：读流用 `reader.read()` 循环消费，禁止一次性 `arrayBuffer()` 全量读 | 对错可判 |
| R5 | 关闭：页面卸载时 `transport.close()`，避免连接泄漏 | 对错可判 |

## 示例

```js
async function connectTransport(url, onMessage) {
  if (!('WebTransport' in window)) return connectStream(url, onMessage); // 降级 WebSocket
  const transport = new WebTransport(url);
  await transport.ready;
  const reader = transport.incomingUnidirectionalStreams.getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    const dec = new TextDecoderStream();
    value.pipeTo(dec.writable);
    for await (const chunk of dec.readable) onMessage(JSON.parse(chunk));
  }
}
```

## 反例

- ✕ 无检测直接用 WebTransport——Safari 旧版直接抛错白屏。
- ✕ 高频数据走可靠流——拥塞时延迟堆积，应用数据报。

## 验收

- [ ] 三段降级链（WebTransport → WebSocket → SSE）可跑通
- [ ] 可靠流与数据报按语义正确选用
- [ ] 断线重连与页面卸载关闭均验证

## 关联

- 上游：[02-接入四通道](02-接入四通道.md)
- 下游：集成层 [02-浏览器支持矩阵](../../50-集成层/53-兼容与降级/02-浏览器支持矩阵.md)（R18）

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-05 | 依《核心技术规划》P1/P2 批次新增：WebTransport 第五实时通道（多路复用/数据报/降级链） | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
