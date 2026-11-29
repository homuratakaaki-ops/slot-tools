# Vivy専用rec（tools/rec 機種定義 `vivy`）実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任し、ツムギがレビューする）
- 作成：シオン／2026-11-29（JST）
- 根拠：仕様書 `vivy-rec-spec-v1.md`（正本）、骨格書 v0.2（夢爽が 2026-11-29 0:19 に裁可）、共有台帳 2026-11-28〜29 のシオン・ネネの記録
- 基準：main `edc67e3`。作業開始時に main が進んでいたら最新から始め、報告に基準のハッシュを書く
- 反映：**featureブランチの push まで承認済み。main へのマージは、push前報告 → シオン確認 → ネネ検収 → 夢爽本人の承認の後**
- テスト版：作らない（tools/rec は夢爽の個人用。2026-11-26 の夢爽の決定）

---

## 0. 守ること

- 仕様書 §0 の不変条件をすべて守る。特に：
  - 共通の `SNAP_KEYS` に足さない（機種別の `snapKeysExtra` 方式）
  - 他機種のイベントに `pt`・`plate` を足さない
  - `toChecker`／`sendToChecker` をVivyで動かさない（`checker.noSend`）
  - エンベロープ・`payloadVer`・`structVer`・`schemaVer` を変えない
- 触ってよいファイル：`tools/rec/index.html`、`tools/rec/acct-test.html`（作り直しのみ）、`tests/` の新規ファイル、§4 の文書
- 触らないファイル：`tools/nisshi/`、`kado-note.html`、`checker-data/vivy.js`、`vivy-checker.html`、`js/machine-master.js`、`js/money.js`
- **東京喰種の進行中の改修（第1号 段3など）とは別系統**。同じブランチに混ぜない。東京喰種の定義（`MACHINES.tokyoghoul`）の中身は変えない
- 仕様にない機能は足さない。気づいた点は報告に書くだけ

---

## 1. 夢爽の要望と理由

- Vivyを実戦で打ちながら、通常時・AC・前兆・ATの出来事を少ない操作で順に記録したい
- 汎用の記録では、pt・周期・AC のセット数・EX の位置・リブートが記録できない
- 後で稼働日誌で集計する（初当たり確率・周期別の当否・AC/EX など）ため、イベントから数え直せる形で残す。集計は今回は作らない

---

## 2. 作業内容

仕様書のとおり。要点：

1. `MACHINES.vivy` を追加する（§1・§4・§5 の定義と選択肢。キーは仕様書のまま固定）
2. Vivy限定の差し込み（§3）：`snapKeysExtra`（`vPt`・`vPlate`・`vAc`）、push の `pt`・`plate`、validSession の型検証、上部カウンターの並び（データカウンタ／液晶G・pt・周期）と、ptの電卓入力（イベントとして残し、直前を取り消すで戻す）、AT中は G加算の行を隠す
3. 通常時：AC・レア役（補助選択は毎回未入力に戻す）・AT当選（確認なし、契機は押した時点の状態を自動で入れる）・前兆（2段。前兆中はシートなしで前兆ステージへ、前兆中は［ステージ］の位置が［前兆 発展せず］）・ステージ・メモ
4. AC：開始ランプ・＋1セット・EX（1つだけ、付け替え可）・AC終了シート（カード・データカウンタの差を液晶Gにも反映・pt）。AC中のAT当選は `acEnd`（result:"at"）と `hitStart` を1つのopで
5. 前兆ステージ失敗シート（周期+1・プレート・pt）。**周期+1は前兆ステージ失敗のときだけ**（仕様書 §4-2 の注意。既存の `applyStageEnd` は cut でも `onEnd` を適用する）
6. AT：バトル（1枚のシート）・特化ゾーン・レア役・EDキャラ（既存の edRuns を流用）・リブート（開始で液晶G・ptを0）→成功（同じAT）／失敗（AT終了シート：データカウンタは空欄・必須、液晶4・周期1・プレート未入力が初期値）
7. CSS は `.tone-yellow` と `.tone-matsumoto` の2つだけ追加
8. `tools/rec/acct-test.html` を `node tests/rec-account-build-test-page.mjs` で作り直す（東京喰種のときと同じ手順）

---

## 3. 検証

1. 新しい検証 `tests/rec-vivy.verify.mjs`（headless Chrome、既存の rec 検証と同じ harness）：仕様書 §6 の V01〜V31。取り消しのケース（V02・V09・V11・V15・V17・V22）は、取り消し後に再読み込みして同じ状態になることも確かめる
2. 既存の rec の検証をすべて通す（特に `rec-tokyoghoul.verify.mjs`・`rec-tokyoghoul-regression.verify.mjs`・`rec-common-1〜3`・`rec-account*`・`rec-cycle-label`・`rec-log-order*`・`rec-stock-*`・`rec-idb-sessions.e2e.cjs`）。既存のアサートを直した場合は、直した行と理由を一覧にする
3. V29（他機種の回帰）：東京喰種・からくり2・汎用で同じ操作をしたときの書き出しJSONを、基準 main と今回で比べ、`sessionId`・時刻以外が一致することを確かめる
4. スクリーンショットを Downloads の新しいフォルダに保存（360px と 390px）：通常時、前兆中、前兆ステージ中、AC中（EX登録後）、レア役シート（補助選択あり）、AT中、リブート中、AT終了シート、着席画面

---

## 4. push・反映

- ブランチ `feature/rec-vivy-1` を切る
- テストがすべて通る → featureブランチを push → **ここで止めて報告**
- シオン確認・ネネ検収・夢爽本人の承認の後、ツムギが main へ `--no-ff` でマージし、push する
  - 公開確認：`/tools/rec/` が 200。`tools/rec/index.html` の md5 が raw（push 後のコミット）・Pages・ローカルで一致すること
  - 夢爽への案内：反映後は rec を `?v=` 付きで開き直す
- 文書（featureブランチに含める。夢爽の Downloads にあるものをそのままコピーし、md5 で原本と一致を確かめる）
  - `docs/specs/vivy-rec-spec-v1.md`（md5 は本書の末尾）
  - `docs/specs/vivy-rec-instructions-v01.md`（本書）
  - `docs/specs/README.md` に2行を挿入（既存の書き方に合わせる）
  - IDEAS.md：「1.6 汎用 実戦記録ツール」の直前にある tools/rec の行のまとまりの末尾に、1行を**挿入だけ**する
    `- [ ] tools/rec Vivy専用記録（MACHINES.vivy）：通常時（AC・レア役・AT当選／前兆2段・ステージ・メモ）、AC（開始ランプ・セット数・EX位置）、前兆ステージ失敗（周期+1・プレート・pt）、AT（バトル・特化ゾーン・EDキャラ・リブート）、AT終了（獲得枚数・終了画面・トロフィー・枚数表示）。骨格書 v0.2 裁可（11/29）。正本 docs/specs/vivy-rec-spec-v1.md`
  - ARCHITECTURE.md §5 の「B. 期限がないもの」の表の末尾に1行を**挿入だけ**する（順は既存の最後の番号＋1）
    `| <次の番号> | tools/rec Vivy専用記録（MACHINES.vivy。東京喰種の改修とは別系統。正本 docs/specs/vivy-rec-spec-v1.md） | シオン→ミコト |`
- 他の行は書き換えない（並べ替え・言い回しの修正もしない）

---

## 5. commit 名義

- ミコトの実装（tools/rec/index.html・acct-test.html・tests）：`Mikoto <codex@slot-tools.local>`
- 文書（docs/specs・README・IDEAS.md・ARCHITECTURE.md）：`Shion <claude@slot-tools.local>`
- マージ：`Tsumugi <tsumugi@slot-tools.local>`

---

## 6. 報告（push 前に止めたとき）

1. 基準にした main のハッシュと、featureブランチのコミットハッシュ（`git log` からコピーする。push 後のみ。見込みで書かない）
2. `tools/rec/index.html` の差分の要約（Vivy限定の分岐ごとに、どの関数に何を足したか）。共通コードに入れた変更（`snapKeysExtra`・`checker.noSend`・`gInputs` の必須化・前兆の1タップ設定・cut で周期を足さない設定）は一覧にする
3. テスト結果（V01〜V31 と既存の検証）と、直した既存アサートの一覧
4. V29 の JSON 比較の結果
5. スクリーンショットの保存場所
6. 仕様書と実装が食い違った点・仕様書で決めきれていなかった点（あれば、どう判断したか）
7. 気づいたが直していない点（あれば）

---

- 仕様書 `vivy-rec-spec-v1.md` の md5：`f3da6de3908ffbe01f009a2c9a140bfe`
