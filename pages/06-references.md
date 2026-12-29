---
layout: default
class: dense
title: 文獻附錄｜換掉詞表與平移向量
hideInToc: true
---

# 文獻：換掉詞表與平移向量

<table class="refs">
  <colgroup><col style="width: 23%"><col style="width: 42%"><col style="width: 35%"></colgroup>
  <thead>
    <tr><th>文獻</th><th>做了什麼、發現什麼</th><th>為什麼引用</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="https://arxiv.org/abs/1910.11856" target="_blank" rel="noopener">Artetxe et al. 2020</a><br><span class="source">ACL 2020 · arXiv 1910.11856</span></td>
      <td>固定英文 BERT 的 Transformer，只為新語言學一張詞表，再直接換上。也測了另一條路：先把各語言詞向量對齊、固定，再訓練英文 BERT。<br>XQuAD 問答 F1（含英文的 11 語平均）：學詞表 <strong>61.1</strong>，固定對齊向量 <strong>39.5</strong></td>
      <td>和我們最接近的前作，「凍住跨語言詞向量，再訓練 Transformer」他們也做過。我們的表來自一起訓練的多語模型，輸入輸出共用，測的是讀中文和選字。<br>任務和指標不同，F1 不和 BPB 比</td>
    </tr>
    <tr>
      <td><a href="https://arxiv.org/abs/2205.10964" target="_blank" rel="noopener">Chang et al. 2022</a><br><span class="source">EMNLP 2022 · arXiv 2205.10964</span></td>
      <td>分析 XLM-R 在 88 種語言的表示。各語言減掉自己的平均後，子空間很相似。把隱藏層表示沿語言平均的差平移，模型就會改猜目標語言的 token</td>
      <td>支持「語言之間有一段整體位移」的想法，是 Mean-Centering 的背景。<br>他們平移<strong>隱藏層</strong>，我們平移 <strong>Embedding 表</strong>裡的中文列，選字變準是我們自己的結果</td>
    </tr>
  </tbody>
</table>

<style>
.slidev-layout.dense .refs {
  width: 100%;
  margin: auto 0;
  table-layout: fixed;
}

.slidev-layout.dense .refs td {
  padding: 0.6rem 0.65rem;
  line-height: 1.45;
  vertical-align: top;
}

.slidev-layout.dense .refs .source {
  color: var(--google-muted);
  font-size: 13px;
}
</style>

<!--
**Artetxe et al. 2020**

- 問：這不是有人做過了嗎？
  - 答：最接近的就是這篇，**凍住對齊好的詞向量再訓練 Transformer，他們也做過**。我們不同的是表的來源，還有測法。我們的表是和多語模型一起練出來的，輸入輸出共用，所以還能測選字。
- 問：他們固定向量只有 39.5，你們為什麼用得上？
  - 答：39.5 是問答的 F1，我們量的是 BPB，**兩個不能直接比**。表的來源、模型和任務都不一樣，我不能說我們比較好。
- 問：61.1 那組和你們一樣嗎？
  - 答：方向相反。他們固定 Transformer 去學詞表，我們固定詞表去學 Transformer。
- 界線：39.5 和 61.1 是論文 Table 3 的 avg，包含英文。只看中文是 19.9 和 51.4。去掉英文的十語平均是 35.1 和 58.8。61.1 是只換 token embedding 的版本，不是論文最好的一組（加 adapters 是 66.8）。

**Chang et al. 2022**

- 問：Mean-Centering 是你們發明的嗎？
  - 答：不是，減平均是既有的想法。這篇已經看到，各語言減掉平均後子空間很像。我們是拿來平移凍結詞表裡的中文，看選字會不會變準。
- 問：那他們的結果能證明你們的方法有效嗎？
  - 答：不能，只能當動機。他們動的是 XLM-R 讀完句子後的**隱藏層表示**，我們動的是**查表的向量**。有沒有效，要看我們自己量到的 3.618 降到約 3.061。
- 界線：他們看的是模型會不會改猜目標語言的 token，不等於猜到正確的字。我們平移後，自訓表的原文幫助也從 0.271 降到 0.226，不是每一項都變好。
-->

---
layout: default
class: dense
title: 文獻附錄｜假語言、查詞與低頻詞
hideInToc: true
---

# 文獻：假語言、查詞與低頻詞

<table class="refs">
  <colgroup><col style="width: 23%"><col style="width: 42%"><col style="width: 35%"></colgroup>
  <thead>
    <tr><th>文獻</th><th>做了什麼、發現什麼</th><th>為什麼引用</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="https://arxiv.org/abs/2005.00396" target="_blank" rel="noopener">Dufter &amp; Schütze 2020</a><br><span class="source">EMNLP 2020 · arXiv 2005.00396</span></td>
      <td>把英文 token ID 整批平移，造出 Fake-English，用小型 BERT 找多語能力的來源。共用位置編碼、相同詞序都有幫助，詞序整個倒過來，多語能力就幾乎消失</td>
      <td>Fake-French 沿用「換 ID、留結構」的做法。<br>Fake-English 是英文的複本，Fake-French 是<strong>真的法文</strong>換上新子詞 ID，用來排除共用子詞的捷徑</td>
    </tr>
    <tr>
      <td><a href="https://arxiv.org/abs/1710.04087" target="_blank" rel="noopener">Conneau et al. 2018</a><br><span class="source">ICLR 2018 · arXiv 1710.04087</span></td>
      <td>不用平行語料，把兩種語言的詞向量對齊。提出 CSLS，扣掉詞和附近鄰居的平均相似度，減少少數詞老是排第一的問題，查詞更準</td>
      <td>我們的 BLI P@1 用 CSLS 排名，借的是<strong>量法</strong>，沒有用他們的對齊方法</td>
    </tr>
    <tr>
      <td><a href="https://arxiv.org/abs/1907.12009" target="_blank" rel="noopener">Gao et al. 2019</a><br><span class="source">ICLR 2019 · arXiv 1907.12009</span></td>
      <td>輸入輸出共用詞表時，詞不是正解就會被推離當下的隱藏狀態。低頻詞幾乎一直被推，最後擠在一小塊區域。他們用 cosine 正則化改善</td>
      <td>解釋為什麼沒出現的中文列會被推走。<br>從 softmax <strong>遮掉未見詞</strong>是我們的實驗，不是這篇的方法</td>
    </tr>
  </tbody>
</table>

<style>
.slidev-layout.dense .refs {
  width: 100%;
  margin: auto 0;
  table-layout: fixed;
}

.slidev-layout.dense .refs td {
  padding: 0.6rem 0.65rem;
  line-height: 1.45;
  vertical-align: top;
}

.slidev-layout.dense .refs .source {
  color: var(--google-muted);
  font-size: 13px;
}
</style>

<!--
**Dufter & Schütze 2020**

- 問：Fake-French 和 Fake-English 差在哪？
  - 答：Fake-English 是同一份英文換 ID，文法、詞序都一樣。Fake-French 的原文是真的法文，只把子詞換成新 ID，所以詞序和用詞還是法文的。
- 問：為什麼要換 ID？
  - 答：英文和法文有很多共用子詞。不換的話，模型可能只是認得同一個 ID。
- 界線：假語言的想法也不是這篇首創，他們引用了 K et al. 2020。我們的數字、空白和標點保留原 ID，所以不是完全沒有共用 token。他們用的是小型 BERT，結論不能直接搬到我們的模型。

**Conneau et al. 2018（CSLS）**

- 問：為什麼不直接用 cosine？
  - 答：有些向量離誰都很近，會一直搶第一名。CSLS 會扣掉附近鄰居的平均相似度，排名比較公平。
- 問：查得到翻譯，就代表模型會用嗎？
  - 答：不代表，這正是我們看到的。加回遮罩的 Unfrozen 還有 46.2%，原文幫助卻只有約 0.035。
- 界線：BLI P@1 只看表裡的向量，沒有經過 Transformer。他們的詞向量是各語言分開練再對齊，命中率也不要和我們的比。

**Gao et al. 2019**

- 問：遮罩是這篇提出來的嗎？
  - 答：不是。這篇解釋低頻詞為什麼會被推到一起，解法是 cosine 正則化。**遮掉未見詞是我們自己加的實驗**，但我不會說是我們首創。
- 問：你們的中文是零次，不是低頻，也適用嗎？
  - 答：他們有分析從沒出現過的詞，當成低頻詞的極端情況，所以機制對得上。
- 界線：他們的推導是固定其他參數、看詞向量怎麼動，對應我們**解凍又沒遮罩**的那組。表凍住時向量不會動，被改變的是 Transformer 的輸出，那是我們的解讀，不是這篇的結論。
-->

---
layout: default
class: dense
title: 文獻附錄｜資料與模型
hideInToc: true
---

# 資源：資料與模型

<table class="refs">
  <colgroup><col style="width: 23%"><col style="width: 42%"><col style="width: 35%"></colgroup>
  <thead>
    <tr><th>資源</th><th>內容</th><th>用在哪裡</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="https://huggingface.co/datasets/HuggingFaceFW/fineweb" target="_blank" rel="noopener">FineWeb</a>、<a href="https://huggingface.co/datasets/HuggingFaceFW/fineweb-2" target="_blank" rel="noopener">FineWeb-2</a><br><span class="source">Penedo et al. <a href="https://arxiv.org/abs/2406.17557" target="_blank" rel="noopener">2024</a>、<a href="https://arxiv.org/abs/2506.20920" target="_blank" rel="noopener">2025</a></span></td>
      <td>從 Common Crawl 過濾、去重得到的預訓練資料。FineWeb 是英文，FineWeb-2 把流程擴展到一千多種語言</td>
      <td>預訓練語料：英文用 FineWeb，其他語言用 FineWeb-2。各語言的 token 數由我們自己設定</td>
    </tr>
    <tr>
      <td><a href="https://huggingface.co/datasets/openlanguagedata/flores_plus" target="_blank" rel="noopener">FLORES+ devtest</a><br><span class="source">Open Language Data Initiative</span></td>
      <td>同一批句子由人翻成多種語言的翻譯評測集，devtest 有 1,012 句</td>
      <td>量原文幫助：固定英文譯文，只換上面的中文原文。選字誤差也用這 1,012 句</td>
    </tr>
    <tr>
      <td><a href="https://huggingface.co/Qwen/Qwen3-0.6B-Base" target="_blank" rel="noopener">Qwen3-0.6B-Base</a><br><span class="source">Qwen Team 2025 · <a href="https://arxiv.org/abs/2505.09388" target="_blank" rel="noopener">arXiv 2505.09388</a></span></td>
      <td>公開權重的多語 base model，沒有做過指令微調，詞表向量是 1,024 維</td>
      <td>只借 Embedding 表，凍住後接上新的 Transformer 重練。原本的 Transformer 沒有用到</td>
    </tr>
  </tbody>
</table>

<style>
.slidev-layout.dense .refs {
  width: 100%;
  margin: auto 0;
  table-layout: fixed;
}

.slidev-layout.dense .refs td {
  padding: 0.6rem 0.65rem;
  line-height: 1.45;
  vertical-align: top;
}

.slidev-layout.dense .refs .source {
  color: var(--google-muted);
  font-size: 13px;
}
</style>

<!--
**FineWeb、FineWeb-2**

- 問：四語資料裡真的沒有中文嗎？網頁常常會混語言。
  - 答：我們說的零次，是指**評測的那些中文 token 在訓練資料裡出現 0 次**，是用 token 數的，不是只看資料集的語言標籤。
- 問：語言比例是照網路的比例嗎？
  - 答：不是，是我們設定的。Frozen 是英文 8B，西、德、俄各 4B。
- 界線：這是過濾過的網頁資料，不能代表整個網路，也不能拿來推其他模型的訓練比例。

**FLORES+ devtest**

- 問：為什麼用翻譯資料，卻不報 BLEU？
  - 答：我們的模型很小，直接生成翻譯會混進生成能力的問題。所以固定譯文，看正確原文能不能讓它更好猜。
- 問：測試句會不會出現在訓練資料裡？
  - 答：不能完全排除。不過比較時英文譯文是同一句，只換中文原文，背過譯文不會直接變成原文幫助。
- 界線：原文幫助變大，只代表模型用得上原文，不代表能流暢翻譯。

**Qwen3-0.6B-Base**

- 問：Qwen3 本來就會中文，這樣還算沒學過嗎？
  - 答：表學過中文，我們自訓的那張也是。沒讀過中文的是**後面重練的 Transformer**。
- 問：借來的表比較差，是 Qwen3 的 Embedding 不好嗎？
  - 答：不能這樣說。這組超參數另外校準過，是另一次獨立訓練，差的不只是表。
- 界線：我們只測了 0.6B 這一張表，不能推到所有 Qwen3 或其他模型。
-->

---
layout: default
class: dense
title: 文獻附錄｜開場圖的中文佔比
hideInToc: true
---

# 開場圖：中文佔比從哪裡來？

<table class="refs">
  <colgroup><col style="width: 27%"><col style="width: 21%"><col style="width: 52%"></colgroup>
  <thead>
    <tr><th>來源</th><th>圖上的數字</th><th>分母是什麼</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="https://commoncrawl.github.io/cc-crawl-statistics/plots/languages" target="_blank" rel="noopener">Common Crawl 語言統計</a><br><span class="source">CC-MAIN-2026-51 · 實測</span></td>
      <td>中文 <strong>4.4%</strong></td>
      <td><strong>網頁數</strong>。用 CLD2 判斷每頁的主要語言，不是 token 數</td>
    </tr>
    <tr>
      <td><a href="https://arxiv.org/abs/2307.09288" target="_blank" rel="noopener">Llama 2，Table 10</a><br><span class="source">Touvron et al. 2023 · 公開</span></td>
      <td>中文 <strong>0.13%</strong></td>
      <td><strong>模型的預訓練資料</strong>。英文 89.70%，另有 8.38% 無法辨識語言</td>
    </tr>
    <tr>
      <td><a href="https://arxiv.org/abs/2407.16607" target="_blank" rel="noopener">Hayase et al. 2024，Table 4</a><br><span class="source">從 BPE 合併順序反推</span></td>
      <td>GPT-4o、GPT-5 <strong>0.8%</strong><br>Llama 3 <strong>0.3%</strong><br>Claude 2、Gemini <strong>0.1%</strong><br>GPT-4 <strong>&lt;0.05%</strong></td>
      <td><strong>tokenizer 的訓練資料</strong>，不一定等於模型的預訓練配比。<br>GPT-5 沿用 GPT-4o 的 tokenizer，Gemini 用 Gemma 的結果代替</td>
    </tr>
    <tr>
      <td>Llama 4，自己推估<br><span class="source"><a href="https://ai.meta.com/blog/llama-4-multimodal-intelligence/" target="_blank" rel="noopener">Meta 公告</a>、<a href="https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md" target="_blank" rel="noopener">model card</a>、<a href="https://arxiv.org/abs/2407.21783" target="_blank" rel="noopener">Llama 3 論文</a></span></td>
      <td>中文<strong>約 2%</strong></td>
      <td><strong>推估的預訓練 token</strong>。多語量是 Llama 3 的 10 倍：<br>10 × 8% × 15T ÷ 40T（Scout）≈ 30%<br>再假設中文佔非英文的比例同 Llama 2：0.13 ÷ 1.92 ≈ 6.8%</td>
    </tr>
  </tbody>
</table>

<style>
.slidev-layout.dense .refs {
  width: 100%;
  margin: auto 0;
  table-layout: fixed;
}

.slidev-layout.dense .refs td {
  padding: 0.6rem 0.65rem;
  line-height: 1.45;
  vertical-align: top;
}

.slidev-layout.dense .refs .source {
  color: var(--google-muted);
  font-size: 13px;
}
</style>

<!--
**先講結論**：這四種數字的分母不同，只能看量級，不能精確排名，也不能相除說差幾倍。

**Common Crawl**

- 問：4.4% 可以直接和 Llama 2 的 0.13% 比嗎？
  - 答：只能看大概。一個算**網頁數**，一個算**模型的訓練資料**，所以圖上把 Common Crawl 畫成參考線，不和模型排在一起。
- 界線：只算 CLD2 判斷的主要語言，會有誤判，每次爬取的比例也會變。

**Llama 2**

- 問：真的只有 0.13% 嗎？
  - 答：這是論文 Table 10 公開的數字。不過有 8.38% 辨識不出語言，裡面可能還有中文。
- 界線：這是圖上模型裡唯一直接公開的數字，不能代表其他公司的模型。

**Hayase et al. 2024**

- 問：沒公開的資料，怎麼猜得出來？
  - 答：BPE 會先合併最常見的組合，所以合併順序會留下訓練資料的線索，他們用這個反推各類資料的比例。
- 問：所以 GPT-5 有 0.8% 的中文？
  - 答：不能這樣說。0.8% 是 **GPT-4o 那套 tokenizer** 的資料，GPT-5 用同一套，所以標在一起，模型本身讀了多少中文還是不知道。
- 界線：論文測的是 GPT-3.5 的 tokenizer，GPT-4 用同一套。Claude 是舊版公開的 tokenizer，只對應 Claude 1、2。論文寫 0.0% 的，圖上標成小於 0.05%。論文自己也提到，LLaMA 的 tokenizer 資料看起來就和模型的不同。

**Llama 4**

- 問：2% 是 Meta 說的嗎？
  - 答：不是，是**我自己推的**。Meta 只說多語 token 是 Llama 3 的十倍。我用 Llama 3 的 8% 和 15T、Scout 的 40T，算出多語大約 30%，再乘上 Llama 2 裡中文佔非英文的比例，大概是 2%。
- 問：這個假設合理嗎？
  - 答：很粗略，中文比例很可能早就變了。就算拿掉這一條，也不影響後面的實驗。
- 界線：40T 還包含多模態資料，換成 Maverick 的 22T，結果也會不同。1.92% 是 100 − 89.70 − 8.38，已扣掉無法辨識的部分。
-->
