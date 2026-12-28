---
layout: default
class: dense
title: 預訓練資料裡的中文很少
---

# 預訓練資料裡的中文很少

<div class="cols-60-40 setup-center">
<div>
  <ChartMotivationShare />
</div>
<div>

<div v-click>

- Common Crawl 中文佔 4.4%，英語主流模型多低於 1%
- 但這些模型的中文仍不差，靠的是高資源語言遷移
- 想拆解這種跨語言遷移到底靠什麼發生

</div>

</div>
</div>

<style>
.dense .setup-center {
  align-items: center;
  margin: auto 0;
}
</style>

<!--
## Motivations

中文在現代語言模型的訓練資料中佔比極少
[click] 
- Common Crawl 中文約 4.4%，英語系 LLM 預訓練中文極少（Llama 2 公開僅 0.13%）
- 圖上顏色區分：
  - 深藍：實測 / 公開數字
  - 淺藍：BPE merge 反推（Hayase et al. 2024，約 0.1%–0.8%，是 tokenizer 資料，非預訓練配比）
  - Llama 4 約 2%：自己推估
- [click] 中文這麼少但表現不差 → 想拆解跨語言遷移怎麼發生、高資源怎麼帶動低資源
-->

---
layout: default
class: dense
title: 如果只有 Embedding 學過中文？
---

# 如果只有 Embedding 學過中文？

<CoreIdeaScene from="vectors" to="frozen" />

<!--
## Core Idea
Transformer 中一個重要的核心理念是，透過 Embedding 這張詞表，把 token 變成向量，
這其中向量 = 語意

[click]
一個著名的例子 queen − king ≈ woman − man

[click]
而既然如此，對於一個理想的 Embedding 來說，不同語言在同一個詞的向量，也應該相近

[click]
如果我們先試著取得一個「理想的 Embedding」（也就是不同語言對齊過的），在訓練過程中將它凍結

[click]
然後在訓練 Transformer 主體時，從來不讓他看到某個語（e.g. 中文），
Transformer 可以利用這些他訓練過程中沒看過的向量嗎？

---
## F&Q defense
- 實際上輸出的 embedding 是 Transposed
-->

---
layout: default
class: dense
title: 前人的做法：訓好英文 Transformer，再換上其他語言的 Embedding
---

# 前人的做法：訓好英文 Transformer，再換上其他語言的 Embedding

<p class="muted setup-cite">Artetxe, Ruder & Yogatama, On the Cross-lingual Transferability of Monolingual Representations, ACL 2020</p>

<PriorMethodScene from="english" to="swapped" />

<style>
.slidev-layout.dense .setup-cite {
  margin: -0.6rem 0 0;
  font-size: 14px;
}
</style>

<!--
## Related works
那其實以前有人做過類似的研究，和我們不一樣的是，他們當時做的是：
**先用英文訓練一顆 BERT 以及他的 Embedding**

[click] 然後在測試時，**固定住 Transformer，把 Embedding 換成另一種語言的**（e.g. 西班牙文、德文、俄文、中文等）

---
## F&Q Defense

### 如果被問「新的 Embedding 怎麼跟英文對齊？」
- 論文試了兩種，下一頁都有：
  - 固定練好的英文 Transformer，用該語言的文本重新學一張 Embedding
  - 各語言分開訓練詞向量，再轉到英文的空間；這種是先對齊，再用英文那份訓練 BERT

### 如果被問「測了哪些語言？」
- 問答（XQuAD）10 種：西、德、希臘、俄、土、阿拉伯、越、泰、中、印地
-->

---
layout: default
class: dense
title: 前人：Transformer 只讀過英文，也能做其他語言的問答和分類
---

# 前人：Transformer 只讀過英文，也能做其他語言的問答和分類

<p class="muted setup-cite">Artetxe, Ruder & Yogatama, On the Cross-lingual Transferability of Monolingual Representations, ACL 2020</p>

<div class="setup-prior">
  <section class="setup-task">
    <header>
      <h2>問答任務 <span class="muted">在一段文章裡找出答案的位置（XQuAD，10 種語言平均）</span></h2>
      <span class="muted">F1，越高越好</span>
    </header>
    <ChartPriorWork />
  </section>
  <section v-click class="setup-task">
    <header>
      <h2>分類任務 <span class="muted">讀完選一個類別（3 個資料集，各語言平均）</span></h2>
      <span class="muted">準確率 %，越高越好</span>
    </header>
    <ChartPriorClassification />
  </section>
</div>

<div v-click class="setup-takeaway">

**作者的解讀**：事後對齊太死，任務越難掉越多

</div>

<style>
.slidev-layout.dense .setup-cite {
  margin: -0.6rem 0 0;
  font-size: 14px;
}

.slidev-layout.dense .setup-prior {
  width: 100%;
  margin: auto 0;
}

.slidev-layout.dense .setup-task + .setup-task {
  margin-top: 0.9rem;
}

.slidev-layout.dense .setup-task header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 0.4rem;
  font-size: 13px;
}

.slidev-layout.dense .setup-task h2 {
  margin: 0;
  font-size: 20px;
}

.slidev-layout.dense .setup-task h2 .muted {
  margin-left: 0.5rem;
  font-size: 14px;
  font-weight: 400;
}

.slidev-layout.dense .setup-takeaway {
  margin-bottom: auto;
}
</style>

<!--
## Related works
他們當時試了**兩大類型的任務**，

一類是**問答**，就是讓模型做該語言的**閱讀測驗**，給定相關上文、問他問題，讓他回答下文

另一類是 [click] **分類（Classify）**，

在他們的實驗中，問答任務上，無論是讓模型 train 出來的 embedding 還是手動對齊的 embedding，模型表現都差滿多的

到了分類任務上，表現就和被完整訓練的模型差不多了

[click] 他們當時的解釋是，分類這種比較簡單的任務還可以，但是這種對齊方法也許在問答這種困難任務上就比較有限
-->

---
layout: default
class: dense
title: 我們的實驗設定
---

# 我們的實驗設定

<div v-click class="setup-models">
  <div class="setup-model">
    <h2>Frozen（詞表凍結版模型） <span class="muted">· 300M · 共 20B tokens</span></h2>
    <p>沿用 Multilingual 的 Embedding 並凍結，只重練 Transformer</p>
    <div class="setup-bar">
      <span style="flex: 8; background: var(--lang-en)">en 8B</span>
      <span style="flex: 4; background: var(--lang-es); color: var(--google-ink)">es 4B</span>
      <span style="flex: 4; background: var(--lang-de)">de 4B</span>
      <span style="flex: 4; background: var(--lang-ru)">ru 4B</span>
      <span class="none" style="flex: 2">0</span>
      <span class="none" style="flex: 2">0</span>
    </div>
  </div>
  <div class="setup-model">
    <h2>Multilingual（完整版模型） <span class="muted">· 300M · 共 24B tokens</span></h2>
    <p>Embedding 和 Transformer 一起從頭訓練</p>
    <div class="setup-bar">
      <span style="flex: 8; background: var(--lang-en)">en 8B</span>
      <span style="flex: 4; background: var(--lang-es); color: var(--google-ink)">es 4B</span>
      <span style="flex: 4; background: var(--lang-de)">de 4B</span>
      <span style="flex: 4; background: var(--lang-ru)">ru 4B</span>
      <span style="flex: 2; background: var(--lang-zh)">中文 2B</span>
      <span style="flex: 2; background: var(--lang-fake-fr)">Fake-Fr 2B</span>
    </div>
  </div>
</div>

<div v-click class="setup-fake-french">
  <svg class="setup-link" viewBox="0 0 884 32" aria-hidden="true">
    <path d="M847 3V10Q847 16 841 16H11Q5 16 5 22V30" />
  </svg>
  <h2><span class="tag-lang fake-fr">Fake-French</span></h2>
  <p>把法文的 token 全部複製一份、換上新的 Token ID，連跟英文共用的也換</p>
  <FakeFrenchDiagram />
</div>

<style>
.slidev-layout.dense .setup-models {
  display: grid;
  gap: 1.5rem;
  margin: auto 0 0;
}

.slidev-layout.dense .setup-model h2 {
  margin: 0;
}

.slidev-layout.dense .setup-model p {
  margin: 0.1rem 0 0.5rem;
  font-size: 16px;
}

.setup-bar {
  display: flex;
  gap: 2px;
}

.setup-bar span {
  flex-basis: 0 !important;
  min-width: 0;
  padding: 0.4rem 0;
  border-radius: 3px;
  color: white;
  font-size: 13px;
  text-align: center;
  white-space: nowrap;
}

.setup-bar .none {
  outline: 1px dashed var(--google-gray);
  outline-offset: -1px;
  color: var(--google-muted);
}

.slidev-layout.dense .setup-fake-french {
  margin-bottom: auto;
}

.slidev-layout.dense .setup-fake-french p {
  margin: 0 0 0.6rem;
  font-size: 16px;
}

/* From the Fake-French part of the bar above to its name */
.setup-link {
  display: block;
  width: 100%;
  fill: none;
  stroke: var(--lang-fake-fr);
  stroke-width: 2;
}
</style>

<!--
## Experiment setup
那其實就可以來到我們的實驗設定

我們會有 [click] 兩個基礎變體，分別是：
- **Frozen（詞表凍結版）**：把 Multilingual（完整版）模型的 Embedding 拿來，凍結，只重新訓練 Transformer
- **Multilingual（完整版）**：24B（四語 20B + zh 2B + Fake-Fr 2B），讓 Transformer 和 Embedding 都在完整的所有語言下訓練

那在「不讓模型看到的語言」裡面，首先就是我們自己的**中文**

那除了中文這種與**英文相差較大的語言外**，我還想看看和**英文相近語言**的表現，所以我選擇了**法文**

不過法文其實跟英文還有**許多共同的詞**，**模型有可能透過那些共同的詞偷吃步**，所以我對法文做了一些處理，做出了這個 

[click] 「假法文（Fake French）」

我把法文字典裡所有的 token 給抓出來，**複製到新的 Token ID 上**，讓那些與英文共用的詞也擁有一個全新的 Token ID，這樣對模型來說，**兩個就是截然不同的詞**

這樣的話，我們就可以確保模型真的有在共享多語言之間的能力，**而不是靠共同的詞偷吃步**
-->

---
layout: default
class: dense
title: 評測方法
---

# 評測方法

<p class="muted">兩項都看預測誤差 <strong>BPB</strong>（bits per byte），<strong>越低越好</strong></p>

<div class="cols-45-55 setup-tasks">
<div>

<h2><strong>跨語言讀取</strong>（FLORES+ 1,012 組）</h2>

<div class="setup-prompt">
  <div><span class="muted">無關</span>外面又下起大雨了</div>
  <div><span class="muted">正確</span>姐姐把書借給弟弟</div>
  <div><span class="muted">譯文</span>The older sister lent her younger brother a book.</div>
</div>

</div>
<div>

<h2><strong>同語選字</strong></h2>

<TokenChoiceDiagram />

<div class="formula">

$$-\log P(y \mid x) = \underbrace{-\log P(y \in V_{\text{lang}} \mid x)}_{\text{選語言}} + \underbrace{-\log P(y \mid y \in V_{\text{lang}}, x)}_{\text{詞內選字}}$$

</div>

</div>
</div>

<style>
.slidev-layout.dense .setup-tasks {
  margin-top: auto;
  margin-bottom: auto;
}

.setup-prompt {
  display: grid;
  gap: 0.2rem;
  padding-left: 0.75rem;
  border-left: 3px solid var(--google-border);
  font-size: 15px;
}

.setup-prompt .muted {
  display: inline-block;
  width: 2.8rem;
  font-size: 13px;
}

.slidev-layout.dense .setup-tasks .formula {
  margin-top: 0.45rem;
}

.slidev-layout.dense .setup-tasks .formula .katex {
  font-size: 15px;
}
</style>

<!--
- 拆開「讀」與「寫」評測：
  - **跨語言讀取**：FLORES+ 1,012 組 3-shot，比「無關原文 vs. 正確原文」英文 BPB 差
  - **同語選字**（右圖比例僅示意）：猜「弟弟」= 分給中文機率 × 中文內選「弟弟」機率 → 取 log 拆成「選語言 + 詞內選字」
-->

---
layout: stage
title: 實驗地圖
clicks: 1
---

<QuestionMap :current="$clicks >= 1 ? 'read' : undefined" />

<!--
在我們有了共通的實驗設定之後，我們就可以來走我們的實驗了！

基本上這是我們的 research questions map，這些每一個節點都是我們過程中發現的問題，接下來我們就會一個個走下去，**來分享我的發現**

[click] and first of all，我們想來先驗證看看我們的核心問題，**如果只有 Embedding 學過中文，模型能不能「讀懂」中文的資訊？**
-->
