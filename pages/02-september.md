---
layout: stage
title: GPT-2 Small
---

<SeptemberScene from="basics" to="self-attention" />

<!--
九月前兩週，我先補語言模型的基礎，然後用 PyTorch 自己寫出 GPT-2 Small 的推論。

[click] 這裡面我想特別講 Self-Attention，因為接下來的實驗就是在看它。
-->

---
layout: stage
title: What Does BERT Look At?
---

<SeptemberScene from="bert-broad" to="bert-separator" />

<!--
Self-Attention 決定模型讀到一個詞的時候，要從其他詞拿多少資訊。模型裡有很多個 head，每個看的地方不一樣。

九月底有一個 Lab，要把一篇分析 BERT 的論文搬到 GPT-2 上做。作者的方法寫得很清楚，可是換了模型，還是有地方得自己重新想過。

先看 BERT。同樣讀到 went，這個 head 看得很分散，[click] 這個看下一個詞，[click] 這個看句點。

[click] 最後這個看的是 `[SEP]`，也就是 BERT 額外加進去、用來分隔句子的符號。論文發現，BERT 中間幾層把大量注意力放在它上面。作者的解釋是，當一個 head 找不到該看的東西，注意力就會往 `[SEP]` 跑。
-->

---
layout: stage
title: What Does GPT-2 Look At?
---

<SeptemberScene from="gpt2-self" to="gpt2-period" />

<!--
問題是，GPT-2 沒有 `[SEP]`，讀到 went 的時候也只看得到前文，所以論文的做法不能直接照搬。

GPT-2 一樣有 head 看自己，[click] 有 head 看前一個詞。

這個 Lab 的計畫和初版是晟甫寫的。我接手後想到，前一句的句點 GPT-2 看得到，也剛好標出句子的邊界。[click] 所以我把句點加進來，看 GPT-2 的注意力會不會也往這裡跑。
-->

---
layout: stage
title: BERT 的 [SEP] 與 GPT-2 的句點
transition: fade
---

<SeptemberScene from="period-share" to="period-share" />

<!--
我們拿一千篇英文維基百科的開頭來量。如果注意力平均分配，句點只會分到 2.65%。這個 head 平均給了句點將近兩成。

這是我第一次用自己寫的程式，看到模型裡面在注意什麼。
-->
