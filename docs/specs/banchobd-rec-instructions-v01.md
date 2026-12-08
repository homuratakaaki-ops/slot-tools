# 番長番付専用rec（tools/rec 機種定義 `banchobd`）実装指示書 v0.1

- 宛先：ツムギ（実装はミコトへ委任し、ツムギがレビューする）
- 作成：シオン／2026-12-08（JST）
- 根拠：仕様書 `banchobd-rec-spec-v1.md`（正本）、骨格書 v0.1（夢爽が 2026-12-07 23:59・12-08 0:04 に裁定、0:05 に仕様書作成を了承）、共有台帳 2026-12-07〜08 の記録
- 基準：main `f00eae2`。作業開始時に main が進んでいたら最新から始め、報告に基準のハッシュを書く
- 反映：**featureブランチの push まで承認済み。main へのマージは、push前報告 → シオン確認 → ネネ検収 → 夢爽本人のその時点の承認の後**
- テスト版：作らない（tools/rec は夢爽の個人用。2026-11-26 の夢爽の決定）

---

## 0. 守ること

- 仕様書 §0 の不変条件をすべて守る。特に：
  - **Vivy のコード（`MACHINES.vivy`・`vivy*` 関数・`d.vivy` の分岐）には1文字も触らない**
  - 番長番付の処理は新規 `js/defs/banchobd.js` に置く。`tools/rec/index.html` には仕様書 §3 の差し込み口（ext の無い機種では何もしない1行の呼び出し）と `<script>` 1行だけを足す
  - 共通の `SNAP_KEYS` に足さない（`snapKeysExtra` を使う）。新しいイベント型を作らない
  - 番長番付設定判別カウンターへ送らない（`checker.noSend:true`）
  - エンベロープ・`payloadVer`・`structVer`・`schemaVer` を変えない
- 触ってよいファイル：`js/defs/banchobd.js`（新規）、`tools/rec/index.html`、`tools/rec/acct-test.html`（作り直しのみ）、`js/machine-master.js`（1行追加のみ）、`tests/` の新規ファイル、§4 の文書
- 触らないファイル：`tools/nisshi/`、`js/play-stats.js`、`kado-note.html`、`banchobd-checker.html`、`banchobd-guide.html`、`js/banchobd-v05-*`、`checker-data/banchobd-v05.mjs`、`js/defs/tokyoghoul.js`、`js/money.js`
- 仕様にない機能は足さない（IDEAS.md の未依頼項目も同じ）。気づいた点は報告に書くだけ

---

## 1. 夢爽の要望と理由

- 番長番付を打ちながら、通常時（pt・番番ゾーン・規定到達・示唆）、CZ、AT（対決からの流れ・CCC・上位AT）を少ない操作で順に記録したい
- 汎用の記録では pt・番番ゾーン・CZ終了時の実測値・AT中の流れが残せない（12/7 の実戦でG修正が119回必要だった）
- 機種を足すたびに本体が壊れやすくならないよう、機種の処理は別ファイルにまとめる（Q1＝A）

---

## 2. 作業内容

仕様書のとおり。要点：

1. `js/defs/banchobd.js` を作り、`window.SlotToolsDefs.banchobd` に定義（仕様書 §1・§4・§5）と `ext`（§3 の各役目）を置く。読み込みと失敗時の扱いは東京喰種と同じ
2. `tools/rec/index.html` に差し込み口 H1〜H12 と `RecAPI` を足す。どれも `d.ext` が無ければ素通り。`validSession` に `bPt`・`bUpper` の型確認
3. 上部3項目（AT間G／ポイント／CZスルー）、+N と同数の pt 加算、［ポイント +2］［ポイント +9］の行（［元に戻す］で戻る・履歴に出さない）、CZ中・AT中は両方の行を隠す
4. 通常時：番番ゾーン（開始1タップ・終了シートで pt を上書き＋ボイス）、規定到達（未確認可・前兆ステージ・発展せず・失敗）、レア役で通常時だけ pt+9、示唆（4区分）、当選（契機の初期選択：規定pt／引き戻し）
5. CZ：後半の色（漢磨きチャレンジのみ）、失敗シートで AT間G・pt を**空欄から必須**、データカウンタGも必須、聖火ランプ・開始ステージ、当選時の値の参考表示
6. AT：対決（種目＋通常/強→相手は自動）・チャージ結果（上乗せと合計を別欄）・継続（伍王像レベル任意、失敗で同じopのままAT終了シートへ）・CCC・上位AT
7. AT終了シート：AT間G 0（直せる）・pt 0（自動）・データカウンタG必須・終了画面・開始ステージ・最終獲得枚数
8. 機種マスターに1行（仕様書 §4-11。正式名はちょんぼりすたの機種別一覧と照合）
9. `tools/rec/acct-test.html` を `node tests/rec-account-build-test-page.mjs` で作り直す
10. 選択肢の表記（ボイスのセリフ・カード名・番記者名）は実装前にちょんぼりすた 268978 と照合し、違いがあれば出典に合わせて報告する。キーは仕様書のまま

---

## 3. 検証

1. 新しい検証 `tests/rec-banchobd.verify.mjs`（headless Chrome、既存の rec 検証と同じ harness）：仕様書 §6 の B01〜B23。取消のケース（B02・B03・B05・B10・B15）は、取消後に再読み込みして同じ状態になることも確かめる
2. 既存の rec の検証をすべて通す（特に `rec-vivy` 系・`rec-tokyoghoul*`・`rec-common-*`・`rec-common-ui-*`・`rec-account*`・`rec-cycle-label`・`rec-log-order*`・`rec-stock-*`・`rec-idb-sessions.e2e.cjs`）。既存のアサートを直した場合は、直した行と理由を一覧にする
3. B22（他機種の回帰）：Vivy・東京喰種・からくり2・汎用で同じ操作をしたときの書き出しJSONを基準 main と比べ、`sessionId`・時刻以外が一致すること
4. `git diff f00eae2 -- tools/rec/index.html` で、Vivy の関数・`MACHINES.vivy`・`d.vivy` を含む行に変更が無いことを確かめ、結果を報告に書く
5. スクリーンショットを Downloads の新しいフォルダに保存（360px と 390px）：着席画面、通常時、番番ゾーン中、規定到達中、前兆ステージ中、レア役シート、示唆シート、当選シート（引き戻しが初期選択）、CZ中、CZ失敗シート、AT中、上位AT中、対決シート、チャージ結果シート、AT終了シート

---

## 4. push・反映

- ブランチ `feature/rec-banchobd-1` を切る
- テストがすべて通る → featureブランチを push → **ここで止めて報告**
- シオン確認・ネネ検収・夢爽本人の承認の後、ツムギが main へ `--no-ff` でマージし、push する
  - 公開確認：`/tools/rec/` が 200。`tools/rec/index.html` と `js/defs/banchobd.js` の md5 が raw（push 後のコミット）・Pages・ローカルで一致すること
  - 夢爽への案内：反映後は rec を `?v=` 付きで開き直す
- 文書（featureブランチに含める。夢爽の Downloads にあるものをそのままコピーし、md5 で原本と一致を確かめる）
  - `docs/specs/banchobd-rec-spec-v1.md`（md5 は本書の末尾）
  - `docs/specs/banchobd-rec-instructions-v01.md`（本書）
  - `docs/specs/README.md`：Vivy の2行（`vivy-rec-spec-v1.md`・`vivy-rec-instructions-v01.md`）の直後に2行を**挿入だけ**する
    `| \`banchobd-rec-spec-v1.md\` | tools/rec 番長番付専用記録（js/defs/banchobd.js）の仕様書 v1.0（骨格書 v0.1 夢爽裁定 12/7〜8）。**番長番付記録の正本** |`
    `| \`banchobd-rec-instructions-v01.md\` | tools/rec 番長番付専用記録の実装指示書 v0.1（featureブランチの push まで） |`
  - IDEAS.md：Vivy専用記録の行（`- [x] tools/rec Vivy専用記録（MACHINES.vivy）…`）の直後に1行を**挿入だけ**する
    `- [ ] tools/rec 番長番付専用記録（js/defs/banchobd.js。本体は差し込み口のみ）：通常時（pt・番番ゾーン・規定到達・示唆・レア役+9pt）、CZ（後半の色・失敗時の実測3値・聖火ランプ）、AT（対決・チャージ結果・継続・CCC・上位AT）、AT終了（AT間G・pt 0）。骨格書 v0.1 裁定（12/7〜8）。正本 docs/specs/banchobd-rec-spec-v1.md`
  - ARCHITECTURE.md §5 の「B. 期限がないもの」の表の末尾に1行を**挿入だけ**する（番号は既存の最後の番号＋1）
    `| <次の番号> | tools/rec 番長番付専用記録（機種処理は js/defs/banchobd.js。正本 docs/specs/banchobd-rec-spec-v1.md） | シオン→ミコト |`
- 他の行は書き換えない（並べ替え・言い回しの修正もしない）

---

## 5. commit 名義

- ミコトの実装（js/defs/banchobd.js・tools/rec/index.html・acct-test.html・js/machine-master.js・tests）：`Mikoto <codex@slot-tools.local>`
- 文書（docs/specs・README・IDEAS.md・ARCHITECTURE.md）：`Shion <claude@slot-tools.local>`
- マージ：`Tsumugi <tsumugi@slot-tools.local>`

---

## 6. 報告（push 前に止めたとき）

1. 基準にした main のハッシュと、featureブランチのコミットハッシュ（`git log` からコピーする。push 後のみ。見込みで書かない）
2. `tools/rec/index.html` の差分の要約（H1〜H12 ごとに、どの関数に何行足したか）と、§3-4 の Vivy 無変更の確認結果
3. テスト結果（B01〜B23 と既存の検証）と、直した既存アサートの一覧
4. B22 の JSON 比較の結果
5. スクリーンショットの保存場所
6. 選択肢の表記をちょんぼりすたと照合した結果（直したものがあれば一覧）
7. 仕様書と実装が食い違った点・仕様書で決めきれていなかった点（あれば、どう判断したか）
8. 気づいたが直していない点（あれば）

---

- 仕様書 `banchobd-rec-spec-v1.md` の md5：`e80cdd7ac8d7cfe4d57d69ba88688478`
