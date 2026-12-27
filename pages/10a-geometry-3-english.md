---
layout: stage
title: 只讀英文的 Transformer
---

<EnglishOnlyScene from="english-data" to="scan" />

<!--
我們把同樣的兩百億個 token 全部換成英文，[click] 固定同一張多語言 Embedding，從頭再練一次。

[click] 那我們一開始拿來測試的這句中文，[click] 現在還能不能幫它預測下面這句英文？
-->

---
layout: stage
title: 純英文組的分數
---

<EnglishOnlyScene from="swap-and-rescan" to="seed-43" />

<!--
[click] 只讀英文的這組，[click] 換成正確的中文原文，英文的預測誤差從 1.09 降到 0.87 BPB 左右。[click] [click] 換個 seed 重練，也從 1.13 降到 0.95 左右。兩次都是四語模型從中文原文裡得到的幫助比較多。

不過我自己覺得滿有意思的是，即使這個 Transformer 從頭到尾只讀過英文，光是拿到這張學過中文的 Embedding，它就已經能從像「姐姐把書借給弟弟」這樣的中文原文裡，讀到一些對預測英文有用的資訊了。
-->

---
layout: stage
title: 同一張 Embedding，兩種資料
---

<EnglishOnlyScene from="two-bands" to="two-bands" />

<!--
剛才我們換了 Transformer 讀的語言，可是它拿到的這張 Embedding，一直都是我們自己先訓練出來的。
-->

---
layout: stage
title: 第三次縮影
---

<ToBorrowedScene from="overview" to="source-model" />

<!--
一開始為了得到這張表，[click] 我們得先從頭訓練一個會中文的多語言模型。練完以後，整個模型裡面又只留下這張表。
-->
