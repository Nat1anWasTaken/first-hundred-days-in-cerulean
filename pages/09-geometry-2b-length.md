---
layout: stage
title: 查詞只看方向
---

<ArrowLengthScene from="direction-only" to="scale-of-groups" />

<!--
因為 BLI P@1 只看方向，不看長度。[click] 所以就算我把 book 沿著原來的方向拉長，它跟「書」的夾角沒變，[click] 查詞的結果也一樣。

[click] 可是 Transformer 讀到的是整個向量，長度也包含在裡面。[click] 我們把訓練完的向量分兩組來量，英、西、德、俄這一組的尺度，已經是中文的 5.6 倍了。

模型平常讀到的向量這麼長。現在換成「書」，會不會因為向量太短，模型就用不太上了？
-->

---
layout: stage
title: 只放大輸入
---

<ScaleInputScene from="read-from-table" to="only-reading-longer" />

<!--
最直接的做法，就是把中文向量放大。[click] 可是我們這張表還有一個用途。模型預測下一個字的時候，也用這些向量算分數。

[click] 我們試過把沒見過的那些向量兩邊一起放大，[click] 結果連英文都變難猜了。英文的 BPB 從 1.12 升到 1.71。[click] 那我想看的是它讀進來的向量會不會太短，[click] 所以這次只在讀到中文的時候把它放大。
-->

---
layout: stage
title: 放大後的誤差
---

<ScaleTestScene from="reference" to="improvement" />

<!--
[click] 原本的誤差是 3.73 左右，[click] 放大以後降到 3.40。[click] 比一開始固定 Embedding 的 3.62 還低。

[click] 這個改善有兩種可能。也許放大以後，模型終於又用得上「書」原本配到的向量。也可能放大以後，模型更容易看出哪兩個字一樣，換個配對也有同樣的效果。
-->

---
layout: stage
title: 打亂配對再放大
---

<ScaleTestScene from="pairing-returns" to="columns-become-rows" />

<!--
那我們把「書、雨、書」拿回來。[click] 下面這排做了 Shuffle，兩個「書」看起來還是一樣，可是它們拿到的已經不是原本的向量，也就是說，原來的配對被破壞了。現在照剛才的倍數再放大一次。

如果只是更容易分辨哪些字一樣，換完應該也會進步這麼多。如果改善跟原本的配對有關，洗牌後再放大，幫助就會變小。

上面這一排，放大以後，誤差從 3.73 降到 3.40 BPB 左右。[click] 下面這一排，用同一批向量，放大同樣的倍數，只換了哪個字拿哪個向量，[click] 3.79 就只降到 3.77。

[click] 換個方向看。左邊這一欄，洗牌前後的兩個數字很近。[click] 右邊放大以後再洗牌，誤差就從 3.40 升到了 3.77。

[click] 所以放大以後，模型確實更依賴原來的配對。
-->

---
layout: stage
title: 三個模型
---

<ThreeModelsScene from="frozen-on-top" to="seed-43" />

<!--
可是你看，放大這組猜中文字已經比一開始還準了，洗牌前後的距離還是沒有第一排那麼大。[click] 換一個 seed 重練，也看得到同樣的結果。
-->

---
layout: stage
title: 換成 Fake-French
---

<ThreeModelsScene from="seed-42-again" to="fake-french-scaled" />

<!--
[click] 再看我們換過編號的法文。[click] 第一排，原本是 3.06，[click] 洗牌後就升到 4.54 BPB 左右。[click] 最下面這排，即使把輸入放大，洗牌也只從 3.68 升到 3.96 左右。
-->

---
layout: stage
title: 方向也會改變
---

<TurningScene from="unit-arrows" to="end-of-training" />

<!--
剛才我把 book 畫成只會變長。[click] 其實它也可以往旁邊轉一點。你看，現在離它最近的中文字還是「書」，查詞一樣算對，可是兩個字的相對位置已經變了。

[click] 而且剛才是模型練完了，我才把中文輸入放大。整個訓練過程裡，book 的長度跟方向都可以變。
-->

---
layout: stage
title: 訓練時固定長度
---

<TurningScene from="back-to-start" to="second-update" />

<!--
那如果我從第一步開始，就讓每個向量維持自己原來的長度，只讓它轉方向呢？

做法其實很簡單。[click] 我們一樣讓 Optimizer 正常更新，[click] 只是每次更新完，就沿著更新後的方向，把向量縮放回它原本的長度。

[click] 所以你可以看到，book 的箭頭可以往不同方向轉，但是每次更新完，它的尖端都會回到這個圓上。
-->

---
layout: stage
title: 只改方向：中文
---

<DirectionOnlyScene from="third-row-open" to="chinese-shuffle" />

<!--
我們想知道的是，這樣能不能保住模型對原配對的依賴。跟剛才一樣，同一個字每次出現都用同一個向量，再看打亂配對會損失多少。

[click] 如果原本的落差主要來自長度，那這次洗牌的影響，應該就會接近最初固定 Embedding 的那一組。

只改方向這組，猜中文字的誤差[click] 從 3.51 [click] 到 3.63 BPB 左右。
-->

---
layout: stage
title: 只改方向：Fake-French
---

<DirectionOnlyScene from="fake-french" to="compare-rows" />

<!--
再看 Fake-French，[click] 從 3.82 [click] 到 4.12 左右。[click] 兩次洗牌，下面這排的兩個點都比第一排靠得近很多。

所以在這次訓練裡，即使每個向量都維持原來的長度，光是讓訓練語言的向量改變方向，模型對原配對的依賴還是弱了很多。
-->

---
layout: stage
title: 完整詞表的誤差
---

<DecompositionScene from="cost-of-shuffling" to="overall-gap" />

<!--
就拿 Fake-French 來看，第一組洗牌的影響接近第三組的五倍。[click] 那如果我從頭到尾都沒換過配對，只看它們平常預測下一個字的分數呢？

[click] 一組是 4.150，一組是 4.212，[click] 只差了 0.062 BPB。
-->

---
layout: stage
title: 拆開 0.062
---

<DecompositionScene from="share-of-fake-french" to="parts-joined" />

<!--
還記得前面我們猜「雨」的時候，把這個分數拆成兩部分嗎？同樣地，我們可以先看模型分了多少機率給 Fake-French，[click] 再看它在這些候選裡，有沒有選到對的字。

[click] 只讓向量改方向的這組，分給 Fake-French 的機率更多了。[click] 可是在 Fake-French 裡面，反而更難猜到正確的字。[click] 兩邊一加，幾乎剛好抵銷。

所以看整體分數，這兩個模型很接近。要知道它們有多依賴原本的配對，我們得真的把配對換掉，再看各自損失多少。
-->

---
layout: stage
title: 縮影 ②
---

<FilmTwoScene from="arrows-return" to="part-three" />

<!--
[click] [click] 剛才我們改了好幾次 Embedding，Transformer 讀的訓練資料一直都一樣。它雖然沒讀過中文，可是同時讀過英文、西班牙文、德文跟俄文。所以它其實已經有用同一個模型處理好幾種語言的經驗了。

那如果我讓這個 Transformer 從頭到尾只讀英文，它還能不能用上中文？
-->
