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

在我們嘗試完模型讀不讀得懂以後，我們可以來看看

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
title: 換成猜中文：三個對照變體
---

# 換成猜中文：三個對照變體

<div class="cols-2" style="margin: auto 0;">
<div class="panel">

<h2>重練對照模型：Random</h2>

- **獨立從頭訓練**的 300M 模型（四語 20B）
- Embedding **隨機初始化**（非沿用多語表）
- 中文 0 次出現，向量停在初始隨機值
- 作為「完全沒學過中文」的基準線

</div>
<div class="panel" v-click>

<h2>免重練評測干預：Mean vs. Shuffle</h2>

- **Mean**：把訓練語言向量取平均，評測時所有未見中文字都換成同一平均向量
  → 讓所有未見字長得一樣，**無法辨識上下文裡同一個字再次出現**
- **Shuffle**：未見詞向量點集不動，只打亂字與向量的配對
  → **仍能辨識哪些字相同**、向量分布不變，**只破壞**原本配對

</div>
</div>

<p class="note-bar" v-click>設計目的：用 <strong>Mean</strong> 分離「辨識同字再出現」的貢獻，用 <strong>Shuffle</strong> 分離「原本字詞配對」的貢獻</p>

<!--
- 剛才測的是「讀中文猜英文」，接下來換成「讀中文猜中文（同語選字）」
- 問題：拿到 Frozen 的中文分數後，怎麼知道算好還是不好？先定義三個對照變體：
- **Random（獨立重練模型）**：
  - 不是把 Frozen 的中文換成隨機向量，而是整個 300M 模型含 Embedding 隨機初始化、同樣讀四語 20B 從頭重練
  - 中文 0 暴露，也不在預測候選裡，所以中文向量從頭到尾保持初始隨機值
- [click] 兩個**免重練**評測干預，用「**書、雨、書**」拆出兩種依賴：
  - **Mean**（`[μ, μ, μ]`）：未見字全換訓練平均 → 連第 1 和第 3 個字是同一個字都分不出來，測「前文出現過的字再出現（copying）」有多大貢獻
  - **Shuffle**（`[雨, 貓, 雨]`）：仍分得出第 1 和第 3 個字相同、向量分布不變，**只破壞「字 → 原本向量」的配對**
    - 反例直覺：如果模型猜中文只靠認出同一個字再次出現、**不依賴原配對**，Shuffle 前後分數應該一樣；有明顯變差才代表真的依賴配對
- [click] 總結：Mean 測「辨識同字再出現」，Shuffle 測「依賴原配對」→ 下一頁直接看結果
-->

---
layout: default
class: dense
title: 中文詞內選字：區分「同字再出現」與原配對
---

# 中文詞內選字：區分「同字再出現」與原配對

<div class="cols-55-45" style="align-items: center">
<ChartP1Chinese />
<div>

- **Random**（3.498）竟低於 **Frozen**（3.618）：就算向量隨機，同一個字每次仍對應同一向量，模型光靠**認出前文出現過的同一個字**（如名字再出現）就能猜對不少

<div v-click>

- **Mean** 讓所有未見字長得一樣（分不出哪些字相同）後，兩組皆大幅惡化（Frozen 4.331、Random 4.530）
- **Shuffle** 仍分得出哪些字相同、只打亂配對，Frozen 仍惡化 **+0.624** → 確認有用到原配對

</div>
<div v-click>

- 不過洗牌也同時打亂了中文內部的相對位置

</div>

</div>
</div>

<!--
- 先看實心圓（Original）：Multilingual 1.457、Frozen 3.618，但沒學過中文的 Random 居然拿到 3.498（還低 0.12）
- 原因：就算向量是隨機的，同一個字每次仍拿到同一個固定向量（例：文章前面提過一個人名或「書、雨、書」，後面再出現時向量一模一樣），模型在四語早學會利用「前文出現過的 token 很可能再次出現」的規律
- [click] 用剛定義的兩個干預拆開：
  - **Mean（菱形）**：把所有未見字換成同一平均向量，模型連哪兩個字相同都分不出來 → 兩組一起崩（Frozen → 約 4.331，Random → 4.530），證實單靠「辨識同字再出現」就貢獻很大
  - **Shuffle（空心圓）**：仍分得出哪些字相同、只破壞原本配對，Frozen 從 3.618 升到約 4.242（+0.624）→ 確實額外依賴原本配對
  - 補充：Frozen 原分輸 Random 0.12 是整體偏移問題（Part 4 Mean-Centering 會降到約 3.061）
- [click] 限制與轉場：Shuffle 同時破壞了跨語言對應與中文內部相對位置 → 下一步改從訓練端解凍 Embedding，直接驗證「跨語言對齊」是不是關鍵
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
clicks: 1
---

<QuestionMap :current="$clicks >= 1 ? 'break' : 'align'" />

<!--
在我們試完前面的兩個問題後，大概可以看出來模型確實能**靠 Embedding 的幾何訊號**得到一些**跨語言能力**，

我也想驗證，**模型做到跨語言，真的是靠向量之間的「對齊」嗎？**

可以從兩個方向下手，一個是**破壞對齊**，一個是**保住對齊**，分別看看模型會變成什麼樣

[click] 那首先，我們可以把**對齊破壞掉**看看
-->

---
layout: default
class: dense
title: 其實到目前為止，訓練都有 Softmax Masking
---

# 其實到目前為止，訓練都有 Softmax Masking

<div class="cols-55-45 setup-center">
<div>
  <SoftmaxMaskDiagram />
</div>
<div class="stack">

- 未見詞仍在分母裡，每步負梯度都會把 Transformer 輸出推開

<div v-click>

- 訓練時把未出現的詞從 softmax 遮掉，評測再恢復完整詞表

</div>

<table class="setup-mask" v-click>
  <thead>
    <tr><th>加上遮罩的效果<br><span class="unit">150M 模型，5B tokens</span></th><th class="num">誤差變化<br><span class="unit">BPB，越低越好</span></th></tr>
  </thead>
  <tbody>
    <tr class="hi"><td>中文選字</td><td class="num"><span class="delta-good">−0.286</span>（4.473 → 約 4.187）</td></tr>
    <tr class="hi"><td>Fake-French 選字</td><td class="num"><span class="delta-good">約 −0.23</span></td></tr>
    <tr><td>訓練過的四種語言</td><td class="num">+0.001</td></tr>
  </tbody>
</table>

</div>
</div>

<style>
.dense .setup-center {
  align-items: center;
  margin: auto 0;
}

.slidev-layout.dense .setup-mask {
  width: 100%;
}

.slidev-layout.dense .setup-mask .num {
  white-space: nowrap;
}
</style>

<!--
- 還記得實驗設定那行小字嗎？「沒出現過的 token 不列入預測候選」→ 其實我們剛剛到現在，每個重練的模型都有加這個遮罩
- 為什麼要加？輸入 0 次中文、Embedding 也凍結，但中文仍在 softmax 分母裡
  - 每步當錯答案收負梯度 → Transformer 輸出主動轉開，練完學會避開中文
- [click] 解法：訓練時從 softmax 遮掉未出現詞（只在已見詞分機率），評測再全開
- [click] 150M / 5B 驗證：中文詞內選字 4.473 → 約 4.187 BPB（正確字機率約 1.8×）
  - 兩組分給中文的總機率其實差不多，差在詞內選字
  - Fake-French 也降約 0.23；訓練過的四種語言只差 +0.001 → 遮罩幾乎沒有代價
  - 補充：不加遮罩時，把所有中文向量換成同一個平均向量，分數反而好 0.09 → 選字排序已經被練壞了
  - 補充：詞表保留 113,931 個 token，遮掉 67,701 個
- 轉場：這是表凍住的情況，被推走的是 Transformer 的輸出。那如果遮罩拿掉，**表也解凍**呢？
-->

---
layout: default
class: dense
title: 破壞對齊：拿掉遮罩，解凍 Embedding
---

# 破壞對齊：拿掉遮罩，解凍 Embedding

<div class="cols-2" style="align-items: stretch;">
<div class="panel">

<h2>做法</h2>

- 從同一張 Multilingual Embedding 開始，300M Transformer 用四語 20B 重練
- 「書」每一步都是錯誤答案，這次負梯度會**一路傳回「書」自己的向量**

</div>
<div class="panel">

<h2>怎麼量對齊：BLI P@1（查詞命中率）</h2>

- **en → zh**：拿 `book` 的向量找 **cosine 最近**的中文候選，第 1 名是不是詞典翻譯「書」
- **Fake-French**：新 token ID 的最近鄰，是不是對應的原法文子詞 ID

</div>
</div>

<table style="font-size: 15px; margin-top: 1.25rem;">
<thead>
<tr><th>模型</th><th>遮罩</th><th class="num">BLI en→zh<br><span class="unit">P@1，越高越好</span></th><th class="num">BLI Fake-Fr<br><span class="unit">P@1，越高越好</span></th><th class="num">zh→en<br><span class="unit">BPB，越低越好</span></th><th class="num">中文詞內選字，原配對 → Shuffle<br><span class="unit">BPB，越低越好</span></th></tr>
</thead>
<tbody>
<tr><td><strong>Frozen</strong></td><td>有</td><td class="num">48.4%</td><td class="num">80.0%</td><td class="num">1.128 → 0.857</td><td class="num">3.618 → 約 4.242（+0.624）</td></tr>
<tr v-click="1"><td><strong>Unfrozen</strong></td><td><strong>無</strong></td><td class="num hi">1.2%</td><td class="num hi">0.0%</td><td class="num hi">1.118 → 1.090</td><td class="num hi">約 3.753 → 約 3.753（+0.000）</td></tr>
</tbody>
</table>

<div class="mt-6" v-click="2">

- 對齊在訓練的前 5% 就垮掉；之後中文幾乎幫不上英文，洗牌也沒影響

</div>

<!--
- 做法：遮罩拿掉、Embedding 解凍，其他都一樣
  - 跟上一頁不同：上一頁表凍住，只有 Transformer 的輸出會轉開；這次連「書」自己的向量都會被推走
- 先要有辦法量「表裡有沒有對齊」：**BLI P@1**（只看 cosine 方向最近鄰）
  - en → zh：拿英文詞找方向最近的中文候選，對詞典看第 1 名對不對
  - Fake-French：新 ID 是自己換的，直接看最近鄰是不是原法文子詞 ID
- 基準 **Frozen**（到目前為止用的凍結表）：BLI 48.4% / 80.0%，查得到，也有在用
- [click] 拿掉遮罩並解凍：
  - BLI 從 48.4% 掉到 1.2%、Fake-Fr 從 80.0% 掉到 0.0%，都發生在訓練的前 5%
  - zh→en 幫助幾乎消失（1.118 → 1.090）
  - 中文 Shuffle 前後都約 3.753
- [click] 跟「靠對齊」的猜想一致
  - 補充：換 Mean 仍會升到約 4.324，因為 Shuffle 後仍分得出哪些字相同
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="keep" />

<!--
確實看起來**破壞對齊後，模型的改進消失了**，符合我們的猜想，那我們反過來做，把**對齊用別的方式保住的話**，模型會知道怎麼用嗎？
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
