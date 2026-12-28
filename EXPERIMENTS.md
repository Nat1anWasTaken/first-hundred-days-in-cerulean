# Seen Through Geometry 實驗整理

每個 `/fork` 處理一個問題。可以直接說「做 R1」或「做 keep」。先讀工作區最新版本，沿用 Nathan 已寫好的地圖轉場與口吻。目標是讓兩位教授在 15 分鐘內聽懂整場報告，知道每個結論有什麼證據。

## 從哪裡開始

- 依 [slides.md](slides.md) 確認播放順序。頁碼是 `ce83c76` 的快照，增刪頁面後用 [地圖節點](data/questionMap.ts) 和投影片標題定位。舊版頁面與 [OUTLINE.md](OUTLINE.md) 只供參考。
- 先看進場地圖的講稿、實驗頁、下一張地圖的第一句，以及 [總結](pages/05-closing.md) 對這一題的回答。前後兩段決定這一輪要接住的問題和要留下的疑問。
- R1 的進場在 [02-setup.md](pages/02-setup.md) 結尾。R1–R6 實驗在 [03-part1-part2.md](pages/03-part1-part2.md)，R7–R8 在 [04-part3-part4.md](pages/04-part3-part4.md)。圖表在 [components/dense](components/dense/)。
- 每輪只修改本題相關段落、講者備註和必要的圖表。若有其他修改，保留它們，尤其避免整份覆寫共用 Markdown。需要跨題統一的地方留給總整輪。先看當前 diff，結束再核對一次。

## 每輪怎麼做

地圖已經交代「為什麼現在問這題」。先用一句話寫下這一輪能回答到哪裡，再依下列五問安排講稿、投影片和 click。五問可以合併成幾句自然的話。

| 階段 | 講者要說清楚的事 |
|---|---|
| Experiment ① 怎麼比？ | 從哪組出發，改了什麼，固定什麼？是重練模型，還是只在評測時動手？ |
| Experiment ② 怎麼判斷？ | 揭露數據前，讓聽眾知道該看哪兩個值。若猜想成立，差距應該怎麼變？ |
| Result ③ 看到了什麼？ | 親口帶讀最重要的一組比較，說出方向、幅度和單位。 |
| Discussion ④ 答案是什麼？ | 用問題原本的用語直接回答，允許「只解釋一部分」。 |
| Discussion ⑤ 還有什麼解釋？ | 分清觀察和推測，留下下一段要解決的疑問。讀一次下一張地圖，刪掉重複轉場。 |

先讓聽眾看見需要控制組的理由，再引入控制組。保留能改變結論的限制，細部參數放講者備註備查。用繁中第一人稱寫出真的會講的話，讓 `[click]` 對應到台上每一次按鍵。

## 八輪索引

| 輪次、節點、原頁 | 最重要的比較與收尾 | 相關圖表或內容 |
|---|---|---|
| R1 `read` 10–11 | 固定英文譯文，只換中文原文。先看 Frozen 的幫助 0.271 BPB，再問是否依賴原配對。Shuffle 後只剩 0.030。這測的是英文預測，不能推論能流暢翻譯。 | `ChartP1Reading` |
| R2 `write` 12–14 | 中文候選內的 BPB，Frozen 3.618，Multilingual 1.457。Random 竟有 3.498，才引出「書、雨、書」。Mean 讓字無法區分，Shuffle 保留同字辨識。Frozen 洗牌後多 0.624。分開回答「準不準」與「有沒有用到原配對」。 | `ChartP1Chinese` |
| R3 `align` → `break` 15–17 | 建立「表裡查得到」和「模型用得到」兩個判準。解凍且移除遮罩後，英查中 48.4% → 1.2%，原文幫助 0.271 → 0.028，洗牌代價近零。兩個條件同時改變，結果支持猜想，無法單獨證明對齊的因果作用。 | `SoftmaxMaskDiagram`、BLI 表。150M 遮罩消融與 300M 主實驗分開講。 |
| R4 `keep` 18–19 | 同樣解凍，加回遮罩。先預期「如果查得到就夠，洗牌也應該很傷」。再與 Frozen 比，46.2% 對 48.4%，洗牌代價卻只有 0.055 對 0.624。限定在中文選字。 | 沿用 R3 表格的比較順序 |
| R5 `length` 20–21 | 5.6 倍是觀察到的長度比。評測時只放大未見詞的輸入向量，洗牌代價從 0.055 回升到 0.367，離 Frozen 的 0.624 還有距離。 | `ChartP2Scaling` |
| R6 `direction` 22–23 | 前一組是事後補救。這次從訓練第一步就鎖住長度，只允許方向改變。若長度能解釋全部，應接近 Frozen，實際只有 0.115 對 0.624。收回「查得到為什麼用不上」。 | `ChartP2Direction` |
| R7 `source` 24–25 | 借 Qwen3 表，重練相同設定的 Transformer。原文幫助 0.238 對自訓 0.271，中文選字落後 0.771。洗牌後仍差約 0.7，整體位置是待驗證的猜想。 | `ChartP4Qwen` |
| R8 `center` 26–27 | 整群平移，中文內部距離不變。Qwen3 選字 4.389 → 約 3.233，兩表差距 0.77 → 約 0.17。另看**自訓表**，原文幫助 0.271 → 0.226。交代取捨時說清楚模型。 | `CenteringDiagram`、`ChartP4CenteringTradeoff` |

**總整輪 R9**　回看共通設定、評測與第 28–31 頁。核對地圖十個答案與證據強度，尤其是「跨語言對齊」能說到哪裡。檢查圖例、轉場、總時間與 Q&A 跳轉。純英文對照目前在備用頁。

## 數據與用語

以 [data/geometry.ts](data/geometry.ts) 核對數字，預設 seed 42，`about()` 保留「約」。對照 [Seen Through Geometry 研究紀錄](https://app.notion.com/p/427aca4a7ce280ee8802dcc692fe3d99) 的實驗理由。遇到不同指標、模型或 seed，先釐清再引用。

- BPB 越低越好。「中文候選內選字」與「完整詞表」分開標。
- 原文幫助（Translation Gain）＝無關原文 BPB − 正確原文 BPB。越大表示原文幫助越多。
- 洗牌代價（Shuffle Cost）＝洗牌後 BPB − 原配對 BPB。越大表示越依賴原配對。Shuffle 同時破壞跨語言對應與中文字之間有意義的關係。
- BLI P@1 是查詞命中率。研究紀錄寫 CSLS，現有頁面寫 cosine 最近鄰，R3 若要講計算方式，先找評測實作核對。未核實時講「第一名是否命中詞典翻譯」即可。
- 圖例隨圖標明，避免相鄰頁把同一符號從 Mean 改作 Shuffle。跨頁比較優先沿用前一頁的模型順序、單位與方向。

## 每輪驗收

讀一遍前後轉場與講稿，確認看圖前知道怎麼判斷，看完能回答地圖上的問題。逐步檢查初始畫面與每次 click 的圖例、標示、溢位、講稿同步。回報改動、核對結果與尚未確定的事項。

本機可直接用 Homebrew Node 26 和專案內的 Slidev。下例匯出 R1，其他輪依最新頁碼換掉範圍，輸出放各自的暫存目錄。

```sh
workdir=$(rtk proxy mktemp -d -t cerulean-slides)
rtk /opt/homebrew/bin/node node_modules/@slidev/cli/bin/slidev.mjs build --out "$workdir/dist"
rtk /opt/homebrew/bin/node node_modules/@slidev/cli/bin/slidev.mjs export --format png --range 10-11 --with-clicks --output "$workdir/check"
rtk git diff --check
```
