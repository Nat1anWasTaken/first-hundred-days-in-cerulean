---
layout: stage
title: 11/20 的實驗筆記
---

<NoteScene from="results" to="shower-idea" />

<!--
這是我十一月二十號的實驗紀錄。上面這幾行，是我那天跑出來的結果，還有接下來打算試的資料配方。

[click] 然後我那天洗澡的時候，想到了一個自己滿感興趣的問題，就順手記在下面這一段。
-->

---
layout: stage
title: Seen Through Geometry
---

<NoteScene from="question" to="two-points" />

<!--
拿我們後來做的中文這一組來說，如果整個模型裡面，只有 Embedding 學過中文，中間的 Transformer 從頭到尾都沒讀過中文，那它還能不能用得上中文？

一般的多語言模型，Embedding 跟中間的 Transformer 都讀過中文。所以最後它會用中文，很難看出光是這張表就給了它多少資訊。

[click] 我當時想，假設「書」跟 book 的向量離得很近。那一個在英文裡讀過很多次 book 的 Transformer，第一次拿到「書」的向量，有沒有可能就用得上它以前學過的東西？
-->

---
layout: stage
title: 讀取和預測用同一張表
---

<ModelScene from="september-figure" to="predict" />

<!--
這裡我用的是九月那張模型圖。[click] 模型讀到「書」的時候，會從這張表裡面拿出一個向量。[click] 等到它要預測下一個字，又會拿中間算出來的結果，跟表裡每一列做內積。

所以你看，左邊讀到「書」，跟右邊算「書」的分數，用的是同一個向量。
-->

---
layout: stage
title: 固定 Embedding，重練 Transformer
---

<ModelScene from="original" to="read-chinese" />

<!--
所以我先訓練一個有讀過中文的多語言模型，[click] 只把它的 Embedding 留下來，固定住。[click] 中間整個 Transformer 都換掉，從頭開始練。

這個新的 Transformer 大約有三億個參數。[click] 我們讓它讀了兩百億個 token，裡面只有英文、西班牙文、德文跟俄文。[click] 等它練完，才把中文拿給它讀。
-->

---
layout: stage
title: 前人的做法
---

<PriorWorkScene from="separate" to="both-ends" />

<!--
以前也有人做過滿接近的實驗。他們把不同語言分開訓練的詞向量[click] 對齊，固定下來再訓練模型。做文件分類的效果還不錯，到了問答，跟他們論文裡主要的做法就差了一截。

[click] 我們這次拿的是同一個多語言模型裡一起學出來的向量，[click] 而且讀跟寫都用得到這張表。
-->

---
layout: stage
title: 中文 token 出現 0 次
---

<TokenCountScene from="data" to="count-chinese" />

<!--
要說這個 Transformer 沒讀過中文，[click] 我們就把挑出來的中文 token 一個一個去查。這批編號在四語的訓練資料裡，出現的次數都是零。
-->

---
layout: stage
title: Fake-French
---

<TokenCountScene from="french" to="fake-unread" />

<!--
我也想看看，換成一種跟英文比較接近的語言會怎麼樣。拿法文來說，[click] 就算我把法文文章都拿掉，這句話裡還是有好幾個編號，模型讀英文的時候就遇過了。

所以我們把這句法文留下來，[click] 換掉底下這排主要子詞的編號。[click] 原來的多語言模型有學過這些新編號，[click] 重練的 Transformer 一次都沒讀過。這組我們叫它 Fake-French。
-->

---
layout: stage
title: 輸出端的「書」
---

<SoftmaxScene from="never-read" to="never-answer" />

<!--
剛才查的是模型讀進去的東西。[click] 我後來發現，右邊其實還有一個「書」。

[click] 比如說，現在正確答案是 book。[click] 其他分數不變，我只要把「書」的分數拉高一點，book 分到的機率就會變小，loss 就變大了。[click] 那我們又把中文拿掉了，所以「書」每一步都在候選裡，卻一次都不會是正確答案。
-->

---
layout: stage
title: 梯度能傳到哪裡
---

<SoftmaxScene from="two-vectors" to="push-down" />

<!--
就算我把這張表固定住，[click] 內積的另外一邊，也就是 Transformer 算出來的向量，還是會變。[click] 它還是有辦法學會把「書」的分數壓低。

那最後如果它用不上中文，我怎麼知道是這張表給的資訊不夠，還是我在訓練的時候一直教它避開中文？
-->

---
layout: stage
title: 訓練時的 Softmax Masking
---

<SoftmaxScene from="baseline-590" to="mask-frozen" />

<!--
當時我們有一個從頭訓練的四語基準組，已經跑到第 590 步。[click] 我們在那裡停下來，從頭重跑。[click] 這次算 softmax 的時候，所有在訓練資料裡沒出現過的 token，先從候選裡拿掉。[click] 等到評測，再把整張詞表打開。

[click] 後來只重練 Transformer 的那一組，也用了這個遮罩。
-->
