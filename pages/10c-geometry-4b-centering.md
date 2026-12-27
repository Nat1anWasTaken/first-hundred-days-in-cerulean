---
layout: stage
title: 所有點都留在原地
---

<CenteringScene from="two-points" to="labels-back" />

<!--
你看，[click] 我們剛才換了每個字配到哪個向量，[click] 可是這一整群點，其實一直都留在原來的位置。

[click] 所以接下來我們想試的一件事，就是把整群中文向量一起搬到另一個地方。
-->

---
layout: stage
title: Mean-Centering
---

<CenteringScene from="training-cloud" to="name" />

<!--
這一群是中文的向量，旁邊這一群是 Transformer 在訓練的時候讀過的向量。

[click] 我們分別算出這兩群向量的平均位置。這裡會按照每個 token 出現的頻率加權，出現越多次的，權重越高。[click] 然後把整群中文向量一起移過去，讓兩個中心重合。

你看，「書」跟「雨」之間的距離完全一樣，可是它們相對於訓練語言的位置變了。[click] 這個操作叫做 Mean-Centering。讀取和預測都用平移後的向量，整個模型不用重新訓練。
-->

---
layout: stage
title: 置中後從中文候選選字
---

<CenteringScene from="rows-return" to="gap-after" />

<!--
現在兩組都把字跟向量的配對放回原位，只移動整群中文向量。我們讓它們再從中文字裡面選一次「雨」。

你看，剛才交換配對，兩組還是差了快 0.7 BPB。[click] 現在只把整群向量移過去，兩組都猜得更準了。尤其是 Qwen3，從 4.39 降到 3.23 左右。自己練的這組從 3.62 降到 3.06 左右。

[click] 原本兩組差了 0.77 BPB，[click] 現在只差大概 0.17。
-->

---
layout: stage
title: 分給中文的機率
---

<LanguageShareScene from="own-model" to="difference" />

<!--
剛才我們是先假設下一個字是中文，[click] 再看它能不能挑到「雨」。[click] 那把整群向量搬過來，模型分給中文的機率也會變多嗎？

[click] 結果選語言這一項的誤差反而高了一點。[click] 這次進步的地方，是在一群中文字裡面，它比較會挑到對的那一個。兩個加起來，整體的誤差還是降了大概 0.5 BPB。
-->

---
layout: stage
title: 拿掉中文的詞頻
---

<FrequencyScene from="weighted-centers" to="equal-score" />

<!--
還有一件事。剛才算中心的時候，出現越多次的字，權重越高。所以雖然這個 Transformer 在訓練的時候沒讀過中文，我們在做這次平移的時候，其實額外用到了一份中文的詞頻統計。

[click] 那如果連這份統計都拿掉，讓每個向量的權重都一樣呢？

[click] 我們用這樣算出來的中心，再把整群中文向量移過去一次。

[click] 先看剛才的結果。沒有平移的時候是 3.62 BPB，用詞頻算中心再平移，降到 3.06 左右。

[click] 換成每個向量權重都一樣，是 3.01 左右。兩種算法都降了快 0.6，彼此只差 0.05。所以在選字這件事上，進步幾乎都來自平移本身，不是靠那份中文詞頻。

不過等權重也不是每一項都比較好。這張圖只看選字，如果把選語言也算進來，按詞頻加權的版本會稍微好一點。回頭測原來那幾種語言，等權重這組的誤差也稍微增加了。
-->

---
layout: stage
title: 「書」和 book 的距離
---

<FrequencyScene from="pair-before" to="pair-moved" />

<!--
我們先回到按詞頻加權的版本。剛才看的，都是它猜中文猜得準不準。可是在這張表裡，「書」跟英文的 book 之間也有一個距離。

[click] 把整群中文向量移過去，「書」跟其他中文字之間的距離都沒有改變，可是它跟 book 之間的距離變了。
-->

---
layout: stage
title: 再用中文預測英文
---

<EnglishAfterCenteringScene from="prompt" to="scan" />

<!--
我們一開始有看到，給模型一句中文原文，它可以從裡面拿到一些資訊，去猜下面那句英文。

那現在中文跟英文的相對位置變了，[click] 它從中文原文裡得到的幫助，會變多還是變少？
-->

---
layout: stage
title: 置中前後的英文譯文
---

<EnglishAfterCenteringScene from="empty-chart" to="compare-distances" />

<!--
我們再拿最開始那句「姐姐把書借給弟弟」來試。[click] 給它正確的中文原文，預測下面的英文，誤差原本是 0.86 BPB 左右。[click] 置中以後，反而升到了 0.92。

那會不會只是英文變難猜了？[click] 上面放無關的中文，誤差也有上升，可是只從 1.13 到 1.15。[click] 你看這兩欄，上下兩個數字的距離還縮小了一點。

所以在這個模型上，平移以後，它更會從中文字裡挑到對的字。可是用同一句中文去幫它猜英文，能省下來的 bit 反而少了一點。
-->

---
layout: stage
title: 四張縮影
---

<EnglishAfterCenteringScene from="centers-coincide" to="filmstrip" />

<!--
[click] （停一拍）
-->
