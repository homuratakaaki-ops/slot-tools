# 指示書：押忍！番長番付 簡易型カウンター v0.1（Claude Code 用）

発行：シオン／2026-12-08
リポジトリ：`homuratakaaki-ops/slot-tools`
起点：main `6050bd6`（新版テンプレの誤字修正を反映済み）
仕様書：`docs/specs/banchobd-simple-checker-v01.md`（この指示書と一緒に渡す）

## 0. 着手前に

1. Notion 作業台帳の**作業予約表**を確認する。slot-tools に他の予約があれば着手せず、夢爽に知らせる。予約がなければ、この作業の予約を入れる
2. `git fetch` で main が `6050bd6` のままか確かめる。進んでいたら、差分に番長番付のファイルが含まれないことを確認してから進める
3. 仕様書と、この指示書を `docs/specs/` に置く（名義 Shion <claude@slot-tools.local>）

## 1. 作業内容

ブランチ：`feature/banchobd-simple`。実装はミコト（Codex）に MCP 経由で委任してよい。

1. `checker-data/banchobd-simple.js` を新規作成する（仕様書 §1〜§5）
   - 書き方は `checker-data/twin2.js` を手本にする。設定値（参照表など）は `checker-data/banchobd-test.js` から**コピー**する。元ファイルは読み込まない
   - テンプレ原文は `js/banchobd-v05-model.mjs` の `ORIGINAL` を1文字も変えずにコピーする（6050bd6 で誤字修正済み。`tests/fixtures/banchobd-nana-original.txt` と同じ文字列）
   - 保存キーは `banchobd-simple-checker-v1`。`normalizeState` で、すべてのカウントを0以上の整数にそろえる
2. `banchobd-simple-checker.html` を新規作成する（`twin2-checker.html` と同じ骨組み・同じ解析タグと広告タグ・`<meta name="robots" content="noindex,nofollow">`）
3. テストを追加する（既存のテストの置き場所と書き方に合わせる）
   - テンプレの置き換えが59個で、原文の `0/0回|0/0|0回` の数と一致する
   - 全項目が0のとき、出力が `tests/fixtures/banchobd-nana-original.txt` と完全に一致する（Windows で改行が CRLF になってもこの新しいテストが落ちないよう、比較の前に fixture の `\r\n` を `\n` にそろえる）
   - 出力に「舞依」「剛鉄」が含まれない
   - 直撃のボタンを1回押すと、直撃の内訳とAT初当りがそれぞれ＋1になる。減算モードでは両方−1になる。取消で両方戻る
   - ゾーンの「不明」は、テンプレの分母に入らない
   - 保存キーが `banchobd-simple-checker-v1` だけで、`banchobd-checker`・`banchobd-checker-v3-review`・`banchobd-checker-v5-review` に読み書きしない
4. NEW欄は触らない。`tests/dec07-three-publish.test.mjs` は NEW欄8行を全文で固定しているため、NEW欄を変えると落ちる（NEW欄の追加は導線PRで行う）
5. **変更禁止**：`checker-engine.js`、`checker-data/banchobd-test.js`、`banchobd-checker.html`、`js/banchobd-v05-*`、`checker-data/banchobd-v05.mjs`、`checkers.html`、`index.html`、`banchobd-guide.html`（導線・ガイド・NEW欄は、夢爽の実機確認後に別のPRで行う。仕様書 §7）

## 2. 検証手順

1. `node --test` が全件通る（既存の件数＋今回の追加分）
2. ブラウザ幅 320・360・390・412px で、各タブに横はみ出しがない。2〜3つボタンの行は、1つずつ44px以上
3. 手で確かめること
   - 各ボタンの加算・減算・取消
   - データリセット（2度押し・3秒で解除・取消で1回戻せる）
   - カード画像（通常・詳細）の出力
   - なな様テンプレのコピー
4. 新版（`banchobd-checker.html`）を同じブラウザで開き、記録が混ざらないことを確かめる。具体的には、簡易型で数えてから新版を開き、新版の記録が変わっていないこと
5. 変更したファイルが「新規2つ＋テスト＋docs/specs の2つ」だけであることを `git diff --stat main` で示す

## 3. push と main への反映

- **feature ブランチへの push は承認済み**
- **main への反映は未承認**。シオンの検収で合格したあと、その時点での夢爽本人の承認を待つ。この指示書を承認の代わりにしない
- 新しいページで使っている人がいないため、日中の反映でよい（記録が消える人がいない）

## 4. commit の名義

- 実装（JS・HTML・テスト）：`Mikoto <codex@slot-tools.local>`
- `docs/specs/` の2ファイル：`Shion <claude@slot-tools.local>`

## 5. 報告に含めること

- ブランチ名と、最後の commit のハッシュ
- `git diff --stat main` の結果
- テストの件数と結果
- 新規2ファイルの md5（シオンが raw.githubusercontent.com の commit 固定URLから取得して照合する）
- 作業台帳への記録（終わったこと／残り・未確認事項／状態／次の1ステップ）
