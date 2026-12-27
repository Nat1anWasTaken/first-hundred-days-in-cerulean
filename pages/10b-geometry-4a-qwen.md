---
layout: stage
title: 借用現成的 Embedding
---

<BorrowedModelsScene from="own-model" to="trained" />

<!--
我們得先從頭訓練一個會中文的多語言模型。練完以後，整個模型裡面又只留下這張表。

[click] 那我能不能省掉這一步，[click] 直接借用一個現成模型的 Embedding？

所以我們找了一個 Qwen3-0.6B-Base，[click] 把它的 Embedding 拿出來，固定住。[click] 下面一樣接一個隨機初始化的三億參數 Transformer，[click] 用前面那份英、西、德、俄的資料，從頭訓練兩百億個 token。
-->

---
layout: stage
title: 兩張表的英文預測
---

<BorrowedModelsScene from="prompt" to="qwen-correct" />

<!--
我們先拿剛才那句「姐姐把書借給弟弟」，看看借來的這張表能幫多少忙。

[click] 上面放一句無關的中文，兩組的英文預測誤差都在 1.13 BPB 左右。[click] 換成正確原文，自己訓練的這張表降到 0.86，[click] 借來的 Qwen3 那張也降到 0.89。兩組都能從中文原文裡讀到一些有用的資訊。
-->

---
layout: stage
title: 換成猜中文
---

<BorrowedChineseScene from="rain" to="gap" />

<!--
那如果接下來要猜的也是中文呢？

這次一樣，[click] 先看已經知道下一個字是中文以後，它能不能選到「雨」。[click] 把整批中文句子的結果算出來，[click] 換成 Qwen3 的 Embedding，[click] 這一項的誤差多了 0.77 BPB。
-->

---
layout: stage
title: 差距來自配對嗎
---

<BorrowedChineseScene from="own-pairing" to="what-stayed" />

<!--
那有沒有可能是我們自己訓練出來的這張表，中文字跟向量的配對，對模型預測中文特別有幫助？

如果這個差距主要是這樣來的，[click] 那我把兩邊的配對都打亂，自己訓練的這一組應該會退步更多。這樣一來，兩個模型的表現應該就會接近很多。

[click] 結果兩邊都變差了。可是原本差了 0.77，打亂以後，[click] 還是差了將近 0.7。

[click] 那這兩張表裡面，還有哪些東西是我們剛才洗牌的時候沒有改變的？
-->
