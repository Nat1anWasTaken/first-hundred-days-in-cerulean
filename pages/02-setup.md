---
layout: default
class: dense
title: 中文資料少，模型能從其他語言學到什麼？
inside: geometry
---

# 中文資料少，模型能從其他語言學到什麼？

<SectionLabel label="Motivation" />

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
Common Crawl 裡，中文網頁約佔 **4.4%**。Llama 2 公開的預訓練資料裡，中文只佔 **0.13%**。

**中文佔比這麼低，表現卻不差** → 跨語言遷移 → 從 Embedding 下手

---
備查（不用念）｜圖上顏色區分
  - 虛線：Common Crawl 實測（資料集，以網頁數計，不是模型）
  - 深藍：公開數字（Llama 2）
  - 淺藍：BPE merge 反推（Hayase et al. 2024，約 0.1%–0.8%，是 tokenizer 資料，非預訓練配比）
  - Llama 4 約 2%：自己推估
-->

---
layout: default
class: dense
title: 如果只有 Embedding 學過中文？
inside: geometry
---

# 如果只有 Embedding 學過中文？

<SectionLabel label="Core Idea" />

<CoreIdeaScene from="vectors" to="frozen" />

<!--
每個 token 都能從 Embedding 表裡查到一個向量。

[click] 像這個經典例子，從 king 到 queen 的位移，跟從 man 到 woman 的位移很接近。

[click] 那跨語言呢？假設「國王」跟 king 在這張表裡也很接近。

[click] 我把這張多語表凍住，輸入、輸出共用同一張表。

[click] 中間換一個全新的 Transformer，訓練時完全不讓它讀中文。**光靠這張表，模型還用得上中文嗎？**

為了驗證這個想法，我做了接下來這一系列實驗。

---
## F&Q defense
- 實際上輸出的 embedding 是 Transposed
-->

---
layout: default
class: dense
title: 我們的實驗設定
inside: root
---

# 我們的實驗設定

<SectionLabel label="Experiment Setup" />

<div class="setup-models">
  <div class="setup-model">
    <h2>Frozen（詞表凍結版模型） <span class="muted">· 300M · 共 20B tokens</span></h2>
    <p>沿用 Multilingual 的 Embedding 並凍結，只重練 Transformer</p>
    <div class="setup-bar">
      <span data-morph="train-en" style="flex: 8; background: var(--lang-en)">en 8B</span>
      <span data-morph="train-es" style="flex: 4; background: var(--lang-es); color: var(--google-ink)">es 4B</span>
      <span data-morph="train-de" style="flex: 4; background: var(--lang-de)">de 4B</span>
      <span data-morph="train-ru" style="flex: 4; background: var(--lang-ru)">ru 4B</span>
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
先看下面的 **Multilingual**。我用 24B tokens，讓 Embedding 和 Transformer 一起學六種語言。

上面的 **Frozen** 只沿用這張 Embedding 表。把表凍住後，重新訓練的 Transformer 訓練資料中完全沒有我們的**禁語*——**中文**

除了中文，我也想試試跟英文比較接近的法文。不過英、法文有不少共用的子詞，模型可能靠認得同一個 ID 偷吃步。

[click] 所以我保留法文原文，把子詞換成新的 ID，叫做 **Fake-French**。

接下來，我們用以中文的結果來講
-->

---
layout: stage
title: 實驗地圖
clicks: 1
---

<SectionLabel label="Research Map" />

<QuestionMap :current="$clicks >= 1 ? 'read' : undefined" />

<!--
這張是等等各個實驗的 **research question map**，我們會一個個走過

[click] 首先就是驗證我們 Core Idea，**只有 Embedding 學過中文，模型「讀得懂」中文的資訊嗎？**
-->
