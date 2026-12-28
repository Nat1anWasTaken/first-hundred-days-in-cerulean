---
layout: stage
title: 總結
clicks: 10
---

<QuestionMap :answered="$clicks" />

<!--
最後回到這張地圖，把每個問題的答案填回去：

- [click] **讀得到中文嗎？** 讀得到：沒讀過中文也能幫英文（zh→en 1.128 → 0.857）
- [click] **選得對中文字嗎？** 還不太準（3.618，Multilingual 是 1.457），但洗牌會差 +0.624 → 有用到原配對
- [click] **破壞對齊？** BLI 掉到 1.2%，幫助幾乎消失（1.118 → 1.090）
- [click] **保住對齊？** BLI 46.2% 查得到，但洗牌只差 +0.055 → 幾乎沒在用
- [click] **長度？** 是，差了 5.6×；放大輸入後洗牌差距回到 +0.367，只解釋一部分
- [click] **方向？** 是，長度固定住，洗牌也只差 +0.115
- [click] 所以 **靠的是對齊嗎？** 是，但光有對齊還不夠，長度和方向也不能跑掉
- [click] **能借現成的嗎？** 可以，Qwen3 的 zh→en 是 0.890，但中文選字較差（4.389）
- [click] **平移補得回來嗎？** 選字補得回來（4.389 → 3.233），但略傷跨語言（自訓表 0.857 → 0.923）
- [click] 最後是一開始的核心問題：**只有 Embedding 學過中文，模型用得上**，靠的是原本的字詞配對
-->

---
layout: stage
title: 回到大方向
---

<ClosingScene from="direction" to="direction" />

<!--
回到我們最初的 Motivation，我覺得我下一步可以做的，是繼續下去研究怎麼用高資源語言去盡可能讓低資源語言的表現好，

特別是，我們台灣自己就是**低資源語言的受害者**
-->

---
layout: stage
title: 還有好多問題
---

<ClosingScene from="four-parts" to="many-questions" />

<!--
- 這三格，就是今天分享的三個部分
- 九月剛進 Study Group 的時候，大概連第一格的問題都想不到
- [click] 現在反而是想探索的問題太多了（跨語言、跨模態、表徵結構、尺度…），還不知道要先做哪一個
- （停一拍，讓問題跑完）
-->

---
layout: stage
lastOfTalk: true
title: Q&A
---

<ClosingScene from="q-and-a" to="q-and-a" />

<!--
- 謝謝兩位老師
- （按 `v` 看純英文對照，下一頁是 Embedding 來源）
-->

---
layout: default
class: dense
title: Q&A 備用｜Transformer 一定要讀過多種語言嗎？
hideInToc: true
---

# 只讀英文也用得上，但四語組獲益更大

<div class="cols-40-60" style="align-items: center;">
<div class="stack">

<div class="panel">

<h2>重練變體：純英文</h2>

- 凍結**同一張 Multilingual Embedding**
- 300M Transformer 改用 **20B 純英文**重練（跑 2 seeds）
- 測試 Transformer 是否需要多語訓練經驗

</div>

<div v-click="2">

- 只讀英文的原文幫助為 **0.218 / 0.179 BPB**，兩次都小於四語組
- 不過純英文組讀了 **2.5 倍**英文（20B vs. 8B），給無關中文時誤差已較低

</div>

</div>
<div v-click="1">

<ChartP3EnglishOnly />

</div>
</div>

<!--
- 動機：前面 Frozen 雖沒讀過中文，但讀了英西德俄四語，有多語經驗 → 如果 Transformer 從頭到尾只讀英文呢？
- 介紹重練變體 **純英文**：
  - 凍結**同一張 Multilingual 表**
  - 唯一差別：300M Transformer 的 20B 訓練資料從四語全改成**純英文**，跑 seed 42 / 43
- [click] 揭露圖表：只讀英文也能從中文原文獲益（s42: 1.092 → 0.874；s43: 1.128 → 0.949），但兩次降幅都小於四語組（−0.271 / −0.296）
- [click] 兩種可能（尚未驗證）：
  - 多語訓練讓 Transformer 更會利用跨語言結構
  - Confound：純英文讀了 2.5× 英文（20B vs. 8B），無關中文 baseline 本就較低，可降空間較小
-->

---
layout: default
class: dense
title: Q&A 備用｜這些向量還能從哪裡來？
hideInToc: true
---

# 這些向量還能從哪裡來？

<div class="cols-2">
<div>

## 已測試（皆靠學過中文的模型）

- 自訓 300M 多語表
- 借用 Qwen3-0.6B-Base

</div>
<div v-click>

## 開放路徑

- 固定主體，只用少量中文學出新的詞表列
- 從其他語言學到產生向量的方法，直接生成低資源向量

</div>
</div>

<!--
- 已測兩條路（自訓多語、Qwen3）都學過中文；沒讀過中文的是拿到表後重練的 Transformer
- [click] 兩條開放路徑：
  - 固定主體，最少多少中文資料就能只學出這些列？
  - 能否從其他語言學出「產生向量的方法」，直接生成中文列？
-->

---
layout: default
class: dense
title: Q&A 備用｜為什麼訓練時要遮掉未見詞？
hideInToc: true
---

# 訓練時遮掉未見詞，選字誤差下降

<div class="cols-55-45 setup-center">
<div>
  <SoftmaxMaskDiagram />
</div>
<div class="stack">

- 未見詞仍在分母裡，模型每步都要壓低它的分數；表凍住時，只能把 Transformer 的輸出 h 轉開

<div v-click>

- 訓練時把未出現的詞從 softmax 遮掉，評測再恢復完整詞表

</div>

<table class="setup-mask" v-click>
  <thead>
    <tr><th>加上遮罩的效果<br><span class="unit">150M 模型，5B tokens</span></th><th class="num">誤差變化<br><span class="unit">BPB，越低越好</span></th></tr>
  </thead>
  <tbody>
    <tr class="hi"><td>中文選字</td><td class="num"><span class="delta-good">−0.286</span>（4.473 → 約 4.187）</td></tr>
    <tr class="hi"><td>Fake-French 選字</td><td class="num"><span class="delta-good">約 −0.23</span></td></tr>
    <tr><td>訓練過的四種語言</td><td class="num">+0.001</td></tr>
  </tbody>
</table>

</div>
</div>

<style>
.dense .setup-center {
  align-items: center;
  margin: auto 0;
}

.slidev-layout.dense .setup-mask {
  width: 100%;
}

.slidev-layout.dense .setup-mask .num {
  white-space: nowrap;
}
</style>

<!--
- Frozen 和 Random 在訓練時都遮掉未出現的 token。R3 解凍且移除遮罩是刻意的對照
- 為什麼要加？輸入 0 次中文、Embedding 也凍結，但中文仍在 softmax 分母裡
  - 中文每步都是錯誤候選，模型要壓低它的分數；詞向量凍結，只能讓 Transformer 的輸出 h 轉開，練完學會避開中文
- [click] 解法：訓練時從 softmax 遮掉未出現詞（只在已見詞分機率），評測再全開
- [click] 150M / 5B 驗證：中文詞內選字 4.473 → 約 4.187 BPB（正確字機率約 1.8×）
  - 兩組分給中文的總機率其實差不多，差在詞內選字
  - Fake-French 也降約 0.23；訓練過的四種語言只差 +0.001 → 遮罩幾乎沒有代價
  - 補充：不加遮罩時，把所有中文向量換成同一個平均向量，分數反而好 0.09 → 選字排序已經被練壞了
  - 補充：詞表保留 113,931 個 token，遮掉 67,701 個
- 和 300M 的「破壞對齊」不同：這裡表凍住，被改變的是 Transformer 的輸出 h；破壞對齊那組連 Embedding 都解凍
-->
