---
layout: stage
title: 換成猜「雨」
---

<RandomVectorsScene from="rain-sentence" to="frozen-score" />

<!--
剛才我們讓模型讀中文，猜下面那句英文。那如果接下來要猜的也是中文呢？

我們回到前面那句「今天下了一場大」，[click] 一樣只看它能不能從中文字裡面選到「雨」。原來的多語言模型，這一項的誤差是 [click] 1.457 BPB。只留下它的 Embedding，重練 Transformer 以後，變成 [click] 3.618。
-->

---
layout: stage
title: Random
---

<RandomVectorsScene from="random-model" to="random-unchanged" />

<!--
那 3.618 算不算好？我們可以拿另一個四語模型來比，它也是三億個參數。剛才那一組的 Embedding 是搬過來的，這一組連 Embedding 都是隨機初始化，從頭開始練。

[click] 它讀的一樣是英文、西班牙文、德文跟俄文，兩百億個 token。算 softmax 的時候，沒出現過的 token 也一樣先遮掉。

[click] 這些中文字在訓練資料裡一次都沒出現過，又被遮掉了，所以它們的向量從頭到尾都沒有更新。整個模型練完，「書」跟「雨」的向量還是當初隨機抽到的樣子。所以我們就叫它 Random。
-->

---
layout: stage
title: Random 猜「雨」
---

<RandomVectorsScene from="random-row" to="random-score" />

<!--
那我們回到剛才這張圖，讓 Random 也來猜「雨」。

[click] 結果是 3.498，甚至比拿到多語言 Embedding 的那一組還低一點。
-->

---
layout: stage
title: 書、雨、書
---

<RandomVectorsScene from="shu-and-rain" to="second-shu" />

<!--
那這些隨機向量還保留了什麼資訊？我們看「書、雨、書」。雖然向量是隨機抽的，[click] 可是第二次讀到「書」，拿到的向量跟第一次一模一樣。「雨」又是另外一個。

譬如一篇文章前面提過一個名字，後面很可能又會出現。假如模型在讀英文的時候學會利用這個規律，就算遇到一個從來沒看過的中文名字，也有機會用得上。
-->

---
layout: stage
title: Mean
---

<PairingScene from="two-models" to="mean-scores" />

<!--
那如果我們讓模型連哪些字一樣、哪些字不一樣都分不出來呢？

這兩個模型我們都試了一次。[click] 各自把訓練時用過的向量取平均，測試的時候，讓沒見過的中文字都用那個平均向量。這樣一來，「書、雨、書」讀進去，三個就都長一樣了。

[click] 兩組都變差了。拿到多語言 Embedding 的這組，誤差從 3.618 升到 4.33 左右。下面這組本來用的是隨機向量，誤差也從 3.498 升到 4.530。

所以就算模型不知道「書」是什麼意思，光是能分辨哪些字一樣、哪些字不一樣，就可能對預測有幫助。
-->

---
layout: stage
title: Shuffle
---

<PairingScene from="one-model" to="shuffle-score" />

<!--
那拿到多語言 Embedding 的這一組呢？除了能分辨哪些字一樣、哪些字不一樣，「書」配到哪個向量，還有沒有差？

[click] 如果我直接換一批隨機向量，向量有多長、彼此離多遠，都可能跟著變。到時候誤差變大了，也可能是因為整批向量的分布變了。

[click] 所以我把這些點都留在原位，[click] 只交換上面的字。你看，兩個「書」現在都拿到原本「雨」的向量。第一個字跟第三個字還是長一樣，「雨」也還是跟它們分得開。

實際做的時候，我們把整組中文字跟向量的配對打亂，讓同一個模型再猜一次。

[click] 打亂配對以後，猜中文字的誤差從 3.62 升到 4.24 BPB 左右。
-->

---
layout: stage
title: 打亂配對後預測英文
---

<PairingScene from="english-task" to="zh-mean" />

<!--
那「姐姐把書借給弟弟」這句中文，還能幫它猜到下面那句英文嗎？我們一樣把英文留在原位，只換上面那行中文。

原本給對中文，英文的誤差會從 [click] 1.13 降到 [click] 0.86。把配對打亂以後，原本是 [click] 1.10，換成正確原文也只降到 [click] 1.07 BPB 左右。[click] 跟剛才讓每個字都拿同一個向量差不多。
-->

---
layout: stage
title: 換成 Fake-French
---

<PairingScene from="french-task" to="fr-shuffle" />

<!--
剛才換過編號的法文也是一樣。原本給對法文，英文的誤差從 [click] 1.16 降到 [click] 0.77 BPB。[click] 洗牌以後，給哪一句法文都在 1.10 BPB 左右。換個 seed 從頭練一次，兩種語言都看到類似的結果。
-->

---
layout: stage
title: 換了配對，關係也變了
---

<PairingScene from="shuffled-pairing" to="pairing-only" />

<!--
同一個字每次出現都還是長一樣，整批向量也都還在。光是換了配對，原文對預測英文的幫助就幾乎消失了。

[click] 至於是不是因為「書」剛好跟 book 靠得近，光靠這個實驗還分不出來。[click] 因為我把「書」換到別的位置，它跟其他中文字的關係也一起變了。[click]
-->

---
layout: stage
title: 縮影 ①
---

<PairingFilmstripScene from="overview" to="part-two" />

<!--
前面我們看到，就算兩個「書」看起來還是一樣，只要換掉它原本配到的向量，對英文的幫助就幾乎消失了。

[click] 我一開始的猜想是，「書」跟 book 在這張表裡對得起來，所以模型處理 book 的經驗也能用在「書」上。如果這個解釋成立，那把兩種語言之間的對齊破壞掉，剛才看到的幫助應該也會跟著消失。
-->
