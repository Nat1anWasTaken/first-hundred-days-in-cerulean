---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="source" />

<!--
前面全程用的這張 Embedding 表，都是是我自己先用 **24B tokens** 練了一個多語模型才拿到的。那能不能省下這一步，**直接借現成完整的的**？
-->

---
layout: default
class: dense
title: 直接借用 Qwen3 的 Embedding，模型也用得上嗎？
clicks: 3
---

# 直接借用 Qwen3 的 Embedding，模型也用得上嗎？

<div class="cols-40-60 borrowed-result">

<BorrowedTableDiagram :step="$clicks" />

<ChartBorrowedResults :step="$clicks" />

</div>

<style>
.dense .borrowed-result {
  align-items: center;
  margin: auto 0;
}
</style>

<!--
我們回到 Frozen，一樣看**原文幫助**和**洗牌代價**。

[click] 這次我借用 **Qwen3-0.6B-Base** 的 Embedding，一樣凍結，接上新的 300M Transformer，用同樣的四語 20B tokens 從頭練。這兩項能接近 Frozen 嗎？

[click] 讀中文的時候，原文幫助是 **0.238**。

[click] 選中文字時，洗牌代價是 **0.547**。兩項都很接近 Frozen，借來的表確實用得上。那它**選得準嗎**？

備查（不用念）｜Qwen3 的表是 151936 × 1024，沒有 Fake-French 的額外列，所以這組只看中文。換了表之後，超參數的乘數也另外校準過，所以這組和 Frozen 不只差在 Embedding 的來源，是另一次獨立訓練。原始分數：英文預測 無關中文 1.128 → 正確原文 0.890（Frozen 1.128 → 0.857）；中文候選內選字 4.389 → 洗牌後約 4.936（Frozen 3.618 → 約 4.242）。seed 42。
-->

---
layout: default
class: dense
title: 為什麼借來的 Embedding 選字比較差？
clicks: 4
---

# 為什麼借來的 Embedding 選字比較差？

<div class="cols-40-60 borrowed-gap">

<ShuffleCloudDiagram :step="$clicks" />

<ChartChoiceGap variant="shuffle" :step="$clicks" />

</div>

<style>
.dense .borrowed-gap {
  align-items: center;
  margin: auto 0;
}
</style>

<!--
回到中文候選裡的選字誤差，越低越好。Frozen 是 **3.618**。

[click] Qwen3 是 **4.389**，多了 **0.771**。如果差距主要來自原本的配對，兩邊都打亂後應該會接近很多。

[click] 一樣我們做 Shuffle

[click] 結果還差約 **0.694**，原本的差距有**九成還在**。

[click] 那洗牌的時候，我們還漏了什麼？

其實，**整群向量都還在原來的位置**。

備查（不用念）｜0.694 ÷ 0.771 ≈ 0.90。洗牌後的兩個值都由差值推算，所以標「約」。Shuffle 只在評測時做，不重練。圖中點的位置只是示意。seed 42。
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
