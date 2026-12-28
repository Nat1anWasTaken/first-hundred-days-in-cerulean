---
layout: stage
title: GPT-2 Small｜三天
---

<LabsScene from="gpt2-open" to="gpt2-flash-attention-score" />

<!--
九月 30 號凌晨，題目上線。每次可以用兩張 H200，跑半個小時，目標是把 Perplexity 壓得越低越好。

[click] 這條虛線是 OpenAI 釋出的 GPT-2 Small，31.75。

我那時候其實滿沒把握的。我一個禮拜前才剛學會把 GPT-2 寫出來，OpenAI 好幾年前就做過的東西，我到底還有哪裡可以改？

[click] 結果第一個版本真的跑起來以後，反而一下子有很多東西想試。十月 1 號那一天，從凌晨到傍晚，我們開了 43 個實驗版本，換 optimizer、換學習率、換資料。

[click] 下午送評的那版是 29.12，第一次贏過 OpenAI 的版本。

[click] 隔天我接上 FlashAttention-2，讓每一步跑快一點，同樣半小時就能多讀幾批，再配上前一天試出來的 Muon，[click] 突破了 28。那天下午我才突然意識到，這其實是我這輩子第一次訓練模型。

傍晚送出去的最後一版是 27.04。兩邊的訓練資料不一樣，不過從題目上線到這裡，只過了三天。後來還有同學拿 Muon 這個想法接著做，做到了 24.64。
-->

---
layout: stage
title: 三個 Lab 和期中｜第二個看完
---

<LabsScene from="map-two-done" to="map-two-done" />

<!--
GPT-2 這個 Lab，比的是半個小時裡面能做多少事。十月 7 號，也就是它截止的隔天，我們就換到了下一個模型，限制也跟著換了。
-->

---
layout: stage
title: Llama 3.2 1B｜兩個禮拜
---

<LabsScene from="llama-open" to="llama-result-score" />

<!--
Llama 3.2 1B，從一億多個參數，一下子到了十億的規模。這次限制的是資料，每個模型最多只能讀六十億個 token。所以程式跑得再快，也不能多讀一篇文章。我們要想的是，同樣一批文字，怎麼讓模型多學到一點。

下面這條虛線是 Meta 的原版，9.78，它大約讀了九兆個 token。

7 號下午我寫出第一版訓練程式，結果隔天凌晨，第一次送評直接失敗。

[click] 到了 10 號，國慶連假，我們第一次領先，[click] 做到 17.08。

[click] 14 號被 Yoru 超過，隔天我們又追了回來，[click] 做到 14.32。

[click] 結果只過了一天多，17 號凌晨，海鷗送出了讀滿六十億個 token 的版本，[click] 一口氣到了 12.74，我們掉到第三。我們前面送的都還是比較短的實驗，所以剩下三天要做的，就是把前面試出來的東西，放進一次完整的訓練裡。

像 Document Masking，改的是模型讀一篇文章時能看到哪些前文。Distillation 則是讓它除了看原文，也跟著一個比較大的模型學。

[click] 20 號截止，我們最後是第二名，[click] 做到 12.44，第一名是 Yoru 跟海鷗那一組，11.52。兩個禮拜裡，整個讀書會一起從 17 推到了 12 以下。
-->

---
layout: stage
title: 三個 Lab 看完｜接著是期中
---

<LabsScene from="map-three-done" to="map-three-done" />

<!--
這三個 Lab 加起來，前後不到一個月。從看別人的模型在注意什麼，到自己練出一個十億參數的模型。
-->

---
layout: stage
title: 期中應用｜modded-nanogpt
---

<MidtermScene from="techniques" to="result" />

<!--
Lab 5 截止的同一天，期中 Project 就開始了。我們有機會把前面學到的東西拿來用。題目是參加 modded-nanogpt 的競賽。

前兩個 Lab，一個限制時間，一個限制資料量，這次比的則是步數。我們參加的是 Track 3，模型架構、資料集跟 batch size 都固定。大家都要把驗證誤差降到同一個門檻以下，比誰用的訓練步數最少。

像這一列的 Muon，月初我們還在比，到底要用 AdamW 還是 Muon。到了期中，我們已經在照著別人的 PR，改 Muon 裡面累積動量的方式了。

[click] 最後我們重現了 PR #395 的結果。換了六個不同的 seed 從頭練，跑到第 2,450 步，六次都過了那個門檻。
-->
