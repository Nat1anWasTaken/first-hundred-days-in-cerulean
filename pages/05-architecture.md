---
layout: default
class: dense
title: 模型架構｜Frozen
hideInToc: true
---

# Frozen 的模型架構

<SectionLabel label="Architecture" />

<div class="architecture">
  <p><strong>Llama-style decoder-only Transformer</strong>，根據前文預測下一個 token。</p>
  <svg viewBox="0 0 870 230" role="img" aria-label="輸入查表和輸出打分共用凍結的多語 Embedding，中間的 24 層 Transformer 從頭訓練。">
    <g fill="none" stroke="var(--google-blue-dark)" stroke-width="2">
      <path d="M129 88V40H741V88"/>
      <path d="M123 81l6 7 6-7 M735 81l6 7 6-7"/>
    </g>
    <text x="435" y="26" class="shared">輸入、輸出共用同一張凍結的多語表 E</text>
    <g fill="var(--google-blue-soft)" stroke="#aecbfa">
      <rect x="5" y="96" width="248" height="112" rx="8"/>
      <rect x="617" y="96" width="248" height="112" rx="8"/>
    </g>
    <rect x="300" y="96" width="270" height="112" rx="8" fill="#e6f4ea" stroke="#a8dab5"/>
    <path d="M260 152h32m-7-7 7 7-7 7 M577 152h32m-7-7 7 7-7 7" fill="none" stroke="var(--google-ink)" stroke-width="2"/>
    <text x="129" y="139" class="shared">輸入查表</text>
    <text x="129" y="176">取出 token 對應的向量</text>
    <text x="435" y="139" class="trained">24 層 Transformer</text>
    <text x="435" y="176">從隨機初始值開始訓練</text>
    <text x="741" y="139" class="shared">輸出打分</text>
    <text x="741" y="176">隱藏向量 h 乘上 Eᵀ</text>
  </svg>
  <dl>
    <div><dt>主體參數（不含詞表）</dt><dd>約 290M</dd></div>
    <div><dt>隱藏維度</dt><dd>1,024</dd></div>
    <div><dt>基礎分詞器</dt><dd>Qwen3</dd></div>
    <div><dt>四語訓練量</dt><dd>20B tokens</dd></div>
  </dl>
</div>

<style scoped>
.architecture { margin: auto 0; }
.architecture svg { display: block; width: 100%; margin: 26px 0 12px; }
.architecture text { text-anchor: middle; font-size: 17px; fill: var(--google-ink); }
.architecture .shared, .architecture .trained { font-size: 20px; font-weight: 600; fill: var(--google-blue-dark); }
.architecture .trained { fill: var(--google-green-dark); }
.architecture dl { display: grid; grid-template-columns: 1.3fr 1fr 1fr 1fr; border-top: 1px solid var(--google-border); padding-top: 15px; }
.architecture dt { font-size: 16px; color: var(--google-muted); }
.architecture dd { margin: 4px 0 0; font-size: 22px; font-weight: 600; }
</style>

<!--
我把自訓多語模型的詞表留下來，新的 Transformer 只讀英文、西文、德文和俄文。左邊查表，右邊拿最後一層的向量跟表裡每一列做內積，再經 softmax 得到下一個 token 的機率。兩邊用同一份權重，訓練時都凍住。

- 問：前面說 300M，這裡怎麼是 290M？
- 答：300M 是主體規模的簡稱，細算約 2.9 億個參數，不含 Embedding。若算整個模型，共用的表只加一次，列數乘以 1,024。
- 問：所以你們直接拿 Qwen3 重練嗎？
- 答：Frozen 用 Qwen3 的分詞器，另外替 Fake-French 加新 ID。表是我們自己訓練的。到借表實驗才用 Qwen3-0.6B-Base 的 151,936 × 1,024 權重，沒有沿用它的 Transformer。
- 問：詞表凍住，為什麼還要遮罩？
- 答：未見詞如果留在 softmax 分母，仍會影響主體收到的梯度。所以 Frozen 訓練時遮掉這些詞，評測時再依任務選擇候選範圍。
-->
