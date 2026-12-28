---
layout: default
class: dense
title: 中文資料少，模型能從其他語言學到什麼？
---

# 中文資料少，模型能從其他語言學到什麼？

<div class="cols-60-40 setup-center">
<div>
  <ChartMotivationShare />
</div>
<div>

- Common Crawl 的中文網頁佔 **4.4%**
- Llama 2 預訓練資料的中文佔 **0.13%**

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
- Common Crawl 中文約 4.4%，英語系 LLM 預訓練中文極少（Llama 2 公開僅 0.13%）
- 圖上顏色區分：
  - 深藍：實測 / 公開數字
  - 淺藍：BPE merge 反推（Hayase et al. 2024，約 0.1%–0.8%，是 tokenizer 資料，非預訓練配比）
  - Llama 4 約 2%：自己推估
- **中文這麼少但表現不差** → 想拆解跨語言遷移怎麼發生、高資源怎麼帶動低資源 → 從 Embedding 下手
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
Transformer 中一個重要的核心理念是，每一個 token 都會透過 Embedding 變成一個向量

[click]
一個著名的例子 queen − king ≈ woman − man

[click]
而既然如此，對於一個理想的 Embedding 來說，不同語言在同一個詞的向量，也應該相近

[click]
如果我們先試著取得一個「理想的 Embedding」（也就是不同語言對齊過的），在訓練過程中將它凍結

[click]
然後在訓練 Transformer 主體時，從來不讓他看到某個語言（e.g. 中文），
Transformer 可以利用這些他訓練過程中沒看過的向量嗎？

**要驗證這件事情，我做了一整套的實驗**

---
## F&Q defense
- 實際上輸出的 embedding 是 Transposed
-->

---
layout: default
class: dense
title: 我們的實驗設定
---

# 我們的實驗設定

<div class="setup-models">
  <div class="setup-model">
    <h2>Frozen（詞表凍結版模型） <span class="muted">· 300M · 共 20B tokens</span></h2>
    <p>沿用 Multilingual 的 Embedding 並凍結，只重練 Transformer</p>
    <div class="setup-bar">
      <span style="flex: 8; background: var(--lang-en)">en 8B</span>
      <span style="flex: 4; background: var(--lang-es); color: var(--google-ink)">es 4B</span>
      <span style="flex: 4; background: var(--lang-de)">de 4B</span>
      <span style="flex: 4; background: var(--lang-ru)">ru 4B</span>
      <span class="none" style="flex: 2">中文 0</span>
      <span class="none" style="flex: 2">Fake-Fr 0</span>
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
  <p>法文子詞換新 ID，包含與英文共用的子詞。數字、空白與標點保留原 ID。</p>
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
那其實到這邊就可以來到我們的實驗設定了

我們會有兩個基礎變體，分別是：
- **Frozen（詞表凍結版）**：把 Multilingual（完整版）模型的 Embedding 拿來，凍結，只重新訓練 Transformer
- **Multilingual（完整版）**：24B（四語 20B + zh 2B + Fake-Fr 2B），讓 Transformer 和 Embedding 都在完整的所有語言下訓練

那在「不讓模型看到的語言」裡面，首先就是我們自己的**中文**

但除了中文這種與**英文相差較大的語言外**，我還想看看和**英文相近語言**的表現，所以我選擇了**法文**

不過法文其實跟英文還有**許多共同的詞**，**模型有可能透過那些共同的詞偷吃步**，所以我對法文做了一些處理，做出了這個 

[click] 「假法文（Fake French）」

我把法文字典裡所有的 token 給抓出來，**複製到新的 Token ID 上**，讓那些與英文共用的詞也擁有一個全新的 Token ID，這樣對模型來說，**兩個就是截然不同的詞**

這樣的話，我們就可以確保模型真的有在共享多語言之間的能力，**而不是靠共同的詞偷吃步**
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

[click] 首先來說當然驗證我們的核心問題了，**如果只有 Embedding 學過中文，模型能不能「讀懂」中文的資訊？**
-->
