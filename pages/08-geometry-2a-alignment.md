---
layout: stage
title: 破壞對齊
---

<BrokenAlignmentScene from="opening" to="table-only" />

<!--
我一開始的猜想是，「書」跟 book 在這張表裡對得起來，所以模型處理 book 的經驗也能用在「書」上。如果這個解釋成立，那把兩種語言之間的對齊破壞掉，剛才看到的幫助應該也會跟著消失。

[click] 講了這麼多，我們好像還沒驗證過，一開始的假設到底對不對。我們剛剛做的事情，都是基於 Embedding 被凍住，那現在我們來解凍它看看。

我們回到剛才正確答案是 book 的那一步。

[click] 這次我把「書」放回候選裡，[click] Embedding 也跟著訓練。現在每次預測 book，「書」都會被當成錯的答案。[click] 跟剛才不一樣的是，梯度這次還會一路傳回「書」自己的向量。

[click] 所以我想先直接看這張表。這樣練下去，從 book 還找不找得到「書」？
-->

---
layout: stage
title: 查詞
---

<LookupScene from="candidates" to="french-original" />

<!--
我們用的是 BLI P@1。大致上的做法是，把英文詞的向量拿出來，譬如 book，[click] 跟每個中文候選比方向，[click] 看誰的方向跟它最接近，就排第一。[click] 再拿詞典來對，排第一的是不是它的翻譯「書」。在一批詞上算算有多少次第一名就對，就是這裡的命中率。

[click] 法文這邊，剛才是我們自己換的編號，所以答案是現成的。[click] 給它新的編號，看能不能找到同一個子詞原來的編號。
-->

---
layout: stage
title: 查詞命中率
---

<LookupScene from="rates-before" to="french-after" />

<!--
一開始，從英文查中文，大概有一半能查對。[click] 等到訓練結束，就只剩下 1.2%。[click] 法文這邊掉得更快，原本有八成找得到，[click] 訓練才進行到 5%，就已經一次都查不到了。
-->

---
layout: stage
title: 換回 Prompt
---

<UnmaskedModelScene from="two-hit-rates" to="swap-source" />

<!--
現在我們確定，光看這張表，已經很難找到正確的翻譯了。[click] 那換回剛才的 Prompt，把「外面又下起大雨了」[click] 換成「姐姐把書借給弟弟」，還能幫它猜到下面那句英文嗎？
-->

---
layout: stage
title: 預測英文譯文
---

<UnmaskedModelScene from="frozen-unrelated" to="unmasked-correct" />

<!--
固定 Embedding 那組，[click] 換成正確原文，英文的誤差會從 1.13 降到 0.86 BPB。[click] 現在這一組，從 1.12 [click] 降到 1.09 BPB 左右，兩個數字已經很接近了。這跟我們預期的一樣。
-->

---
layout: stage
title: 從中文候選選字與 Mean
---

<UnmaskedModelScene from="rain-sentence" to="mean-scores" />

<!--
那如果我給它「今天下了一場大」，[click] 看它能不能從中文字裡面選到「雨」呢？[click] 兩組的誤差是 3.62 跟 3.75 BPB，還滿接近的。

前面連隨機向量都能拿到不錯的分數。[click] 也許這個模型只要分得出「書」跟「雨」，就能猜得還不錯。

[click] 先讓所有中文字共用一個平均向量。這下「書、雨、書」三個字看起來都一樣了。[click] 兩組的誤差都上升了。剛才已經很難查到正確翻譯的這組，也從 3.75 升到 4.32 BPB 左右。
-->

---
layout: stage
title: 交換標籤
---

<UnmaskedModelScene from="mean-dims" to="unmasked-shuffle" />

<!--
還記得我們前面的 Shuffle 嗎？[click] 向量都還是原來那一批，[click] 只是把哪個字配到哪個向量打亂。所以兩個「書」還是長一樣，只是拿到的不是原本的向量。

如果這個模型只要分得出哪些字一樣就夠了，[click] 那洗牌前後，誤差應該差不多。
-->

---
layout: stage
title: 兩組的 Shuffle
---

<UnmaskedModelScene from="frozen-shuffle" to="look-at-shuffle" />

<!--
看第一排。固定 Embedding 的時候，打亂配對，中文的誤差從 3.62 升到 4.24 BPB。[click] 下面這組，洗牌前後都是 3.75 左右，幾乎沒變。

[click] 所以如果只看 Mean，兩組都變差了。[click] 要看 Shuffle，這兩個模型的差別才看得出來。
-->

---
layout: stage
title: 把遮罩加回去
---

<MaskReturnsScene from="two-models" to="book-moves" />

<!--
剛才第二組有兩件事同時發生：從 book 查不到「書」，打亂中文的配對，它也不受影響。

那我就會想，如果想辦法讓它查得到，模型是不是就會用這個對應了？

[click] 所以我們加了第三組。它跟第二組一樣，Embedding 可以更新，[click] 只差在把遮罩加回去。這樣「書」不會再被當成錯的答案，就會留在原位。[click] 不過 book 還是會一直被訓練，所以它的向量會動。
-->

---
layout: stage
title: 三個模型的命中率
---

<MaskReturnsScene from="two-hit-rates" to="three-characters" />

<!--
那 book 動了以後，還找得到「書」嗎？

[click] 可以，命中率有 46.2%，跟第一組的 48.4% 很接近。所以翻譯的對應，這次有保住。

[click] 但這只代表我們拿詞典去查，查得到。模型自己在猜下一個字的時候，有沒有用到，還要另外測。
-->

---
layout: stage
title: 三個模型的 Shuffle
---

<MaskReturnsScene from="swap-labels" to="first-and-third" />

<!--
測法一樣是打亂配對。如果模型有在用這個對應，打亂以後就會猜得比較差；如果沒差，就代表它沒什麼在用。

[click] 這是三組打亂前的誤差，都差不多。[click] 打亂以後，第一組從 3.62 升到 4.24，它有在用。第二組幾乎沒變。

第三組既然查得到翻譯，照理說應該會像第一組。[click] 結果它只從 3.73 升到 3.79，反而比較像第二組。

[click] 所以第一組跟第三組，查詞的結果差不多，可是一個有在用，一個幾乎沒在用。那查詞的時候，到底漏看了什麼？
-->
