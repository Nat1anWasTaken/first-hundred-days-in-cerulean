---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="experience" />

<!--
在我走完這些問題後，大概已經對這個方向有了點底，

再來，我也想回到核心問題，往另一個方向試試看，

**模型一定要讀過多種語言嗎？** 如果我們只拿**一種語言訓練**，結果會差多少？
-->

---
layout: default
class: dense
title: 只讀英文也用得上，但四語組獲益更大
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
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="source" />

<!--
再次回來，直到剛才，我們用的都是自己訓練出來的 Embedding，那既然 Transfer 有到，**能不能拿現成的 Embedding 來用？**
-->

---
layout: default
class: dense
title: 直接借用 Qwen3-0.6B-Base 的 Embedding
---

# 直接借用 Qwen3-0.6B-Base 的 Embedding

<div class="cols-40-60" style="align-items: center;">
<div class="stack">

<div class="panel">

<h2>重練變體：借用 Qwen3 表</h2>

- 直接凍結開源 **Qwen3-0.6B-Base** 的 Embedding（不自訓多語模型）
- 接上隨機初始化的 300M Transformer，用相同**四語 20B** 重練

</div>

<div v-click="2">

- 讀中文猜英文幾乎追平自訓表（0.890 vs. 0.857）
- 中文詞內選字落後 <strong class="delta-bad">+0.771</strong> BPB；兩邊 **Shuffle** 後仍差近 0.7 → 問題在整群向量的整體位置

</div>

</div>
<div v-click="1">

<ChartP4Qwen />

</div>
</div>

<!--
- 動機：前面為了拿到這張多語表，得先自己從頭練一個 24B 多語模型；能不能直接借現成開源模型的 Embedding？
- 介紹重練變體 **Qwen3**：
  - 直接取出開源 `Qwen3-0.6B-Base` 的 Embedding 並凍結
  - 接上隨機初始化 300M Transformer，用完全相同的四語 20B 從頭重練
- [click] 揭露上下兩張圖：
  - 上圖（zh→en）：幾乎追平自訓表（0.890 vs. 0.857）
  - 下圖（中文詞內選字）：落後 +0.771 BPB（4.389 vs. 3.618）
- [click] Shuffle 診斷（菱形）：兩邊都打亂配對後仍差約 0.7（4.936 vs. 4.242）
  - 洗牌只換配對、不動整群點雲位置 → 落差來自整群中文向量的整體偏移，不是配對品質
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="center" />

<!--
借來的 Embedding 在選中文上比較差，
看起來是**模型不熟悉現成 Embedding 的空間**，
如果我們把整群中文向量**平移**到**模型熟悉的空間**中，補得回來嗎？
-->

---
layout: default
class: dense
title: Mean-Centering 補齊中文選字，但略傷跨語言幫助
---

# Mean-Centering 補齊中文選字，但略傷跨語言幫助

<div class="cols-55-45" style="align-items: start;">
<div class="stack">

<div style="max-width: 310px; margin: 0 auto; width: 100%;">
  <CenteringDiagram />
</div>

<div class="formula">

$\mathbf{e}'_i = \mathbf{e}_i - \mu_{\text{zh}} + \mu_{\text{train}}$ <span class="muted">（免重練，讀寫皆套用）</span>

</div>

<div v-click="1">
<table>
  <thead>
    <tr><th>中文詞內選字<br><span class="unit">BPB，越低越好</span></th><th class="num">置中前</th><th class="num">置中後</th><th class="num">Δ</th></tr>
  </thead>
  <tbody>
    <tr><td>Qwen3（詞頻）</td><td class="num">4.389</td><td class="num">約 3.233</td><td class="num delta-good">−1.156</td></tr>
    <tr><td>自訓表（詞頻）</td><td class="num">3.618</td><td class="num">約 3.061</td><td class="num delta-good">−0.557</td></tr>
    <tr><td>自訓表（等權重）</td><td class="num">3.618</td><td class="num">約 3.011</td><td class="num delta-good">−0.607</td></tr>
  </tbody>
</table>

<p class="muted" style="font-size: 13.5px;">兩表差距從 0.77 縮到 0.17</p>
</div>

</div>
<div class="stack" v-click="2">

<ChartP4CenteringTradeoff />

- 平移把中文移回模型習慣的子空間，同語選字大幅改善
- 但也改變了「書」和 book 的距離，猜英文退步 +0.066

</div>
</div>

<!--
- 介紹免重練干預 **Mean-Centering**：
  - 動機：既然落差在整群中文向量的整體位置，直接把整群中文平移到訓練語言中心
  - 做法：$\mathbf{e}'_i = \mathbf{e}_i - \mu_{\text{zh}} + \mu_{\text{train}}$（$\mu$ 依 token 頻率加權，讀寫兩端都套用；純平移，中文內部相對距離不變）
- [click] 揭露中文詞內選字表格：
  - Qwen3 大降 −1.156（4.389 → 3.233）；自訓表降 −0.557（3.618 → 3.061，遠低於前面 Random 3.498，也解答當初 Frozen 為何輸 Random）
  - 兩表差距從 0.77 縮到 0.17；拿掉詞頻改等權重也有 3.011 → 進步主因是平移本身
  - 補充：自訓完整詞表淨降 −0.501（其中選語言微升 +0.057）
- [click] 揭露右圖跨語言取捨（自訓表 zh→en）：
  - 正確原文從 0.857 退到 0.923（無關 1.128 → 1.149），淨幫助從 0.271 縮到 0.226
  - 幾何取捨：移回 Transformer 習慣子空間改善同語選字，但也改變了「書」和 `book` 的距離
-->
