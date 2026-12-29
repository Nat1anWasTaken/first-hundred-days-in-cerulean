---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="source" />

<!--
前面這張多語表，我得先花 **24B tokens** 練一個模型才拿得到。能不能省下這一步，**直接借現成的 Embedding**？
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
回到 Frozen，一樣看**原文幫助**跟**洗牌代價**。

[click] 我借用 **Qwen3-0.6B-Base** 的 Embedding，凍住後接上新的 Transformer，一樣用四語重練。這兩項能接近 Frozen 嗎？

[click] 原文幫助 **0.238**。

[click] 洗牌代價 **0.547**。兩項都滿接近 Frozen。借來的表用得上，那它**選得準嗎**？

---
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
這裡換看**中文選字誤差**。Frozen 是 **3.618**。

[click] Qwen3 是 **4.389**，多了 **0.771**。如果差距主要來自原配對，洗牌後兩組應該會接近很多。

[click] 我把兩張表各自洗牌。

[click] 結果還差約 **0.694**，原本的差距有**九成還在**。

[click] 洗牌換了每個字拿到的向量，**整群點的位置卻沒變**。

---
備查（不用念）｜0.694 ÷ 0.771 ≈ 0.90。洗牌後的兩個值都由差值推算，所以標「約」。Shuffle 只在評測時做，不重練。圖中點的位置只是示意。seed 42。
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="center" />

<!--
會不會是 Qwen3 這張表裡，中文向量跟四語向量的中心離得太遠？Qwen3 **訓練的語言比我們多得多**，如果把中文向量**整群平移**，選字的落差補得回來嗎？
-->

---
layout: default
class: dense
title: 把整群中文向量平移，選字會更準嗎？
clicks: 5
---

# 把整群中文向量平移，選字會更準嗎？

<div class="cols-40-60 centering-result">

<CenteringMotionDiagram :step="$clicks" />

<ChartChoiceGap variant="center" :step="$clicks" />

</div>

<style>
.dense .centering-result {
  align-items: center;
  margin: auto 0;
}
</style>

<!--
[click] 我在每張表裡，分別算出中文跟訓練四語的詞頻加權中心。

[click] 再把整群中文向量平移，讓兩個中心重合。這就是 **Mean-Centering**，不用重練。假如位置是關鍵，兩組的差距應該會縮小。

[click] 兩組選字都更準了。Qwen3 從 **4.39 降到約 3.23**。兩組只差約 **0.17**，光是平移就補回了**將近八成的落差**。

還記得選字時 Random 一度贏過 Frozen 嗎？平移後 Frozen 從 **3.618** 降到約 **3.061**，現在誤差比 Random 的 **3.498** 還低。

[click] 不過「書」跟 book 的**相對位置也變了**。那讀中文猜英文呢？

[click] 這裡只看**自訓表 Frozen**。原文幫助從 **0.271** 降到 **0.226**。平移後選字更準，中文對英文的幫助卻少了一點。

---
備查（不用念）｜公式：e′ᵢ = eᵢ − μ_zh + μ_train，μ 依詞頻加權，讀寫兩端都套用，不重練。詞頻的統計資料和測試集分開。改用等權重平均的中心，Frozen 約 3.011，跟詞頻加權的約 3.061 差不多，所以進步主要來自平移本身。自訓表在完整詞表上 3.632 → 3.131，淨降 0.501（語言內選字 −0.557，選語言 +0.057）。英文預測原始分數：無關中文 1.128 → 1.149，正確原文 0.857 → 0.923。中文候選內選字的平移後數值由差值推算，標「約」。自訓表平移後原始值 3.060967。和 Random 3.498 只是數值比較：Random 是另一次訓練，Frozen 是評測時平移，不能當成平移勝過隨機向量的因果證明。seed 42。
-->
