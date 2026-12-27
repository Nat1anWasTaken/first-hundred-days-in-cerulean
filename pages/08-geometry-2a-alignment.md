---
layout: stage
title: 破壞對齊
---

<BrokenAlignmentScene from="answer-is-book" to="table-only" />

<!--
我們有一組實驗，在跑之前就預期原本的對齊會被破壞。我們回到剛才正確答案是 book 的那一步。

[click] 這次我把「書」放回候選裡，[click] Embedding 也跟著訓練。現在每次預測 book，「書」都會被當成錯的答案。[click] 跟剛才不一樣的是，梯度這次還會一路傳回「書」自己的向量。

[click] 所以我想先直接看這張表。這樣練下去，從 book 還找不找得到「書」？
-->

---
layout: stage
title: 查詞
---

<LookupScene from="candidates" to="french-original" />

<!--
我們把英文詞的向量拿出來，[click] 到中文這一側去找，[click] 看排第一的是不是它的翻譯。[click] 譬如拿 book 去查，第一個找到的是不是「書」。在一批詞上算算有多少次能查對，就是這裡的命中率。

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
那如果讓它看得出第一個字和第三個字一樣，但換掉「書」原本配到的向量呢？

[click] 所以我把原來那些向量放回去，[click] 再交換「書」跟「雨」的標籤。兩個「書」還是會拿到同一個向量。如果這樣就夠了，[click] 洗牌以後，誤差應該差不多。
-->

---
layout: stage
title: 兩組的 Shuffle
---

<UnmaskedModelScene from="frozen-shuffle" to="look-at-shuffle" />

<!--
看第一排。固定 Embedding 的時候，打亂配對，中文的誤差從 3.62 升到 4.24 BPB。[click] 下面這組，洗牌前後都是 3.75 左右，幾乎沒變。

[click] 所以如果只看大家共用一個平均向量的結果，兩組都變差了。[click] 等到我們讓模型分得出哪些字一樣，只換掉「書」配到的向量，這兩個模型的差別才看得出來。
-->

---
layout: stage
title: 把遮罩加回去
---

<MaskReturnsScene from="two-models" to="book-moves" />

<!--
剛才的結果跟我們的猜想滿一致的。從 book 幾乎找不到「書」了，交換中文字的向量，對模型也幾乎沒影響。那如果這個對應關係還留著呢？

我們還有另一組實驗。[click] 這次 Embedding 一樣可以更新，[click] 可是把前面那個遮罩加回去。「書」既沒有被讀到，也不在候選裡，所以它會留在原位。[click] 模型還是會常常讀到 book，所以 book 的向量會跟著變。
-->

---
layout: stage
title: 三個模型的命中率
---

<MaskReturnsScene from="two-hit-rates" to="three-characters" />

<!--
這一組從英文找中文，[click] 還有 46.2% 查得到正確的翻譯。跟第一組的 48.4% 滿接近的。

這是我們拿著詞典，去查這張表的結果。[click] 那 Transformer 在猜下一個字的時候，有多依賴表裡原本的配對？
-->

---
layout: stage
title: 三個模型的 Shuffle
---

<MaskReturnsScene from="swap-labels" to="first-and-third" />

<!--
我們一樣讓它分得出「書」跟「雨」，只打亂配對。[click] 如果查詞看到的這種對應就夠了，兩組洗牌以後，誤差應該會增加得差不多。

[click] 結果第一組從 3.62 升到 4.24 BPB。這一組呢？原本是 3.73，[click] 洗完也才 3.79 左右。

[click] 明明從英文去查中文，兩組都差不多有一半查得對。那我們查詞的時候，到底漏看了什麼？
-->
