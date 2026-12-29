---
layout: default
class: dense
title: 中文原文能幫助英文預測
inside: read
clicks: 5
---

# 中文原文能幫助英文預測

<ModelBadge :style="{ opacity: $clicks >= 4 ? 0 : 1, transition: 'opacity var(--motion-fade)' }" />

<ChartP1Reading :step="$clicks" />

<!--
怎麼測模型「讀不讀得懂」呢？我讓 Frozen 做翻譯，**讀中文、猜英文**。

[click] 固定下面這句英文，只換上面的中文。跟「外面又下起大雨了」這無關的句子比起來，模型看到「姐姐把書借給弟弟」，最後這格的 book 應該就好猜多了。

如果模型用得上中文，給正確原文時，**整句英文的預測誤差**應該會比較低。

[click] 我用 **BPB** 衡量誤差，越低越好。給無關中文時是 **1.128**。

[click] 換成正確原文，降到 **0.857**。我把這個降幅，**0.271 BPB**，叫做**原文幫助**。

[click] 那如果**連 Embedding 都沒學過中文**呢？我另外從頭練了一個模型，叫 **Random**。一樣的尺寸和訓練 Token 數，**中文沒進訓練輸入**，也被遮罩，所以中文那幾列一直停在隨機初始值。

[click] Random 從 **1.168** 只降到 **1.142**，原文幫助只有 **0.026**。

不過 Random 連 Transformer 都是另一次訓練，只比這兩個模型，還不能說差別就來自詞向量。所以下一頁，我直接對**同一個 Frozen** 動手。

---
備查（不用念）｜BPB = bits per byte。FLORES+ devtest 1,012 組，固定前三組示範，計算參考譯文整句的 BPB。主表用 seed 42。Frozen 換 seed 43 仍從 1.135 降到 0.839。Multilingual 從 1.175 降到 0.727。Random：nano4 evals/b0/b0-lower.json（step-19073，floor=false）的 delta/zh-en，1.1684 → 1.1422，0.0262 BPB；0.029 是另一組 b0-lower-floor-all，不是 Random。Random 的中文選字見 p.12–13，完整對照在 Q&A 備用頁最後一頁。
-->

---
layout: default
class: dense
title: 打亂字詞配對，幫助幾乎消失
inside: read
clicks: 2
---

# 打亂字詞配對，幫助幾乎消失

<ModelBadge variant="Shuffle" />

<ChartP1Shuffle :step="$clicks" />

<!--
這次還是同一個 Frozen，Transformer 不換，只在評測時做 **Shuffle**，把中文字跟向量的配對打亂。

[click] 譬如把「書」跟「雨」的向量對調。整組向量都還在，而且**同一個字每次出現，還是拿到同一個向量**。

如果原本的詞與向量的配對不重要，原文幫助應該差不多。

[click] 結果從 **0.271** 掉到 **0.030**，將近九成都消失了，已經接近 Random 的 0.026。**模型確實用到了原本的配對。**

---
備查（不用念）｜Shuffle 不用重練，只在評測時打亂，句長和標點不變。洗牌後無關中文 1.104、正確原文 1.074。Fake-French 在 Frozen 上的原文幫助也從 0.388 降到 0.002。Shuffle 在同一語言的未見 token 之間重排，無法單獨分離跨語言對齊的貢獻。圖中貓留在原位只是示意。0.030 和 Random 的 0.026 只是數值接近：Shuffle 是同一個 Frozen 在評測時重排，Random 是另一次訓練，兩者不是同一種對照，也不代表幫助完全歸零。
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="write" />

<!--
剛才是**輸入**中文、猜英文。那如果要**輸出**的也是中文，**模型能選對字嗎？**
-->

---
layout: default
class: dense
title: 怎麼評估模型選中文字的能力？
inside: write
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
還是「姐姐把書借給弟弟」。這次不做翻譯，拿掉「弟弟」，讓模型預測下一個詞。

這裡有個問題。Transformer 沒讀過中文，可能連下一個詞該用中文都猜不到。所以我把預測「弟弟」的機率拆成兩項。

[click] 第一項，模型把多少機率分給中文？

[click] 第二項，在分給中文的機率裡，「弟弟」又佔了多少？

接下來講的**中文選字，只評第二項**。也就是說，已知下一個詞是中文，模型在中文候選裡選得準不準？

---
備查（不用念）｜圖上的比例只是示意。評分時把模型分給中文候選的機率重新正規化成總和為 1，再看正確答案佔多少，並沒有額外給模型任何提示。猜中「弟弟」的機率 = 分給中文的機率 × 中文候選內選「弟弟」的機率，取 log 後拆成兩項相加。
-->

---
layout: default
class: dense
title: Frozen 選中文字，選得準嗎？
inside: write
clicks: 3
---

# Frozen 選中文字，選得準嗎？

<ChartP1Chinese :step="$clicks" />

<!--
一樣先看這兩個模型。Multilingual 兩部分都讀過中文，Frozen 只有 Embedding 讀過。

[click] Multilingual 的選字誤差是 **1.457**，我把它當成準度的參考。

[click] Frozen 是 **3.618**，**選得還不太準。**

剛才讀中文猜英文，Random 幾乎沒拿到原文幫助。那換成猜中文呢？

[click] 這次 Random 是 **3.498**，**反而比 Frozen 還好一點**，低了約 0.12。隨機向量到底還保留了什麼資訊？

---
備查（不用念）｜三個數字都是中文候選內選字（上一頁的第二項），seed 42。原始值 Frozen 3.618371、Random 3.497871，差 0.1205，所以只說約 0.12 BPB。Random 和 Frozen 是兩次獨立訓練，Transformer 也不同，這個差不能單獨歸因於中文向量。
-->

---
layout: default
class: dense
title: 如果連哪些字相同都分不出來呢？
inside: write
clicks: 2
---

# 如果連哪些字相同都分不出來呢？

<ChartMeanChoice :step="$clicks" />

<!--
Random 的向量雖然是隨機的，兩個「書」拿到的卻一模一樣。像文章裡的人名再出現時，光是認出同一個字，可能就幫得上忙。

[click] 我做了一個對照，叫 **Mean**。把四語的**詞向量取平均**。評測時，所有沒見過的中文字都改用這個平均向量。**如果能分辨不同的字有幫助，誤差應該會上升。**

[click] Random 從 **3.498** 升到 **4.530**，多了 **1.032**。Frozen 從 **3.618** 升到約 **4.331**，多了 **0.713**。

這跟剛才的猜想一致，模型可能利用了同一個字重複出現的規律。

不過對 Frozen 來說，Mean 也拿掉了原配對。那要怎麼讓模型**仍然認得同一個字**，**又能測出它有沒有用到原配對？**

---
備查（不用念）｜Mean：評測時把所有未見中文列換成該模型自己訓練語言（en/es/de/ru）列的同一個平均向量，Frozen 和 Random 各算各的，不重練。seed 42，FLORES+ devtest 1,012 句。上升幅度不能全歸因於認出重複字（copying），Mean 同時拿掉了其他資訊；兩個模型是獨立訓練，這頁也解釋不了 Random 為何低了約 0.12。Mean 和 Part 4 的 Mean-Centering 不同：Mean 把未見中文字換成相同的向量；Mean-Centering 只把中文向量整群平移，保留它們彼此的距離。4.530 是 Random 的 Mean，不是 Frozen 的。
-->

---
layout: default
class: dense
title: 打亂原配對，中文選字誤差上升
inside: write
clicks: 2
---

# 打亂原配對，中文選字誤差上升

<ChartP1ChineseShuffle :step="$clicks" />

<!--
回到同一個 Frozen，這次不套 Mean。原配對下，兩個「書」拿到同一個向量。

[click] 做 Shuffle，「書」跟「雨」互換向量，兩個「書」還是一樣，模型仍認得出同一個字。如果只靠認重複字，誤差應該不會明顯改變。

[click] 結果從 **3.618** 升到約 **4.242**。多出來的 **0.624 BPB**，我叫做**洗牌代價**。代價越大，代表模型選字時越依賴原配對。

所以 Frozen **選得還不太準，但確實有用到原配對**。

---
備查（不用念）｜洗牌代價相對原配對 3.618 計算，不是相對 Mean。Shuffle 只在未見中文字之間重新配對，點集和同字同向量都不變，數字是 5 次排列的平均，不重練。seed 42，FLORES+ devtest 1,012 句。Shuffle 同時破壞跨語言對應與中文字之間有意義的關係，無法單獨分離跨語言對齊的貢獻。Mean（約 4.331）與 Shuffle（約 4.242）之間約 0.089 的差距，不能當成「認得同一個字」的純貢獻，兩種干預破壞的東西不只差這一項。
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
clicks: 1
---

<QuestionMap :current="$clicks >= 1 ? 'break' : 'align'" />

<!--
讀跟選字都用到了原配對。我們原本的猜想是模型能夠依賴跨語言的對齊，那我們現在想來**驗證看看是不是真的是對齊的功勞**

光靠 Shuffle 還驗證不了這點，因為它連中文字彼此之間的關係也打亂了。所以我想從兩個方向來看，一個是破壞跨語言對齊，一個是保住它。

[click] 先看**破壞對齊之後，幫助還在嗎？**
-->

---
layout: default
class: dense
title: 怎麼破壞跨語言的對齊？
inside: break
clicks: 3
---

# 怎麼破壞跨語言的對齊？

<BreakAlignmentDiagram :step="$clicks" />

<!--
其實我們剛剛到現在的模型都用了一個 Softmax 遮罩，因為中文永遠都不會出現在訓練資料裡面，我們讓**中文也不參與輸出的分數計算**。

[click] 把遮罩拿掉之後，「書」每一步都在候選裡，卻永遠不會是正解。模型每一步都得壓低「書」的分數。

[click] 再把 Embedding 解凍，梯度就能一路傳回「書」的向量，把它從 book 旁邊推開。

[click] 其他設定跟 Frozen 一樣。如果模型依賴跨語言對齊，那對齊被破壞後，**原文幫助跟洗牌代價應該都會下降**。

---
備查（不用念）｜這組和 Frozen 同時改了兩件事：拿掉遮罩、解凍 Embedding。只拿掉遮罩、不解凍時，詞向量不會動，被改變的是 Transformer 的輸出 h（150M 遮罩消融見 Q&A 備用的 Softmax 遮罩頁）。300M、四語 20B、seed 42。圖中角度與長度只是示意。
-->

---
layout: default
class: dense
title: 對齊消失後，模型還用得上中文嗎？
inside: break
clicks: 3
---

# 對齊消失後，模型還用得上中文嗎？

<div class="cols-40-60 break-result">
<div class="stack">

<div class="formula">

$$\cos(\mathbf{e}_{\text{book}}, \mathbf{e}_{\text{書}}) = \frac{\mathbf{e}_{\text{book}} \cdot \mathbf{e}_{\text{書}}}{\lVert \mathbf{e}_{\text{book}} \rVert \, \lVert \mathbf{e}_{\text{書}} \rVert}$$

</div>

<CosineLookupDiagram />

<p class="lookup-note"><strong>BLI P@1</strong>：用 CSLS 校正 cosine 相似度後，第 1 名是詞典翻譯的比例</p>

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
先確認對齊有沒有被破壞。我用英文查中文，拿 book 跟中文候選算 cosine similarity，再用 CSLS 校正後排名。如果第一名是詞典翻譯「書」，就算命中。**所有英文查詢的命中率，就是 BLI P@1**。

[click] Frozen 的 BLI P@1 是 **48.4%**。解凍又拿掉遮罩後，這組 Unfrozen 只剩 **1.2%**。

[click] 原文幫助從 **0.271** 降到 **0.028**，跟直接把 Frozen 洗牌後差不多。

[click] 洗牌代價也從 **0.624** 降到**接近零**。

對齊被破壞後，兩項幾乎都消失了，**符合我們的猜想**。

---
備查（不用念）｜BLI P@1：研究紀錄記的是 CSLS，以 cosine 為基礎，再扣掉兩個詞各自附近鄰居的平均相似度（hubness 修正），看第一名是不是詞典翻譯。Fake-French 的 BLI（新 Token ID 的第一名是不是原法文子詞 ID）從 80.0% 掉到 0.0%，訓練前 5% 就歸零。原始分數：英文預測 Unfrozen 無關中文 1.118、正確原文 1.090（Frozen 1.128 → 0.857）。中文候選內選字 Unfrozen 約 3.753，洗牌後仍約 3.753（實差 +0.0001）；Frozen 3.618 → 約 4.242。換成 Mean，Unfrozen 仍升到約 4.324，表示洗牌後模型還分得出哪些字相同。seed 42。
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="keep" />

<!--
不過，剛才同時改了兩個條件。這次我一樣解凍，只把遮罩加回去。**如果能保住對齊，模型就用得上嗎？**
-->

---
layout: default
class: dense
title: 保住對齊，模型就會用嗎？
inside: keep
clicks: 3
---

# 保住對齊，模型就會用嗎？

<div class="cols-40-60 keep-result">

<KeepAlignmentDiagram />

<ChartAlignmentResults variant="keep" :step="$clicks" />

</div>

<style>
.dense .keep-result {
  align-items: center;
  margin: auto 0;
}
</style>

<!--
加回遮罩重練後，**「書」不動，book 還是會動**。

[click] 看橘色這組，BLI P@1 回到 **46.2%**，已經很接近 Frozen 的 **48.4%**。

如果這樣的對齊就夠了，下面兩項也應該接近藍色的 Frozen。

[click] 可是原文幫助只有**約 0.035**。

[click] 洗牌代價也只有 **0.055**。這兩項反而都比較接近灰色、沒加遮罩的那組。

**表裡查得到翻譯，模型卻幾乎用不上。**

---
備查（不用念）｜後面講的 Unfrozen，指的都是解凍有遮罩的模型。設定和無遮罩的模型相同（同一張 Multilingual 表起點、解凍、300M、四語 20B、seed 42），只差訓練時加回遮罩，中文列訓練前後逐位元不變。原始中文選字（中文候選內）：解凍有遮罩約 3.734 → 洗牌後約 3.789（+0.055）；Frozen 3.618 → 約 4.242（+0.624）；無遮罩約 3.753 → 約 3.753。seed 43：解凍有遮罩約 3.709 → 約 3.851（+0.142），Frozen 約 3.597 → 約 4.285（+0.688），方向一致。Fake-French：BLI 解凍有遮罩 78.2%（Frozen 80.0%、無遮罩 0.0%）；選字解凍有遮罩約 3.945 → 約 4.098（+0.153），Frozen 3.061 → 約 4.543（+1.482）。原文幫助約 0.035 是推算：研究紀錄 A4c §6 只記了和 Frozen 的差 −0.236（seed 42），沒有兩端 BPB；按簡報的 0.271 − 0.236 ≈ 0.035，另由無遮罩 0.028 + 0.007 也得到約 0.035；A1 摘要記 0.270，所以標「約」。洗牌代價小，但不是 0，不能說模型完全沒用到原配對。BLI 仍是 CSLS。
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="length" />

<!--
查詞時是不是漏看了什麼？
-->

---
layout: default
class: dense
title: 把中文輸入向量放大，模型就用得上了嗎？
inside: length
clicks: 3
---

# 把中文輸入向量放大，模型就用得上了嗎？

<div class="cols-40-60 length-result">

<ScaleInputDiagram :step="$clicks" />

<ChartBehaviorResults condition="scaled" :step="$clicks" />

</div>

<style>
.dense .length-result {
  align-items: center;
  margin: auto 0;
}
</style>

<!--
看左邊 book 跟「書」的夾角。

[click] 假設 book 沿原方向變長，夾角沒變，查詞排名也不變。我實際量了一下，解凍有遮罩這組練完，四語向量的 RMS 大約是中文的 **5.6 倍**。

[click] 所以我不重練，只在推論時把中文的**輸入向量**沿原方向放大到四語的尺度，輸出端不動。如果是中文輸入的訊號太弱，這兩項都應該回升。

[click] 原文幫助回升到 **0.134**，洗牌代價回升到 **0.367**。都還低於 Frozen，長度**只解釋了一部分**。

---
備查（不用念）｜為什麼輸出端不動：輸入、輸出兩端一起放大時，中文在輸出端的分數變大、搶走英文的機率，英文 BPB 從 1.12 惡化到 1.71。原始中文選字（中文候選內）：放大前約 3.734 → 洗牌後約 3.789；放大後約 3.399（比 Frozen 3.618 還低）→ 洗牌後約 3.766。seed 43：放大後洗牌代價 +0.429（約 3.374 → 約 3.803），放大前 +0.142，方向一致。Fake-French：放大後洗牌代價 +0.283（約 3.679 → 約 3.962），放大前 +0.153，Frozen +1.482。原文幫助 0.134 是實測的差值，研究紀錄沒有兩端 BPB。5.6 倍是訓練後四語向量和中文向量的 RMS 比；圖中「沿原方向拉長」只是假設示意，不代表 book 訓練前後完全沒有轉向。seed 42。
-->

---
layout: stage
title: 實驗地圖
hideInToc: true
---

<QuestionMap current="direction" />

<!--
剛剛是**練完才放大**。那如果從訓練第一步就**固定長度，只讓方向改變**呢？
-->

---
layout: default
class: dense
title: 固定向量長度，只讓方向改變呢？
inside: direction
clicks: 3
---

# 固定向量長度，只讓方向改變呢？

<div class="cols-40-60 direction-result">

<FixedLengthDiagram :step="$clicks" />

<ChartBehaviorResults condition="direction" :step="$clicks" />

</div>

<style>
.dense .direction-result {
  align-items: center;
  margin: auto 0;
}
</style>

<!--
我用解凍有遮罩的設定**從頭重練**。虛線圓的半徑是向量的初始長度。

[click] 每一步更新後，向量轉了方向，也變長了。

[click] 我再把它**沿新方向縮回圓上**。每一步都這樣做。如果問題全出在長度，結果應該接近 Frozen。

[click] 結果原文幫助只有 **0.087**，洗牌代價 **0.115**，都比 Frozen 低。**即使長度固定，方向的偏移也會影響模型對原配對的依賴。**，這也符合我們的猜想

---
備查（不用念）｜固定長度：每一步 optimizer 更新後，把被更新的向量沿新方向縮回各自的初始長度，全程固定 norm。原始中文選字（中文候選內）：約 3.514 → 洗牌後約 3.629（+0.115）。Fake-French 洗牌代價 +0.303（約 3.819 → 約 4.122），這是原實驗事先指定的判準；Frozen 是 +1.482。原文幫助 0.087 是實測的差值，研究紀錄沒有兩端 BPB。放大輸入是推論時的補救，固定長度是重練，兩者做法不同，不要把兩頁的數字相減，當成長度和方向各自的貢獻。Fake-French 完整詞表：Frozen 4.150、固定長度 4.212，只差 +0.062，因為選語言 −0.696 與語言內選字 +0.758 互相抵銷。seed 42。
-->
