# tools/rec 共通UI改修 段1（実戦中の画面＋簡易レア役カウント廃止）実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任、ツムギがレビュー）
- 作成：シオン／2026-11-30（JST）
- 仕様：`docs/specs/rec-common-ui-1-spec-v01.md`（正本）。骨格書：`docs/specs/rec-common-ui-skeleton-v02.md`
- 基準：最新の main（`587e006` 以降。東京喰種 第5弾・EDカードのキャラ名・パチンコ条件・店舗・貯玉管理の改修がすべて入った状態をシオンが確認済み）。着手時に main がこれより進んでいたら、そのハッシュを報告に書く
- 反映：**テスト版（acct-test.html）の公開も、本体への反映も、それぞれ夢爽の承認を受けてから**

---

## 0. 守ること

- 保存データを変えない（項目の追加・削除・改名なし、版数も上げない）。`c.rare`・`c._steps`・`money` の増え方・取り消しは今のまま
- ボタンを押したときに呼ぶ関数・ログの文・計算は変えない。変えるのは並び・グループ・色・大きさ・表示の削除だけ
- 機種ごとのボタンの並び（`grids`・`phases`・Vivy）は変えない
- 稼働日誌・`js/` の共通ファイルは触らない
- 着席画面は段2なので触らない

## 1. 作業内容

仕様書 §1〜§8 のとおり。要点：

1. ヘッダーを2行に（§2）。実戦中だけ2行目（店名・台番号・開始時刻）。見出しを入れる処理を1つの関数にまとめる
2. 札の列 `#badges` を最上段へ。先頭の札を状態で色分け（§3）。からくりサーカス2 の SHOW TIME 中は「SHOW TIME復活 ◯」の札を足す
3. ゲーム数を1つの枠に、数字 30px・800（§4）
4. お金を情報6マス＋操作3つに（§5）。既存の id は残し、新しいマスは `bDiffCell`・`bStockCell`。押したときの動きは今の `bCredit`・`bStock` と同じ関数
5. `#rareCounts`・`renderRare()`・`rareView` を削除（§6）。「レア役」シートの「上のカウンターの数字を…」の一文を削除。＋1〜＋10・元に戻すは今の位置のまま
6. 履歴の上に見出し行「実戦履歴」と「直前を取り消す」（`bUndo` を移す）（§7）
7. `--label:#B8AE9F` を追加し、実戦中の画面の項目名に使う（§8）

## 2. 検証

1. 既存テスト・回帰テストをすべて通す。直す必要があったアサートは報告に列挙する（見込み：`rec-tokyoghoul-regression`（`#rareCounts`）、お金のマス・見出しを読む `rec-common-1`・`rec-common-2`・`rec-account`・`rec-gfix-endcalc`・`rec-stock-replay`・`rec-stock-view`・`rec-idb-sessions`）。**値の期待値は変えず、読む場所（セレクタ）だけ直す**こと。期待値を変えたくなったら止まって報告
2. 新しいテスト `tests/rec-common-ui-1.verify.mjs`：
   - **前後一致**：変更前の `index.html`（基準 main のもの）と変更後で、同じ操作の並びを5機種（汎用・からくりサーカス2・ハイビリターン30・東京喰種・Vivy）で流し、`S.cur`・`S.sessions`（時刻・id を除く）、テキスト書き出し、JSON 書き出し、振り返りノート用出力が一致。操作には「レア役（汎用は強弱両方）」「直前を取り消す」「＋10」「元に戻す」「−1000」「入金」「再プレイ」「クレジット入力」「当選→終了」「やめる」を含める
   - 全機種で `#rareCounts` が DOM に無い
   - 仕様書 §9 の具体例9件
   - 360px・390px で `document.documentElement.scrollWidth<=innerWidth`、お金の6マスの値とヘッダー2行がそれぞれ `scrollWidth<=clientWidth`
   - 「直前を取り消す」の大きさが 44×120px 以上
3. 比較画像：仕様書 §10-6 の5画面 × 360px・390px を、変更前・変更後の両方で Downloads に保存（ファイル名に機種・画面・幅・前後を入れる）

## 3. ブランチ・push・反映

### 3-1 実装（承認不要）
- 基準の main から `feature/rec-common-ui-1` を切り、実装・テスト・比較画像まで。feature ブランチへの push はしてよい。**main には入れない**
- ここで報告して止まる（シオンの照合 → ネネの独立検収）

### 3-2 テスト版の公開（**夢爽の「テスト版を出してよい」の後**）
- main に入れるのは **`tools/rec/acct-test.html` だけ**。`tools/rec/index.html` は main のまま変えない
- 作り方：`feature/rec-common-ui-1` を checkout した状態で `node tests/rec-account-build-test-page.mjs` を実行（このスクリプトは作業ツリーの `index.html` から作るため）→ できた acct-test.html を退避 → main から `release/rec-common-ui-1-test` を切り、退避したファイルで差し替えて commit → `--no-ff` で main へ
- 差し替え後の acct-test.html と feature 先頭の index.html の違いが、保存キー・DB名・cycleLabel のキー・タイトルの置換だけであることを diff で確認して報告
- 公開確認：`/tools/rec/acct-test.html` が 200、md5 が raw・Pages・ローカルで一致。`/tools/rec/` の md5 が変わっていないこと
- 夢爽への案内：テスト版は保存先が別なので、本体の「JSON」で書き出したファイルをテスト版の「JSONを取り込む」で入れると、いつもの記録で試せる

### 3-3 本体への反映（**夢爽の「反映してよい」の後**）
- `feature/rec-common-ui-1` を main へ `--no-ff` マージし、acct-test.html を作り直して同じ push に含める
- この指示書・仕様書・骨格書 v0.2 を `docs/specs/` に置き、`docs/specs/README.md` に3行挿入（3-1 の時点で feature に入れておく）
- IDEAS.md：tools/rec の直近の行の後に1行を**挿入だけ**する（3-1 では `[ ]`、3-3 で `[x]`）
  `- [ ] tools/rec 共通UI改修 段1：実戦中の画面の並び替え（ヘッダー2行・状態を最上段・お金6マス・履歴の見出し）と簡易レア役カウントの廃止（11/30）。仕様 docs/specs/rec-common-ui-1-spec-v01.md`
- 公開確認：`/tools/rec/` と `/tools/rec/acct-test.html` が 200、md5 一致

## 4. commit 名義・報告

- 実際に作業した人の名義（11/26 の決まり）。ハッシュは `git log` の出力からコピーし、push 後にだけ報告する
- 3-1 の報告：feature 先頭のハッシュ、基準にした main のハッシュ、テスト結果と直したアサート、`index.html` の md5、比較画像の場所
- 3-2・3-3 の報告：マージのハッシュ、公開確認の結果（md5 3か所）
