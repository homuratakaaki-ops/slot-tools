# 指示書：押忍！番長番付 新版テンプレの誤字修正 v0.1（Claude Code 用）

発行：シオン／2026-12-08
リポジトリ：`homuratakaaki-ops/slot-tools`
起点：main `e6e002e`
夢爽の決定（2026-12-08 19:23）：新版（まとめて入力型）のなな様テンプレの誤字を直す

## 0. 着手前に

1. Notion 作業台帳の作業予約表を確認する。slot-tools に他の予約があれば着手せず、夢爽に知らせる。なければ予約を入れる
2. 簡易型カウンター（`banchobd-simple-instructions-v01.md`）より**先に**この作業を行う。2つを同時に進めない
3. この指示書を `docs/specs/banchobd-template-typo-v01.md` として置く（名義 Shion <claude@slot-tools.local>）

## 1. 直す内容（3か所・表記だけ）

出典はちょんぼりすたとDMMぱちタウンです。どちらにも「舞依」「剛鉄」の表記はありません。

| 場所 | 誤 | 正 |
|---|---|---|
| 番長カードの行 | `舞依       ▶︎` | `舞衣       ▶︎` |
| 番長カードの行 | `🌈剛鉄  ▶︎` | `🌈鋼鉄  ▶︎` |
| AT終了画面の行 | `舞依 牡丹(設定5期待)▶︎` | `舞衣 牡丹(設定5期待)▶︎` |

空白・改行・絵文字・ほかの文字は1文字も変えない。

## 2. 作業内容

ブランチ：`fix/banchobd-template-typo`

1. 次のファイルの `ORIGINAL` を、上の3か所だけ直す
   - `js/banchobd-v05-model.mjs`（本番）
   - `js/banchobd-v04.js`（本番では読み込んでいないが、テストが同じ原文を比べるため、そろえる）
2. `tests/fixtures/banchobd-nana-original.txt` も同じ3か所を直す
3. 「剛鉄」で照合しているテストを「鋼鉄」に直す
   - `tests/banchobd-v04.test.js` 88行目付近
   - `tests/banchobd-v04.browser.mjs` 117行目付近
   - `tests/banchobd-v05.browser.mjs` 183行目付近
4. キャッシュ対策（古いテンプレが残らないようにする）
   - `js/banchobd-v05-ui.js` の `import CounterModel from './banchobd-v05-model.mjs';` を `'./banchobd-v05-model.mjs?v=20261208-typo'` にする
   - `banchobd-checker.html` の `js/banchobd-v05-ui.js?v=…` を `?v=20261208-typo` にする
   - `tests/banchobd-publish.test.mjs` 102行目付近が `?v=20261207-banchobd-reftext` を固定で確かめているので、新しい番号に直す。古い番号 `20261207-banchobd-reftext` が残っていないことも確かめる行を足す（103行目と同じ書き方）
5. `index.html` の NEW欄の先頭に1行足す（§9-92。上限8行なので、いちばん古い行を1行消す）
   - `<p>12/8｜<a href="banchobd-checker.html">押忍！番長番付 テンプレのキャラ名表記を修正</a></p>`
6. 変更禁止：`checker-engine.js`、`checker-data/banchobd-test.js`、保存データの形と保存キー、テンプレ以外の表示

## 3. 検証手順

1. `node --test` が全件通る
2. リポジトリ全体で `grep -rn "舞依\|剛鉄"` が0件になる（`docs/` の記録文は除いてよい）
3. 3か所以外にテンプレが変わっていないことを示す。直す前と後の `ORIGINAL` の差分が、この3か所だけであること
4. ブラウザで `banchobd-checker.html` を開く。記録が入った状態でカードタブのテンプレを確認し、「舞衣」「鋼鉄」で出て回数が正しいこと
5. 既存の記録が消えないこと。直す前の版で記録を入れておき、新しい版で開いても残っていること
6. `git diff --stat main` を示す

## 4. push と main への反映

- feature ブランチへの push は承認済み
- main への反映は未承認。シオンの検収で合格したあと、その時点での夢爽本人の承認を待つ
- 保存データに影響しない表記だけの修正なので、承認が出れば日中に反映してよい。テスト版ページは作らない

## 5. commit の名義

- 実装とテスト：`Mikoto <codex@slot-tools.local>`
- `docs/specs/` の指示書：`Shion <claude@slot-tools.local>`

## 6. 報告に含めること

- ブランチ名と、最後の commit のハッシュ
- `git diff --stat main` の結果
- テストの件数と結果
- `js/banchobd-v05-model.mjs`・`js/banchobd-v05-ui.js`・`banchobd-checker.html`・`index.html` の md5
- 作業台帳への記録（終わったこと／残り・未確認事項／状態／次の1ステップ）

## 7. 反映後（夢爽）

- なな様へ事後報告する：「テンプレのキャラ名 舞依→舞衣、剛鉄→鋼鉄 を直しました。合わなければ教えてください」
