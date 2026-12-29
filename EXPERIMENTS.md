# Seen Through Geometry 實驗整理

## 15 分鐘排練

主線 32 頁，另有 1 頁模型架構、4 頁參考資料和 4 頁實驗備用。以下是到達每一節的建議時間。講者備註裡的「備查」留給提問。

| 到達時間 | 頁碼 | 這一段要讓聽眾記住什麼？ |
|---|---|---|
| 0:00 | 1–6 | 用多語模型的表，換上沒讀過中文的新 Transformer。 |
| 3:00 | 7–14 | 固定譯文測「讀」，限定中文候選測「選字」。準確度和對原配對的依賴是兩件事。 |
| 6:15 | 15–19 | 查詞命中率回到 46.2%，但原文幫助和洗牌代價仍然很低。這裡留一拍。 |
| 9:00 | 20–23 | 事後放大輸入只救回一部分。從頭固定長度，差距也還在。 |
| 10:30 | 24–28 | 借來的表也用得上。平移縮小選字落差，但自訓表的原文幫助略降。 |
| 12:30 | 29–31 | 順著十個答案回到根問題，用一頁雙圖回答「用得上」，再提出只重學中文向量的資料量實驗。 |
| 14:30 | 32 | 謝謝老師，留半分鐘緩衝。 |

第 32 頁按 `v` 到第 33 頁[模型架構](pages/05-architecture.md)，從第一個畫面按左鍵返回。第 34–37 頁是[參考資料](pages/06-references.md)，講者備註附有可能的提問和答法。

實驗備用頁 38–41 依序是純英文對照、Embedding 來源、Softmax 遮罩與 Random 完整對照（Random 已在主線 p.8、p.12–13 出現）。

## 從哪裡開始

- 依 [slides.md](slides.md) 確認播放順序。頁碼對應 R9 收尾版，增刪頁面後用 [地圖節點](data/questionMap.ts) 和投影片標題定位。舊版頁面與 [OUTLINE.md](OUTLINE.md) 只供參考。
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

| 輪次、節點、頁碼 | 最重要的比較與收尾 | 相關圖表或內容 |
|---|---|---|
| R1 `read` 7–9 | 固定英文譯文，只換中文原文。Frozen 1.128 → 0.857，原文幫助 0.271 BPB。從頭重練、中文列停在隨機初始值的 Random 只有 0.026，但 Transformer 也重練，無法單獨歸因，所以 p.9 對同一個 Frozen 洗牌，剩 0.030，接近 Random 但不等於零。測的是英文預測，不能推論能流暢翻譯。 | `ChartP1Reading`、`ChartP1Shuffle` |
| R2 `write` 10–14 | p.12 中文候選內選字誤差：Multilingual 1.457 作準度參考，Frozen 3.618，R1 幾乎沒原文幫助的 Random 反而有 3.498，比 Frozen 低約 0.12（獨立訓練，不能單獨歸因）。p.13 由 Random 的「書、雨、書」引出 Mean，各模型換成自己訓練語言列的平均：Random 3.498 → 4.530（+1.032），Frozen 3.618 → 約 4.331（+0.713）。分得出不同字可能有用，但增幅不能全歸因於 copying，也解釋不了約 0.12 的差。p.14 回到未套 Mean 的 Frozen 做 Shuffle，約 4.242，洗牌代價 +0.624 相對原配對。Mean 不是 R8 的 Mean-Centering。 | `TokenChoiceDiagram`、`ChartP1Chinese`、`ChartMeanChoice`、`ChartP1ChineseShuffle`、`ChartRandomBackup` |
| R3 `align` → `break` 15–17 | 解凍且移除遮罩後，英查中 48.4% → 1.2%，原文幫助 0.271 → 0.028，洗牌代價近零。兩個條件同時改變，無法單獨證明對齊的因果作用。 | `BreakAlignmentDiagram`、`CosineLookupDiagram`、`ChartAlignmentResults` |
| R4 `keep` 18–19 | 同樣解凍，加回遮罩。查詞 46.2% 接近 Frozen 的 48.4%，但原文幫助約 0.035，洗牌代價只有 0.055。 | `KeepAlignmentDiagram`、`ChartAlignmentResults` |
| R5 `length` 20–21 | 5.6 倍是訓練後的長度比。推論時只放大輸入，原文幫助回到 0.134、洗牌代價回到 0.367。 | `ScaleInputDiagram`、`ChartBehaviorResults` |
| R6 `direction` 22–23 | 從訓練第一步就鎖住長度，只允許方向改變。原文幫助 0.087，洗牌代價 0.115。不能直接與 R5 相減來分配貢獻。 | `FixedLengthDiagram`、`ChartBehaviorResults` |
| R7 `source` 24–26 | 借 Qwen3 表再重練。原文幫助 0.238，洗牌代價 0.547，選字誤差卻比 Frozen 高 0.771。洗牌後還差約 0.694，整體位置是待驗證的猜想。 | `ChartBorrowedResults`、`ShuffleCloudDiagram`、`ChartChoiceGap` |
| R8 `center` 27–28 | 兩表各自平移，中文內部距離不變。Qwen3 選字 4.389 → 約 3.233，兩表差距 0.77 → 約 0.17。口頭呼應 R2：自訓表 3.618 → 約 3.061，低於 Random 的 3.498，只是比較、不是因果證明。另看**自訓表**，原文幫助 0.271 → 0.226。 | `CenteringMotionDiagram`、`ChartChoiceGap` |

## 數據與用語

以 [data/geometry.ts](data/geometry.ts) 核對數字，預設 seed 42，`about()` 保留「約」。對照 [Seen Through Geometry 研究紀錄](https://app.notion.com/p/427aca4a7ce280ee8802dcc692fe3d99) 的實驗理由。遇到不同指標、模型或 seed，先釐清再引用。

- BPB 越低越好。「中文候選內選字」與「完整詞表」分開標。
- 原文幫助（Translation Gain）＝無關原文 BPB − 正確原文 BPB。越大表示原文幫助越多。
- 洗牌代價（Shuffle Cost）＝洗牌後 BPB − 原配對 BPB。越大表示越依賴原配對。Shuffle 同時破壞跨語言對應與中文字之間有意義的關係。
- BLI P@1 是查詞命中率。第 17 頁的向量圖示意 cosine。依研究紀錄，實測用 CSLS 校正後排名，再看第一名是否命中詞典翻譯。
- 圖例隨圖標明，避免相鄰頁把同一符號從 Mean 改作 Shuffle。跨頁比較優先沿用前一頁的模型順序、單位與方向。

## 每輪驗收

讀一遍前後轉場與講稿，確認看圖前知道怎麼判斷，看完能回答地圖上的問題。逐步檢查初始畫面與每次 click 的圖例、標示、溢位、講稿同步。回報改動、核對結果與尚未確定的事項。

本機可直接用 Homebrew Node 26 和專案內的 Slidev。下例匯出 R1，其他輪依最新頁碼換掉範圍，輸出放各自的暫存目錄。

```sh
workdir=$(rtk proxy mktemp -d -t cerulean-slides)
rtk /opt/homebrew/bin/node node_modules/@slidev/cli/bin/slidev.mjs build --out "$workdir/dist"
rtk /opt/homebrew/bin/node node_modules/@slidev/cli/bin/slidev.mjs export --format png --range 7-9 --with-clicks --output "$workdir/check"
rtk git diff --check
```
