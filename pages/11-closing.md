---
layout: stage
title: 續寫｜只給它前半句
---

<HalfSentenceScene from="sentence" to="half-only" />

<!--
前面這些實驗裡，不管是預測中文，還是預測下面這句英文，其實正確答案都是我們事先給模型的。

譬如這句「姐姐把書借給弟弟」。[click] 讀到「書」的時候，[click] 我們看它給下一個字「借」多少機率。可是就算它在這裡猜錯了，[click] 等到我們要算下一個字的時候，我還是會把正確的「借」給它。

[click] 那如果現在我只給它前半句，後面的字全部讓它自己接下去呢？它會繼續寫中文嗎？
-->

---
layout: stage
title: 續寫｜每句自己寫五次
---

<HalfSentenceScene from="five-tries" to="empty-chart" />

<!--
我們從 FLORES+ 裡面拿了 100 句中文，每一句都只給前半句，讓模型自己往下寫五次。

[click] 然後把我們給它的前半句拿掉，只看它自己寫出來的部分，用語言辨識模型去判斷它寫的是哪一種語言。[click] 這些三億參數的模型，續寫品質本來就滿有限的，所以這裡先只看它有沒有繼續使用中文。
-->

---
layout: stage
title: 續寫｜置中前後
---

<ContinuationScene from="four-rows" to="english-after" />

<!--
先看我們一開始的四語模型。剛才給它正確的中文原文，下面那句英文就變得比較好猜。

可是現在只給它半句中文，讓它自己接下去。[click] 兩次重訓裡，能夠判斷語言的續寫全部都被判成了其他語言。[click] 做完置中以後，這個比例降到 56% 和 65% 左右。

[click] 換成 Qwen3 的 Embedding，原本也是幾乎全部都跑到其他語言，[click] 置中以後還有 76.4%。

[click] 最後這一組，是剛才把兩百億個 token 全部換成英文的那個模型。[click] 它在置中以前，一樣是 100%。[click] 可是做完同樣的平移操作以後，只剩下 1.6% 的續寫被判成其他語言。
-->

---
layout: stage
title: 續寫｜同一張 Embedding
---

<ContinuationScene from="same-embedding" to="same-embedding" />

<!--
這兩個模型一開始拿到的是同一張 Embedding，訓練的 token 數也一樣。前面做中譯英的時候，四語這一組從中文原文裡得到的幫助比較多。現在做完置中，讓它們自己往下寫，純英文這一組反而更常繼續使用中文。

純英文跟 Qwen3 這兩組的續寫實驗，目前都只測了一個 seed。這個差異換一次訓練能不能再看到，以及為什麼會差這麼多，是我目前還沒有回答的問題。
-->

---
layout: stage
title: 回到 11 月 20 日的問題
---

<ContinuationScene from="english-alone" to="result-stays" />

<!--
回到十一月二十號，我那天洗澡的時候想到的問題。[click] 如果整個模型裡面只有 Embedding 學過中文，中間的 Transformer 從頭到尾都沒讀過中文，它還能不能用得上中文？

[click] 我們最後甚至可以讓這個 Transformer 從頭到尾只讀英文。給它一句中文，裡面的資訊就已經能幫助它預測下面那句英文。

[click] 同一個訓練好的 Transformer，這次只給它半句中文，讓它自己接下去寫。我們把整群中文向量一起平移，模型完全不用重練。這一次，續寫被判成其他語言的比例，就從 100% 降到了 1.6%。
-->

---
layout: stage
lastOfTalk: true
title: 這幾個月的感想
---

<ClosingSkyScene from="two-fields" to="panorama" />

<!--
最後，我想跟兩位老師分享一下，這幾個月下來我自己的一點感想。

我覺得學 Machine Learning 有一件事情真的滿可怕的，就是它的先備知識實在是多到有點誇張。

像 Linear Algebra 跟 Calculus，這兩門課我這學期才開始修。

[click] 然後還有 Probability Theory、Statistics、Optimization Theory、Information Theory……

[click] 我這學期常常遇到一個東西看不懂，想說，好，那我先去補一下好了。

結果查了一下，發現那個「一下」，通常是人家一整個學期的課。

[click] 到現在，我其實也只接觸過這裡面很小的一部分。

九月剛進讀書會的時候，如果有人跟我講剛才這個題目，我應該也會覺得滿有趣的。可是那時候，我光是要搞懂 GPT-2 怎麼用那張 Embedding，就已經花了不少時間。我大概不會自己想到，可以把中文的訓練資料全部拿掉，只留下這張表來做實驗。

到了十一月，我自己想到這個問題的時候，已經大概知道第一個實驗可以怎麼做了。那就把它做出來試試看。

又做了一個多月，我再去看那天的筆記，才發現光是「用得上中文」這幾個字，就有好幾種問法。像剛才，中文能不能幫它預測英文，跟它自己會不會繼續寫中文，就得分開來測。

我現在也慢慢看得出來，自己原本想問的問題，跟手上的實驗實際回答的問題，中間還差了多少。這是我這學期在 Cerulean 裡面，自己感受滿深的一個變化。

謝謝兩位老師。
-->
