---
layout: default
class: dense
title: 中文原文能幫助英文預測
clicks: 3
---

# 中文原文能幫助英文預測

<ModelBadge />

<ChartP1Reading :step="$clicks" />

<!--
我們先把剛剛介紹的 **Frozen（詞表凍結版）** 模型拿來用，這個模型只有 Embedding 學過中文。

那怎麼知道模型讀不讀得懂中文？

我現在只想測試它**讀取中文**的能力，所以我讓它讀中文，但是預測它本來就很熟悉的英文，這樣可以排除模型不知道怎麼**說**中文的影響，

[click] 具體來說，我們可以讓模型**預測看看一句話的譯文**，

如果模型真的讀得懂中文，在我們給他和目標句子**毫無關聯的原句**讓他預測看看下面的句子時，它**應該會很困惑**，而在給他一個**正確原句**時，它應該就會**預測得比較好**。

我們可以把下面的**譯文固定**，分別給模型**無關原文**和**正確原文**，看模型預測的誤差差了多少，來衡量模型是不是真的讀得懂中文

[click] 我們用 **BPB** 來衡量整句譯文的預測誤差，越低越好。

當上面放的是一句無關的中文，Frozen 的誤差是 **1.128**。

[click] 換成正確的中文原文之後，降到了 **0.857**。中間相差的 **0.271**，就是中文原文帶給模型的幫助。

不過，我接下來想知道的是，這個幫助真的來自我們學到的**字詞向量配對**嗎？

備查（不用念）｜BPB = bits per byte。FLORES+ 1,012 組，固定前三組示範，計算參考譯文整句的 BPB。主表用 seed 42。Frozen 換 seed 43 仍從 1.135 降到 0.839。Multilingual 從 1.175 降到 0.727。
-->

---
layout: default
class: dense
title: 打亂字詞配對，幫助幾乎消失
clicks: 2
---

# 打亂字詞配對，幫助幾乎消失

<ModelBadge variant="Shuffle" />

<ChartP1Shuffle :step="$clicks" />

<!--
所以我用了**同一個 Frozen 模型**，在評測時做了一個 **Shuffle** 的動作，把中文字跟向量的配對打亂，

譬如說，原本「書」對應到這個向量，

[click] 現在我讓它拿到「雨」的向量。這樣的話，整組向量都還在，**同一個字每次出現也仍然會拿到同一個向量**，只有**每個字拿到的是哪一個向量改變了**。

**如果模型依賴的不是這些原本的配對**，那我們應該還是可以**看到差不多的幫助**。

[click] 但我們可以看到，原本 **0.271** 的幫助，現在只剩下 **0.030**，將近九成都消失了。所以模型確實有利用到我們原本學到的**字詞向量配對**。

備查（不用念）｜Shuffle 不用重練，只在評測時打亂，句長和標點不變。洗牌後無關中文 1.104、正確原文 1.074。Fake-French 在 Frozen 上的原文幫助也從 0.388 降到 0.002。Shuffle 在同一語言的未見 token 之間重排，無法單獨分離跨語言對齊的貢獻。圖中貓留在原位只是示意。
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="write" />

<!--
那確實，模型看起來可以在 Embedding 被凍結的情況下讀得懂中文

那我們知道一個模型**不只是讀輸入**，**也會做輸出**，

在我們嘗試完模型**讀不讀得懂**以後，我們可以來看看

**模型有辦法在輸出時選對中文字嗎？**
-->

---
layout: default
class: dense
title: 怎麼評估模型選中文字的能力？
clicks: 2
---

# 怎麼評估模型選中文字的能力？

<div class="token-choice">

<TokenChoiceDiagram :step="$clicks" />

<div class="formula" v-click="2">

$$-\log P(\text{弟弟} \mid x) = \underbrace{-\log P(\text{中文} \mid x)}_{\text{分給中文}} + \underbrace{-\log P(\text{弟弟} \mid \text{中文}, x)}_{\text{中文候選內選字（只評這項，BPB ↓）}}$$

</div>
</div>

<style>
.token-choice {
  margin: auto 0;
}

.slidev-layout.dense .token-choice .formula {
  margin-top: 1.25rem;
}
</style>

<!--
那我們一樣拿剛剛的「姐姐把書借給弟弟」這句話來看。這次我們**不做翻譯**，改成後面的「弟弟」拿掉，
讓模型**看著中文預測下一個詞**。

不過這裡有一個問題，我們的 Transformer **從頭到尾都沒有看過中文**，所以它有可能根本就**不覺得，自己接下來應該要輸出中文**。

[click] 所以我們可以把模型預測「弟弟」的機率拆成兩個部分。第一個是，模型把多少機率分給了中文。

[click] 第二個是，在它分給中文的這些機率裡面，又有多少分給了正確答案「弟弟」。

我們想知道的是，如果我們已經知道**下一個詞一定是中文**，那在所有中文候選裡面，它有沒有辦法**選到正確的那個詞**？

所以評分的時候，我們**只看第二個部分**。

剛剛的「弟弟」只是一個例子，實際上我們會把**整份中文測試資料**都拿來算，一樣用 BPB，越低越好。

備查（不用念）｜圖上的比例只是示意。評分時把模型分給中文候選的機率重新正規化成總和為 1，再看正確答案佔多少，並沒有額外給模型任何提示。猜中「弟弟」的機率 = 分給中文的機率 × 中文候選內選「弟弟」的機率，取 log 後拆成兩項相加。
-->

---
layout: default
class: dense
title: 隨機的 Embedding 也能選中文字？
clicks: 4
---

# 隨機的 Embedding 也能選中文字？

<ChartP1Chinese :step="$clicks" />

<!--
那我們先拿剛才的兩個模型來試試看。

[click] Embedding 和 Transformer 都學過中文的 Multilingual，誤差是 **1.457**。

[click] 只有 Embedding 學過中文的 Frozen，誤差是 **3.618**，確實差了滿多的。

不過我接下來想知道的是，那如果連 Embedding 都沒有學過中文，會差多少？

[click] 所以我又從頭訓練了一個模型，一樣只讓它讀英、西、德、俄這四種語言。只是這次它的 Embedding 也從隨機初始化開始一起訓練。

因為**中文從來沒有出現在訓練資料裡**，**也沒有被列入訓練時的預測候選**，所以這些中文字的向量，從頭到尾都停留在一開始隨機初始化的狀態。我們就叫它 **Random**。

我原本預期，連 Embedding 都沒學過中文，那它應該會比 Frozen 更差。

[click] 結果它拿到 **3.498**，反而比 Frozen 還好一點。

那為什麼一群隨機的向量，也可以拿到這樣的成績？

備查（不用念）｜Random 是另一個獨立重練的 300M 模型，同樣四語 20B、seed 42。它和 Frozen 不只中文向量不同，連 Transformer 都是另一次訓練的結果，所以 0.120 的差距不能直接歸因於中文向量本身。
-->

---
layout: default
class: dense
title: 打亂原配對，中文選字誤差上升
clicks: 2
---

# 打亂原配對，中文選字誤差上升

<ChartP1ChineseShuffle :step="$clicks" />

<!--
我們來看 Random 的向量。這些向量雖然是隨機的，但同一個字每次出現，拿到的都是同一個向量。

譬如一篇文章前面提過某個人名，後面很可能又會再提到一次，這種重複出現的規律，可能就幫上了一點忙。

那剛才 Frozen 拿到的 **3.618**，會不會也只是靠認得哪些字重複出現？它到底有沒有利用到我們原本學到的字詞向量配對？

[click] 所以我們回到剛剛那個 Frozen，只在評測的時候做一次 Shuffle。

還記得我們把「書」和「雨」的向量交換之後，兩個「書」拿到的向量還是一樣的。所以如果模型只需要知道哪些字曾經出現過，打亂配對之後，表現應該不會有太大的變化。

[click] 但我們可以看到，誤差從 **3.618** 升到大約 **4.242**，多了 **0.624** BPB。

所以雖然它選中文字還選得不太準，但原本學到的字詞向量配對，確實也有在幫助它預測中文。

所以**接下來，我們也會用打亂配對之後，誤差增加了多少，來衡量模型有多依賴原本的配對。**

備查（不用念）｜Shuffle 不用重練，只在評測時把未見中文字的向量重新配對，點集和同字同向量都不變。Shuffle 同時破壞跨語言對應與中文字之間有意義的關係，無法單獨分離跨語言對齊的貢獻。重複出現能幫多少，只是推測：另一個評測干預 Mean 把所有未見中文字換成同一個平均向量（取該模型自己訓練語言向量的平均，Frozen 和 Random 各算各的），讓模型分不出哪些字相同：Mean on Frozen 約 4.331（Frozen 3.618），Mean on Random 4.530（Random 3.498）。但 Mean 同時移走了原配對，兩者的貢獻無法完全分開。Random 是獨立重練的模型，和 Frozen 的差距也不能直接歸因於向量。
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
clicks: 1
---

<QuestionMap :current="$clicks >= 1 ? 'break' : 'align'" />

<!--
前面兩個實驗，我們都發現模型會用到原本的字詞向量配對：讀中文的時候是這樣，選中文字的時候也是這樣。

那我接下來想知道的是，模型用到的，是不是**「書」靠近 book** 這件事？也就是說，它是不是**借用了自己處理 book 的經驗**，來處理「書」？

不過光靠前面的 Shuffle，還回答不了這個問題。因為洗牌的時候，我們不只打亂了中文跟其他語言之間的對應，**連中文字彼此之間有意義的關係也一起打亂了**。

所以我想從兩個方向來看：一個是**刻意把對齊破壞掉**，一個是**想辦法把對齊保住**，看看模型分別會變成什麼樣子。

[click] 那我們先從破壞開始。**如果把跨語言的對齊破壞掉，前面看到的幫助還會在嗎？**
-->

---
layout: default
class: dense
title: 怎麼破壞跨語言的對齊？
clicks: 3
---

# 怎麼破壞跨語言的對齊？

<BreakAlignmentDiagram :step="$clicks" />

<!--
要破壞對齊，我們先回到 Frozen 訓練時的情況。

假設模型正在讀這句英文，下一個詞應該是 book。模型會拿輸出向量 h 跟每個候選的向量算分數，而在 Frozen 的表裡，「書」的向量就在 book 旁邊，這就是我們說的**對齊**。

其實我前面沒有特別講，到目前為止的每一個模型，訓練時都有加一個 **Softmax 遮罩**，因為訓練資料裡沒有中文，所以訓練的時候，我們直接**不把中文列入預測候選**。

[click] 那第一步，我們把這個遮罩拿掉。拿掉之後，「書」每一步都在候選裡，但因為訓練資料裡沒有中文，它**從來都不會是正確答案**，所以模型每一步都會想辦法**壓低「書」的分數**。

不過在 Frozen 裡，詞向量是凍結的，所以「書」的向量本身還是不會動。

[click] 所以第二步，我們把 Embedding 也解凍。這樣一來，**「書」的向量也會被更新**，離開原本 book 旁邊的位置。

[click] 其他設定都跟 Frozen 一樣：從**同一張 Multilingual 表**出發，重新訓練一個 **300M** 的 Transformer，一樣是**四種語言共 20B**，中文的訓練資料**依然是 0**。

我們就用這個方式，**刻意破壞跨語言的對齊**。

如果我們的猜想成立，模型真的是靠對齊，那前面看到的兩項，**讀中文時的原文幫助**，還有**選字時對原配對的依賴**，也都應該跟著消失。

備查（不用念）｜這組和 Frozen 同時改了兩件事：拿掉遮罩、解凍 Embedding。只拿掉遮罩、不解凍時，詞向量不會動，被改變的是 Transformer 的輸出 h（150M 遮罩消融見 Q&A 備用頁最後一頁）。300M、四語 20B、seed 42。圖中角度與長度只是示意。
-->

---
layout: default
class: dense
title: 對齊消失後，模型還用得上中文嗎？
clicks: 3
---

# 對齊消失後，模型還用得上中文嗎？

<div class="cols-40-60 break-result">
<div class="stack">

<div class="formula">

$$\cos(\mathbf{e}_{\text{book}}, \mathbf{e}_{\text{書}}) = \frac{\mathbf{e}_{\text{book}} \cdot \mathbf{e}_{\text{書}}}{\lVert \mathbf{e}_{\text{book}} \rVert \, \lVert \mathbf{e}_{\text{書}} \rVert}$$

</div>

<CosineLookupDiagram />

<p class="lookup-note"><strong>BLI P@1</strong>：以 cosine 為基礎排序中文候選，第 1 名是詞典翻譯的比例</p>

</div>

<ChartAlignmentResults :step="$clicks" />

</div>

<style>
.dense .break-result {
  align-items: center;
  margin: auto 0;
}

.slidev-layout.dense .break-result .lookup-note {
  font-size: 15px;
}
</style>

<!--
在看結果之前，我們要先有辦法確認：**對齊真的被破壞了嗎？**

這裡我們用的是一個查詞的方法，叫 **BLI**。拿 book 的向量，跟每一個中文候選算 **cosine similarity**，也就是看兩個向量的**方向**有多接近。要注意的是，cosine **只看方向，不管向量有多長**。

我們以這個分數為基礎，把中文候選排名，如果第一名剛好是詞典裡的翻譯「書」，就算查到了。所有查的英文詞裡，**第一名是詞典翻譯的比例**，就是 **BLI P@1**。

[click] 在做完我們的操作後，在 Frozen 上用英文查中文，有 **48.4%** 查得到詞典翻譯；拿掉遮罩、又解凍之後的 Unfrozen，只剩 **1.2%**。**對齊確實被破壞掉了。**

[click] 接著看**讀不讀得懂中文**。Frozen 的原文幫助是 **0.271** BPB，Unfrozen 只剩 **0.028**，跟前面把 Frozen 洗牌後的 **0.030** 差不多，中文原文**幾乎幫不上忙**。

[click] 最後是**選中文字**。Frozen 洗牌後誤差多了 **0.624** BPB；Unfrozen 洗牌前後的差距**大約是 0**，選字時**幾乎沒在用原本的配對**。

所以在我們把跨語言的對齊破壞掉之後，不管是讀中文時得到的幫助，還是選中文字時對原配對的依賴，**幾乎都消失了**。

**這個結果跟我們一開始的猜想是一致的。**

備查（不用念）｜BLI P@1：研究紀錄記的是 CSLS，以 cosine 為基礎，再扣掉兩個詞各自附近鄰居的平均相似度（hubness 修正），看第一名是不是詞典翻譯。Fake-French 的 BLI（新 Token ID 的第一名是不是原法文子詞 ID）從 80.0% 掉到 0.0%，訓練前 5% 就歸零。原始分數：英文預測 Unfrozen 無關中文 1.118、正確原文 1.090（Frozen 1.128 → 0.857）。中文候選內選字 Unfrozen 約 3.753，洗牌後仍約 3.753（實差 +0.0001）；Frozen 3.618 → 約 4.242。換成 Mean，Unfrozen 仍升到約 4.324，表示洗牌後模型還分得出哪些字相同。seed 42。
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="keep" />

<!--
不過，剛剛我們在破壞對齊的時候，其實同時做了兩件事情，一個是把 Embedding 解凍，另一個是把 Softmax Masking 拿掉。

那如果我一樣把 Embedding 解凍，但是把遮罩加回去，讓中文的向量留在原本的位置呢？

**如果這樣能夠保住跨語言的對齊，模型是不是就能繼續利用它？**
-->

---
layout: default
class: dense
title: 保住對齊：把遮罩加回去
---

# 保住對齊：把遮罩加回去

<div class="panel">

- 同樣解凍 Embedding，只差在**訓練時加回遮罩**
- 中文不再收負梯度，停在原位；只有四語向量會更新

</div>

<table style="font-size: 15px; margin-top: 1.25rem;">
<thead>
<tr><th>模型</th><th>遮罩</th><th class="num">BLI en→zh<br><span class="unit">P@1，越高越好</span></th><th class="num">BLI Fake-Fr<br><span class="unit">P@1，越高越好</span></th><th class="num">中文詞內選字，原配對 → Shuffle<br><span class="unit">BPB，越低越好</span></th></tr>
</thead>
<tbody>
<tr><td><strong>Frozen</strong></td><td>有</td><td class="num">48.4%</td><td class="num">80.0%</td><td class="num">3.618 → 約 4.242（<strong class="delta-good">+0.624</strong>）</td></tr>
<tr><td><strong>Unfrozen</strong></td><td>無</td><td class="num">1.2%</td><td class="num">0.0%</td><td class="num">約 3.753 → 約 3.753（+0.000）</td></tr>
<tr v-click="1"><td><strong>Unfrozen</strong></td><td><strong>有</strong></td><td class="num hi">46.2%</td><td class="num hi">78.2%</td><td class="num hi">約 3.734 → 約 3.789（+0.055）</td></tr>
</tbody>
</table>

<div class="mt-6">

<div v-click="1">

- 四語向量移動過，查詞命中率仍接近 Frozen

</div>
<div v-click="2">

- **但洗牌只差 +0.055，模型幾乎沒在用原配對**

</div>

</div>

<!--
- 做法：跟上一組一樣解凍，只把遮罩加回去 → 「書」留在原位，`book` 還是會動
- [click] 揭露有遮罩的 **Unfrozen**：
  - BLI 保住了（en→zh 46.2%、Fake-Fr 78.2%），跟 Frozen 很接近
- [click] 反差重點：可是中文 Shuffle 只差 **+0.055**（3.734 → 3.789），Frozen 是 +0.624 → **查得到，模型卻幾乎沒在用！BLI 漏看了什麼？**
- 後面講的 `Unfrozen` 都是有遮罩的這一組
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="length" />

<!--
看起來 BLI P@1 還查得到，但幾乎沒用了，為什麼？我們有觀察到兩個方向的影響

其中一個，**是向量的長度**

（可放心進去，「兩個方向的影響」應該要在回來時被收掉）
-->

---
layout: default
class: dense
title: 原因一：訓練語言向量長了 5.6 倍
---

# 原因一：訓練語言向量長了 5.6 倍

<div class="cols-40-60" style="align-items: center">
<div class="stack">

<div class="panel">

<h2>診斷與免重練干預：放大輸入</h2>

- BLI 只看方向，但 `Unfrozen` 練完後四語 RMS 長度已是中文的 **5.6×**，未見詞讀入訊號過弱
- **怎麼放大**：只拉長讀入端的未見詞向量，輸出端不動

</div>

<div v-click="2">

- 拉長輸入向量後，中文降到約 3.399，Shuffle 差距回升到 **+0.367**（seed 43 一致）
- 但仍弱於 Frozen（Fake-Fr 僅 +0.283 對 +1.482）→ 長度只是部分原因

</div>

</div>
<div v-click="1">
  <ChartP2Scaling />
</div>
</div>

<!--
- 診斷：BLI 只看 cosine 方向不看長度；量完發現 `Unfrozen` 練完後，四語向量的 RMS 長度膨脹成中文的 **5.6 倍** → 中文讀進去時向量太短、訊號太弱
- 展開講 **放大輸入（免重練，推論時套用）**：
  - 原本模型是 tied Embedding（讀入 token 與輸出算分數共用同一張表）
  - **怎麼放大**：推論時暫時把讀寫拆開——只在**輸入端**讀到未見詞（中文 / Fake-Fr）時，把它的 Embedding 向量沿原方向乘上倍率拉長，對齊四語的向量尺度
  - **為什麼輸出端不動？** 試過輸入與輸出兩端一起拉長，結果輸出端中文向量變太長、在輸出時搶走機率，連正常英文預測都從 1.12 惡化到 1.71
- [click] 揭露圖表：上三列中文、下三列 Fake-French（實心原配對 → 空心 Shuffle）
- [click] 讀結果：
  - 拉長輸入向量後，中文降到約 3.399（比 Frozen 3.618 還低），Shuffle 差距從 +0.055 回升到 +0.367（seed 43 一致）
  - 但仍弱於 Frozen（zh +0.367 vs. +0.624；Fake-Fr +0.283 vs. +1.482）→ 長度膨脹只解釋一部分
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="direction" />

<!--
而另一個可能，是**向量方向的偏移**
-->

---
layout: default
class: dense
title: 原因二：固定長度訓練，方向偏移仍有影響
---

# 原因二：固定長度訓練，方向偏移仍有影響

<div class="cols-40-60" style="align-items: center">
<div class="stack">

<div class="panel">

<h2>重練變體：Direction-only</h2>

- 設定同 `Unfrozen`（Multilingual 表起點、解凍、四語 20B 重練）
- 唯一差別：**每步更新後把向量沿新方向縮回初始長度**（全程固定 norm，只能轉方向）

</div>

<div v-click="2">

- 中文 Shuffle 僅 **+0.115**（vs. Frozen +0.624）；Fake-Fr 僅 **+0.303**（vs. +1.482）
- 即使長度完全不動，光是方向偏移就會大幅削弱對原配對的依賴

</div>

</div>
<div v-click="1">
  <ChartP2Direction />
</div>
</div>

<!--
- 動機：上一頁是練完才事後放大；如果想從第一步就徹底排除長度膨脹、單看「方向偏移」的影響呢？
- 介紹重練變體 **Direction-only**：
  - 起點與訓練設定完全同 `Unfrozen`（Multilingual 表、解凍、四語 20B 重練）
  - 唯一差別：每步 optimizer 更新後，把每個被更新的向量沿新方向**縮回初始長度**（全程鎖死 norm，只允許轉方向）
- [click] 揭露圖表（實心原配對 → 空心 Shuffle）
- [click] 讀結論：
  - 中文 Shuffle 只差 +0.115（3.514 → 3.629）、Fake-Fr 只差 +0.303（3.819 → 4.122），仍遠弱於 Frozen（+0.624 / +1.482）
  - 結論：長度膨脹（5.6×）與方向偏移都會削弱模型對原配對的利用
  - （Q&A 備查：若只看 Fake-Fr 完整詞表總分，Frozen 4.150 vs. Direction-only 4.212 只差 +0.062，是因為選語言 −0.696 與詞內選字 +0.758 互相抵銷）
-->
