---
layout: default
class: dense
title: 總結
---

# 總結

<table>
  <thead>
    <tr><th>實驗</th><th>關鍵數據<br><span class="unit">BPB 越低越好；BLI P@1 越高越好</span></th><th>結論</th></tr>
  </thead>
  <tbody>
    <tr><td>1. 凍結多語表</td><td>zh→en 1.128 → 0.857 BPB，打亂配對後幾乎消失</td><td>沒見過中文也讀得懂，靠的是原配對</td></tr>
    <tr><td>2. 解凍與漂移</td><td>BLI 46.2%，洗牌僅 +0.055 BPB，長度 5.6×</td><td>長度和方向的偏移都會削弱利用</td></tr>
    <tr><td>3. 純英文重練</td><td>zh→en 1.092 → 0.874 BPB，兩次都小於四語組</td><td>只讀英文也能用，四語組降得更多</td></tr>
    <tr><td>4. Qwen3＋置中</td><td>zh→en 0.890 BPB，選字 4.39 → 3.23 BPB</td><td>可以借用，置中補回選字但略傷跨語言</td></tr>
  </tbody>
</table>

<div class="panel" style="margin-top: 1.25rem;" v-click>

<h2>回到大方向</h2>

- 從英文等高資源語言學到的能力，有很大一部分能透過表徵幾何轉移到未見語言
- **中文等低資源語言的訓練資料本來就不多 → 接下來很重要的方向：怎麼善用高資源語言，把低資源語言做得更好？**

</div>

<!--
四個實驗快速收束：
- **1. 凍結多語表**：沒讀中文也能幫英文（1.128 → 0.857），靠的是原本配對（Shuffle 消失）
- **2. 解凍與漂移**：BLI 46.2% 卻幾乎不用（Shuffle +0.055）→ 長度 5.6× 與方向偏移都傷利用
- **3. 純英文重練**：只讀英文也能用，但四語組降更多
- **4. Qwen3 + 置中**：開源表可借用，Mean-Centering 免重練 4.39 → 3.23，略傷跨語言幫助
- [click] 拉回一開始的大方向：
  - 呼應前面：大廠預訓練裡中文很少但表現不差；我們也看到即使 Transformer 一個中文字都沒讀過，高資源學到的能力還是能轉移過來
  - 自己訓模型時中文資料本來就不多 → 接下來很重要的方向，是怎麼善用高資源語言把中文等低資源語言做得更好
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

- 只讀英文也降了 **0.218 / 0.179**，但兩次都小於四語組
- 不過純英文組讀了 **2.5 倍**英文（20B vs. 8B），baseline 本來就較低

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
