# 指示書：押忍！番長番付 簡易型カウンター 公開の仕上げ（Claude Code 用）

発行：シオン／2026-12-08
リポジトリ：`homuratakaaki-ops/slot-tools`
起点：main `e2b708f`（簡易型 v0.2 反映済み。noindex・導線なし）

## 夢爽の決定（2026-12-08 23:16、実機確認後）

- 「終了が開始より小さいため計算していません」の注意文が弱いので、もう少し目立たせる
- ほかは問題なし。これを直したら正式に公開する

## 0. 着手前に

1. Notion 作業台帳の作業予約表を確認する。slot-tools に競合があれば着手せず、夢爽に知らせる。なければ予約を入れる
2. main が `e2b708f` のままか確かめる
3. この指示書を `docs/specs/banchobd-simple-publish-instructions.md` として置く（名義 Shion）

## 1. 作業内容

ブランチ：`feature/banchobd-simple-publish`

### 1-1. 注意文を目立たせる（`banchobd-simple-checker.html`・`checker-data/banchobd-simple.js`）

- 注意文の見た目：文字は `var(--danger)`（#ff5c5c）・13px・太字。左に `var(--danger)` の線（3px）を引き、薄い赤の背景（例 `rgba(255,92,92,.12)`）を敷く。先頭に「⚠ 」を付ける
- 指定は `banchobd-simple-checker.html` の `<style>` に `.bs-warn{…}` として足す。JS 側は `class="hint warn"` を `class="bs-warn" role="alert"` に変える
- 文言は「⚠ 終了が開始より小さいため計算していません。数字を確かめてください」
- `checker-data/banchobd-simple.js?v=` を `20261208-pub` にする

### 1-2. 正式公開

1. `banchobd-simple-checker.html` の `<meta name="robots" content="noindex,nofollow">` を削除する
2. `banchobd-checker.html`（新版）のヘッダーにある `.v5-links` の「使い方」の後に、`<a href="banchobd-simple-checker.html">簡易型（タップで数える）</a>` を1本足す。新版の JS・データ・保存処理・`?v=` は変えない
3. `sitemap.xml` に `https://slot-tools.jp/banchobd-simple-checker.html` を足す（`banchobd-checker.html` の行の直後。書き方は前後の行に合わせる）
4. `checkers.html` には載せない（番長番付は1行のまま）
5. `banchobd-guide.html` の「出典」の節の直前に、節を1つ足す

```
<section class="section"><h2>簡易型カウンター（タップで数える）</h2>
<p><a href="banchobd-simple-checker.html">簡易型カウンター</a>は、出たらその場で1タップで数える形です。新版とは記録が別々に保存されます（どちらかを消しても、もう一方は残ります）。</p>
<p>通常ゲーム数は、メニュー画面の「通常ゲーム数」を打ち始めと打ち終わりに入れます。AT初当り確率は（終了−開始）÷AT初当り回数です。</p>
<p>AT初当りは、当選した契機のボタン（漢磨きチャレンジの色ごとの成功・漢磨きバトルの成功・直撃・天井・契機不明）を押すと一緒に増えます。分からないときは「契機不明」で大丈夫です。</p>
<p>ゾーンは、その帯を通過したら「当選／ハズレ／不明」を1回押します。不明は当選率に含めません。</p>
</section>
```

   書き方（クラス名など）は既存の節に合わせる。ガイドの `?v=` 等があればそろえる
6. `index.html` の NEW欄の先頭に1行足し、いちばん古い行を1行消す（§9-92。8行を保つ）
   - `<p>12/9｜<a href="banchobd-simple-checker.html">押忍！番長番付 簡易型カウンター（タップで数える）を追加</a></p>`
   - 日付は push する日に合わせる（12/8 のうちに出すなら 12/8）
7. `tests/dec07-three-publish.test.mjs` の NEW欄8行の比較を、新しい8行に合わせて直す
8. 公開の確認をしているテスト（sitemap・noindex・導線を見るもの）があれば、簡易型を足した状態に合わせる。ほかの機種の確認は変えない

### 1-3. 変更禁止

- 共通エンジン、新版の JS・データ・保存処理、`checker-data/banchobd-test.js`
- 簡易型の数え方・保存先・テンプレ（今回は注意文の見た目と文言だけ）

## 2. 検証手順

1. `node --test` が全件通る（Windows の改行コードで落ちる既存2件は除いて報告）
2. 簡易型のテストに足す
   - 終了＜開始で `.bs-warn` が `role="alert"` 付きで1つ出て、未入力・正常時は出ない
   - noindex がない
3. ブラウザ検証（`tests/banchobd-simple.browser.mjs`）全件合格。320〜412px で、注意文が横にはみ出さない
4. 新版：ヘッダーのリンクが1本増えただけで、記録の保存内容が変わらない（新版のブラウザテストが通る）
5. `git diff --stat main` で、変更が上のファイルだけであることを示す

## 3. push と main への反映

- feature ブランチへの push は承認済み
- main への反映は、シオンの検収に合格したあと、夢爽本人が Claude Code のチャットで直接承認する
- 保存データに影響しない変更なので、承認が出れば日中・夜を問わず反映してよい

## 4. commit の名義

- 実装・テスト：`Mikoto <codex@slot-tools.local>`
- docs：`Shion <claude@slot-tools.local>`

## 5. 報告に含めること

- ブランチ名と最後の commit のハッシュ、`git diff --stat main`
- テストの件数と結果、ブラウザ検証の結果
- 変更した HTML・JS・sitemap.xml の md5
- 注意文の画面写真（390px）を自分の目で確認した結果
- 作業台帳への記録と、予約の解除
