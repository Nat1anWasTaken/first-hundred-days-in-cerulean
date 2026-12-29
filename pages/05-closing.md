---
layout: stage
title: 總結
clicks: 10
---

<QuestionMap :answered="$clicks" />

<!--
最後把答案填回這張圖。

- [click] **讀中文**，能幫忙猜英文。
- [click] **選中文字**還不太準，但有用到原配對。
- [click] 破壞對齊後，原文幫助和洗牌代價都接近零。
- [click] 最有趣的是，加回遮罩後，**BLI P@1 接近 Frozen 了，這兩項卻還是很低**。
- [click] 放大輸入，能補回一部分。
- [click] 固定長度，只讓方向變，還是有落差。
- [click] 結果支持跨語言對齊的假說，但**查得到翻譯，不保證模型用得上**。
- [click] 借 Qwen3 的表也行，選字誤差比較高。
- [click] 平移補回近八成的選字落差，但自訓表的原文幫助略降。
- [click] 回到最初的問題。答案是**用得上**，下一頁把兩個證據放在一起看。
-->

---
layout: default
class: dense
title: 只有 Embedding 學過中文，新的 Transformer 也用得上
---

# 只有 Embedding 學過中文，新的 Transformer 也用得上

<div class="cols-2 conclusion">
<div class="stack">

<ChartConclusion metric="reading" />

<p class="reading-note">兩張表都讀得到中文，原文幫助達到 Multilingual 的 <strong>60%</strong> 和 <strong>53%</strong></p>

</div>
<div class="stack" v-click>

<ChartConclusion metric="shuffle" />

<p class="reading-note">兩組選字都依賴原配對，但還不準：Frozen 選字誤差 <strong>3.618</strong>，Multilingual 是 <strong>1.457</strong></p>

</div>
</div>

<style>
.dense .conclusion {
  align-items: stretch;
  gap: 2.5rem;
  margin: auto 0;
}

.dense .conclusion .reading-note {
  margin: 0;
  padding-top: 0.6rem;
  border-top: 1px solid var(--google-border);
  text-wrap: balance;
}
</style>

<!--
那總得來說，只有 Embedding 學過中文，

在「讀懂資訊」上，**還能夠達到五成到六成**

[click] 而在「選字」上，**也確實依賴著字詞與向量的配對**

---
備查（不用念）｜原文幫助＝無關原文 BPB − 正確原文 BPB：Frozen 1.128 → 0.857，Qwen3 1.128 → 0.890，Multilingual 1.175 → 0.727。0.271 ÷ 0.448 ≈ 0.60，0.238 ÷ 0.448 ≈ 0.53。洗牌代價＝洗牌後 − 原配對，中文候選內：Frozen 3.618 → 約 4.242，Qwen3 4.389 → 約 4.936。Qwen3 的選字誤差 4.389 比 Frozen 更高。Qwen3 是另一次獨立訓練，超參數另外校準。seed 42。
-->

---
layout: stage
title: 回到大方向
---

<ClosingScene from="direction" to="direction" />

<!--
回到一開始的動機，我想知道怎麼讓高資源語言帶動低資源語言。語言資源不夠這件事，我們在台灣其實很有感。

自訓表跟 Qwen3 的表都學過中文。那如果固定 Transformer，只學一種新語言的 Embedding，**最少要多少資料，模型才用得上？**
-->

---
layout: stage
title: 還有好多問題
---

<ClosingScene from="four-parts" to="many-questions" />

<!--
這三格就是今天分享的三個部分。九月剛進 Study Group 的時候，我大概連第一格的問題都想不到。

[click] 現在反而是**想追的問題太多了**，還不知道要先做哪一個。

（停一拍，讓問題跑完）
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

---
layout: default
class: dense
title: Q&A 備用｜隨機的 Embedding 也能選中文字？
hideInToc: true
---

# 隨機的中文向量，選字誤差反而略低

<div class="cols-40-60" style="align-items: center;">
<div class="stack">

<div class="panel">

<h2>完整對照：Random</h2>

- 同樣 300M、四語 20B，**Embedding 也從隨機初始化**練起
- 中文沒進輸入又被遮罩，**向量停在初始值**
- **另一次獨立重練**，Transformer 也不同

</div>

<div v-click="2">

- 換成 Mean，Random **+1.032**、Frozen **+0.713**
- 兩組差的不只中文向量，差距**不能直接歸因**於向量

</div>

</div>
<div v-click="1">

<ChartRandomBackup />

</div>
</div>

<!--
- 主線 p.8、p.12–13 已出現 Random，這頁把它的設定和選字數字放在一起備查
  - 同樣 300M、四語 20B、seed 42，連 Embedding 也從隨機初始化開始練
  - 中文沒出現在輸入，訓練時又被 Softmax 遮罩，中文向量一直停在隨機初始值
- [click] 揭露圖表：Random 原配對 3.498，反而比 Frozen 的 3.618 低約 0.12（原始差 0.1205）
  - 換成 Mean（各取自己訓練語言向量的平均）：Random 4.530（+1.032），Frozen 約 4.331（+0.713）
  - 4.530 是 Random 的 Mean，不能當成 Frozen 的 Mean
- [click] 怎麼解讀（尚未驗證）：
  - 隨機向量至少讓模型分得出哪些字相同，像人名重複出現時可能就幫得上忙；這也是主線改用 Shuffle 對照的原因
  - Random 是獨立重練，Transformer 也不同，約 0.12 的差和兩個 Mean 增幅的差距，都不能直接歸因於中文向量
-->
