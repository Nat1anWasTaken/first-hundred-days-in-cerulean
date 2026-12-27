---
layout: stage
title: 遮罩的影響
---

<MaskEffectScene from="two-models" to="bpb" />

<!--
我想知道這個影響到底有多大，就另外練了兩個一億五千萬參數的小模型。兩邊固定同一張表，讀一樣的資料，[click] 只有一邊在訓練時加了遮罩。

[click] [click] 譬如「今天下了一場大」，[click] 下一個字是「雨」。如果模型給「雨」的機率很低，[click] 可能是所有中文字加起來就只分到一點點。[click] 也可能它很確定下一個字是中文，可是在中文裡面，它覺得別的字更合理。

我原本比較擔心的是第一種。所以我把這兩部分分開看。[click] 接下來我們都用 BPB 來量預測誤差，就是平均每個 byte 要花多少個 bit。模型猜得越準，數字就越低。
-->

---
layout: stage
title: 從中文候選選字
---

<MaskEffectScene from="models-return" to="same-vector" />

<!--
結果兩個模型分給中文的機率差不多。差別出在這裡。[click] 假如已經知道下一個字是中文，它能不能從這些字裡面挑到「雨」？

我們拿整批中文句子來算，[click] 原本的誤差是 4.47 BPB。[click] 訓練時加了遮罩，就降到 4.19 左右。

[click] 這裡我覺得滿有意思的是，兩個模型從頭到尾拿的都是同一張 Embedding，連「雨」的向量都一模一樣。
-->

---
layout: stage
title: 讀中文，預測英文
---

<MaskEffectScene from="rain-again" to="predicts-english" />

<!--
剛才要猜到「雨」，[click] 模型得看懂前面的中文，[click] 最後還得把「雨」這個中文字選出來。那如果我只想看它從前面的中文讀到了什麼，[click] 我可以讓它猜一個它本來就很熟悉的語言，像英文。

直接叫它翻譯，萬一它沒寫好，我還是很難知道它看懂了多少。所以英文譯文我先給它，看看有了這句中文，這段英文會不會變得比較好猜。
-->

---
layout: stage
title: Prompt
---

<PromptScene from="demonstrations" to="swap-and-rescan" />

<!--
這就是模型在測試的時候看到的 Prompt。前面三組先示範中文接英文。[click] 到第四組，我放進「姐姐把書借給弟弟」，[click] 下面這句英文也是我給的。

[click] 我們一路算它預測這句英文的時候，給正確答案多少機率。比如說讀到最後這個 a，下一個詞是 book，它給 book 多少機率？

可是光看前面的英文，它可能就猜得到了。[click] 所以我只把上面那一行換成「外面又下起大雨了」。前面三組一樣，底下這句英文也完全一樣，再算一次。
-->

---
layout: stage
title: 無關中文與正確原文
---

<PromptScene from="two-conditions" to="score-title" />

<!--
我們用 FLORES+ 裡的 1,012 組句子做這個比較。大家現在看到的是一個例子，等一下的數字是把整批英文譯文一起算出來的。

[click] 左邊是上面放了一句無關的中文，[click] 右邊換成正確的中文原文。[click] 如果右邊的誤差比較低，就表示這句中文真的有幫上忙。
-->

---
layout: stage
title: 訓練兩個 300M 模型
---

<TrainedModelsScene from="multilingual" to="train" />

<!--
測試的方法有了，接下來就是我們第一個正式的實驗。這裡要比兩個模型，大小都是三億個參數。

左邊這個是完整的多語言模型，Embedding 跟 Transformer 都是從頭一起練的。它總共讀了兩百四十億個 token，裡面兩百億是英文、西班牙文、德文跟俄文，另外再加中文跟 Fake-French 各二十億。

[click] 右邊這個，我們直接把左邊練好的 Embedding 搬過來，固定住。[click] Transformer 重新隨機初始化，[click] 只讀那四種語言的兩百億個 token。訓練的時候，也加上剛才講的遮罩。

所以兩個模型用的是同一張表，可是右邊的 Transformer 從來沒讀過中文。等一下就用剛才的 Prompt 來考它們。
-->

---
layout: stage
title: 完整多語言模型
---

<FirstResultScene from="multilingual-model" to="multilingual-correct" />

<!--
先看原來的多語言模型。它的 Embedding 跟 Transformer 都學過中文，換成正確原文以後，英文的預測誤差從 [click] 1.17 降到 [click] 0.73 BPB 左右。
-->

---
layout: stage
title: 只有 Embedding 學過中文
---

<FirstResultScene from="keep-embedding" to="frozen-correct" />

<!--
接著，我們只留下它的 Embedding，[click] 中間換成只讀過英、西、德、俄的 Transformer。上面放一句無關的中文，預測下面的英文，平均每個 byte 要花 [click] 1.13 個 bit。[click] 換成正確的中文以後，只要 0.86。

這個 Transformer 在訓練的時候沒讀過這些中文 token。可是現在給它一句中文，裡面確實有一些資訊，能幫它預測下面這句英文。
-->
