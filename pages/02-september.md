---
layout: stage
title: 三個 Lab 和期中
transition: fade
---

<SeptemberScene from="map" to="map" />

<!--
我就從這三個 Lab 開始講。第一個是看模型裡面在注意什麼，後面兩個是自己從頭訓練模型。最後再講期中的 modded-nanogpt。
-->

---
layout: stage
title: GPT-2 Small
---

<SeptemberScene from="basics" to="self-attention" />

<!--
在這個 Lab 之前，我先補了語言模型的基礎。第一次讀書會隔天，我用 PyTorch 自己寫出了 GPT-2 Small 的推論。

[click] 整個模型裡面，詞跟詞之間要交換資訊，靠的就是 Self-Attention 這一塊。模型讀到一個詞的時候，要從其他詞各拿多少資訊，都是在這裡決定的。
-->

---
layout: stage
title: What Does BERT Look At?
---

<SeptemberScene from="bert-broad" to="bert-separator" />

<!--
不過把程式寫出來，只知道這些比例是怎麼算的。一個訓練好的模型實際上在看哪裡，光看程式是看不出來的。

這個 Lab 從九月底做到十月 6 號，就是在看這件事。有一篇論文分析了 BERT 的注意力，我們要把它的方法搬到 GPT-2 上做。

先看論文在 BERT 裡看到了什麼。模型裡有很多個 head，每個看的地方不一樣。同樣讀到 went，這個 head 看得很分散，[click] 這個看下一個詞，[click] 這個看句點。

[click] 最後這個看的是 `[SEP]`，也就是 BERT 額外加進去、用來分隔句子的符號。論文發現，BERT 中間幾層把大量注意力放在它上面。作者的解釋是，當一個 head 找不到該看的東西，注意力就會往 `[SEP]` 跑。
-->

---
layout: stage
title: What Does GPT-2 Look At?
---

<SeptemberScene from="gpt2-self" to="gpt2-period" />

<!--
換到 GPT-2，每個 head 看的地方也不一樣，像這個看自己，[click] 這個看前一個詞。

可是 GPT-2 沒有 `[SEP]`，讀到 went 的時候也只看得到前文。那找不到東西看的時候，它的注意力會跑去哪裡？論文的做法在這裡就不能直接照搬了。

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

---
layout: stage
title: 三個 Lab 和期中｜第一個看完
---

<SeptemberScene from="map-one-done" to="map-one-done" />

<!--
到這裡，不管是寫推論，還是看注意力，用的都是別人已經練好的模型。

就在做這個 Lab 的同時，我們也開始練自己的模型了。
-->
