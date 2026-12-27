---
layout: stage
title: 十月的兩個 Lab
---

<LabsScene from="two-labs" to="two-labs" />

<!--
到了十月，我第一次從頭訓練語言模型。這個月主要有兩個 Lab，先是 GPT-2 Small，接著是 Llama 3.2 1B。

兩次都是想辦法把模型訓練得越好越好。第一個 Lab 限制的是時間，每次只能跑半個小時。第二個 Lab 則限制了模型能讀多少資料。
-->

---
layout: stage
title: GPT-2 Small｜半小時可以試什麼？
---

<LabsScene from="focus-gpt2" to="gpt2-result" />

<!--
第一個 Lab 給我們兩張 H200。我記得我那時候其實滿沒把握的。我才剛學會把 GPT-2 寫出來，OpenAI 好幾年前就做過的東西，我到底還有哪裡可以改？

[click] 結果第一個版本真的跑起來以後，反而一下子有很多東西想試。到後來我跟晟甫已經在算，離截止還剩幾個半小時，手上這些想法來不來得及試完。

[click] 這裡面我印象比較深的是 Muon 跟 FlashAttention-2。同樣半個小時，用 Muon 是想讓模型從每一批資料裡學得更好。用 FlashAttention-2，則是想把每一步跑快一點，這樣就能多讀幾批。

[click] 後來我們把幾個改法組起來，拿去跑讀書會的 C4 測試。這裡看的是 Perplexity，數字越低越好。OpenAI 釋出的 GPT-2 Small 是 31.75，我們自己練的這版是 27.04。

兩邊用的訓練資料不一樣，不過第一次看到自己練的模型在這份測試上超過原版，我還是滿開心的。
-->

---
layout: stage
title: Llama 3.2 1B｜同樣多的文字，可以多學到什麼？
---

<LabsScene from="llama-techniques" to="llama-result" />

<!--
接下來我們練的是 Llama 3.2 1B。模型從一億多個參數，一下子到了十億的規模。這次每個模型最多只能讀六十億個 token。

像剛才把程式跑快一點，這次還是可以省下機器時間。可是只要讀滿六十億個 token，跑得再快，也不能多讀一篇文章了。

[click] 所以這次我和晟甫花了滿多時間在想，同樣一批文字，怎麼讓模型從裡面多學到一點？

像 Document Masking，我們改的是模型讀一篇文章時，能看到哪些前文。Distillation 則是讓它除了看原文，也能跟著一個比較大的模型學。

[click] 這裡一樣看 Perplexity，越低越好。Meta 原版大約讀了九兆個 token，在這份評測上是 9.78。我們只能讀六十億個，是它的一千五百分之一左右，最後做到 12.44。
-->

---
layout: stage
title: 期中應用｜modded-nanogpt
---

<MidtermScene />

<!--
到了十月底，我們有機會把前面學到的東西拿來用。期中 Project 是參加 modded-nanogpt 的競賽。

我們參加的是 Track 3，模型架構、資料集跟 batch size 都固定。大家都要把驗證誤差降到同一個門檻以下，比誰用的訓練步數最少。

像這一列的 Muon，月初我們還在比，到底要用 AdamW 還是 Muon。到了期中，我們已經在照著別人的 PR，改 Muon 裡面累積動量的方式了。

[click] 最後我們重現了 PR #395 的結果。換了六個不同的 seed 從頭練，跑到第 2,450 步，六次都過了那個門檻。
-->
