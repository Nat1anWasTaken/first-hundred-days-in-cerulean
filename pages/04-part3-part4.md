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
那會不會是 Qwen3 這張表裡，整群中文向量離 Transformer **習慣的位置太遠**？如果我們在兩張表裡，分別把中文向量平移到**各自的訓練語言向量中心**，選字的落差補得回來嗎？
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
先恢復原配對，兩表差約 **0.77**。

[click] 這邊做一件叫做 **Mean-Centering** 的事情，先找出中文和訓練四語的詞頻加權中心。

[click] 再把每個中文字**平移過去**，讓中心重合，猜想成立的話，差距會縮小。

[click] 兩邊都進步了。Qwen3 從 **4.39 降到約 3.23**，兩張表只差 **0.17** 左右。

剛才把配對打亂，兩邊還差將近 0.7。這次保留原配對，只把整群向量平移，就補回了**原本將近八成的落差**。

所以這個結果支持我們剛才的猜想。**整群中文向量相對於訓練語言的位置，確實會影響模型選中文字的能力。**

[click] 不過「書」和 book 的**相對位置也變了**。那回到最初用中文猜英文，**幫助也會變多嗎？**

[click] 回到自訓表的 Frozen，原文幫助反而從 **0.271** 降到 **0.226**。同一個平移，**選字變準了，讀中文的幫助卻少了一點**。

備查（不用念）｜公式：e′ᵢ = eᵢ − μ_zh + μ_train，μ 依詞頻加權，讀寫兩端都套用，不重練。詞頻的統計資料和測試集分開。改用等權重平均的中心，Frozen 約 3.011，跟詞頻加權的約 3.061 差不多，所以進步主要來自平移本身。自訓表在完整詞表上 3.632 → 3.131，淨降 0.501（語言內選字 −0.557，選語言 +0.057）。英文預測原始分數：無關中文 1.128 → 1.149，正確原文 0.857 → 0.923。中文候選內選字的平移後數值由差值推算，標「約」。seed 42。
-->
