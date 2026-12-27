---
layout: stage
title: GPT-2 Small
---

<SeptemberScene from="basics" to="self-attention" />

<!--
（提詞）

兩週內用 PyTorch 實作 GPT-2 Small 推論。九月底也寫好 MMLU 評測。[click]
-->

---
layout: stage
title: What Does BERT Look At?
---

<SeptemberScene from="bert-broad" to="bert-separator" />

<!--
那剛好，我們九月底有一個 Lab，是要把一篇分析 BERT 的論文，搬到 GPT-2 上面來做。

我自己覺得這個 Lab 滿有意思的地方是，即使作者已經把實驗的方法寫得很清楚了，換了一個模型以後，還是有一些地方得自己重新想過。

我舉其中一個我自己有參與設計的實驗。

（提詞）

讀書會指定把 Clark 等人的分析搬到 GPT-2。先用 BERT 原論文圖 1 的四個 head 介紹觀察方法。

[click] [click] [click] BERT 怎麼量　作者取 1,000 組維基百科相鄰段落。固定一個 head，把每個位置分給兩個 `[SEP]` 的權重相加，先在樣本內平均，再跨樣本平均。

原論文圖 2、3 顯示，BERT 中間幾層把大量注意力分給 `[SEP]`，但 masked LM loss 對這些權重的小幅變化不太敏感。
-->

---
layout: stage
title: What Does GPT-2 Look At?
---

<SeptemberScene from="gpt2-self" to="gpt2-period" />

<!--
（提詞）

杜晟甫擬計畫、寫初版。我接手時發現，GPT-2 讀到 went 還看不到文末符號。前一句的句點已經看得到，也標出了句子邊界，所以我把它列入比較，另測逗號和冠詞。

[click] 第一次打開模型看。沿用自己寫的推論程式載入 GPT-2 Small 原版權重，取出 144 個 head 的 attention。

[click] GPT-2 怎麼量　取 1,000 篇英文維基百科的開頭，在每個受測位置加總分給可見句點的權重，再跨位置平均。
-->

---
layout: stage
title: BERT 的 [SEP] 與 GPT-2 的句點
---

<SeptemberScene from="period-share" to="period-share" />

<!--
（提詞）

上下兩排對照的是邊界。BERT 的 `[SEP]` 是額外加進去的，GPT-2 用來比較的句點就出現在原文裡。

第一次從自己的程式裡看到，這個 head 平均把將近兩成的注意力分給了句點。 如果把注意力均分給所有可見位置，句點合計只占 2.65%。
-->

---
layout: stage
title: 句點與逗號的梯度比較
transition: fade
---

<SeptemberScene from="period-and-comma" to="period-and-comma" />

<!--
（提詞）

我加了梯度檢查，改用 GPT-2 預測下一個 token 的 loss。和各自 head 裡的一般 token 比，句點的平均絕對梯度約為四分之一，逗號反而稍高。

這兩個例子裡，只有 L2H6 同時呈現高注意力、低局部敏感度。還不能據此斷定拿掉句點就沒影響。
-->
