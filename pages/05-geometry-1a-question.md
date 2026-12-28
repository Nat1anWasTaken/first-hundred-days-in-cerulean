---
layout: stage
title: Seen Through Geometry
---

<ModelScene from="september-figure" to="predict" />

<!--
在講這個題目之前，我想先回到九月那張模型圖。[click] 模型讀到「書」的時候，會從 Embedding 這張表裡面拿出一個向量。[click] 等到它要預測下一個字，又會拿中間算出來的結果，跟表裡每一列做內積。

所以你看，左邊讀到「書」，跟右邊算「書」的分數，用的是同一個向量。
-->

---
layout: stage
title: 只有 Embedding 學過中文？
---

<ModelScene from="vectors" to="question" />

<!--
那我們走進這張表裡面看。每一列都是一個向量，可以想成空間裡的一個點。假設中文跟英文在這裡是對齊的，意思一樣的字就會靠在一起。

[click] 像「書」跟 book 就離得很近。那我當時想，一個在英文裡讀過很多次 book 的 Transformer，第一次拿到「書」的向量，有沒有可能就用得上它以前學過的東西？

[click] 可是一般的多語言模型，Embedding 跟中間的 Transformer 都讀過中文。所以最後它會用中文，很難看出光是這張表就給了它多少資訊。

[click] 所以我想問的是，如果整個模型裡面，只有 Embedding 學過中文，中間的 Transformer 從頭到尾都沒讀過中文，那它還能不能用得上中文？
-->

---
layout: stage
title: 四個部分的地圖
---

<ModelScene from="map" to="map" />

<!--
為了回答這個問題，我們後來做了一系列實驗，接下來會分成四個部分講。現在這四格都還是空的，每講完一個部分，我就把它填上去。

先從第一格開始。
-->

---
layout: stage
title: 固定 Embedding，重練 Transformer
---

<ModelScene from="original" to="read-chinese" />

<!--
要回答這個問題，我先訓練一個像剛才那樣、兩邊都讀過中文的多語言模型，[click] 只把它的 Embedding 留下來，固定住。[click] 中間整個 Transformer 都換掉，從頭開始練。

這個新的 Transformer 大約有三億個參數。[click] 我們讓它讀了兩百億個 token，裡面只有英文、西班牙文、德文跟俄文。[click] 等它練完，才把中文拿給它讀。
-->

---
layout: stage
title: 前人的做法
---

<PriorWorkScene from="separate" to="both-ends" />

<!--
Artetxe、Ruder 跟 Yogatama 在 ACL 2020 的這篇論文裡做過類似的實驗，他們把不同語言分開訓練的詞向量[click] 對齊，固定下來，再用英文訓練一個 BERT。

[click] 練完以後換其他語言來考。圖上的灰線是對照，是論文裡把所有語言放在一起訓練的 BERT。做文件分類的時候，兩種做法差不多，中文有 78.3 分，還比灰線的 66.2 高。到了問答，英文還是差不多，其他語言就都掉到灰線下面，中文只有 19.9，一起訓練的有 51.5。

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
前面我們把不想給模型看的語言都去掉了，所以左邊這個「書」，它一次都不會讀到。[click] 但在這裡還有個問題，就是右邊也有一個「書」。模型要預測下一個 token 的時候，會拿 Transformer 的輸出跟表裡每一列做內積，每個 token 都拿到一個分數。

[click] 這些分數再經過 softmax，變成機率，全部加起來剛好是 1。所以表裡每個 token，每一步都在分同一份機率。

[click] 比如說，現在正確答案是 book。訓練就是要讓 book 分到的機率越高越好，loss 才會下降。

[click] 那「書」呢？它每一步都在候選裡，卻一次都不會是正確答案。
-->

---
layout: stage
title: 模型學會避開中文
---

<SoftmaxScene from="gradient" to="avoid" />

<!--
所以每一步訓練，梯度都在告訴模型：把「書」的機率再壓低一點。

[click] 就算這張表固定住，內積的另外一邊，也就是 Transformer 算出來的向量，還是會變。[click] 它只要把輸出從「書」轉開，「書」的分數就降下來了。

[click] 這樣練完兩百億個 token，所有沒出現過的中文 token，在 softmax 裡都只分到很低的機率。模型一直在學的，就是避開這些 token。
-->

---
layout: stage
title: 訓練時的 Softmax Masking
---

<SoftmaxScene from="mask" to="evaluate" />

<!--
所以我們在訓練的時候，把所有在訓練資料裡沒出現過的 token，先從 softmax 的候選裡拿掉。機率只在出現過的 token 之間分，「書」也就不會再被壓低。

[click] 等到評測，再把整張詞表打開，中文 token 也一起分機率。
-->
