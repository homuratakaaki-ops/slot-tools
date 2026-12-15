# 個別実装指示書 R107-B289/B290｜tools/rec 実戦記録のGoogle同期（初期本番版）v0.2

- 宛先：実装担当（ネネが指名。ミコトに委任する場合はツムギが中継・レビュー）
- 独立検収：実装担当以外（ネネまたはひなた）。シオンは工程1の許可表と各工程の差分照合
- 作成：シオン／2026-12-15（JST）。**v0.2**（2026-12-16 00:10 JST）：仕様書 v0.2（R107-B290 反映）に合わせて工程1〜4を修正。実装担当：ミコト（ツムギ経由）予定。発令はネネの照合後
- 仕様：同じ受け渡し箱の「仕様書 R107-B289」（リポジトリでは `docs/specs/rec-sync-spec-v01.md` が正本）。骨格：A10-R107 案件正本 B288/B289
- 基準：main `22bb3888ce4afc464a27e3ab207adc905fb5b4bb`。着手時に main が進んでいたら、そのハッシュと差分パスを報告に書き、tools/rec/index.html・js/rec-store.js が変わっていたら止まって報告
- 本書は **工程0〜5（ローカルと模擬で完結する部分）の実装指示**。工程6以降（実Google・試験配信・本番）は、それぞれ夢爽の直接承認と作業予約の後に、別の短い指示で開始する
- リポジトリでの正本パス（工程0で配置）：`docs/specs/rec-sync-instructions-v01.md`

---

## 0. 守ること

1. **既存の保存を1バイトも変えない。** rec の localStorage `slot-tools-rec`・IndexedDB `slot-tools-rec`・退避キーの形式、save()/load()/flushOutbox()/fixSession()/Undo/取込/書出し/計算関数は触らない。rec の index.html に入れてよいのは仕様 §4 の追加だけ
2. js/rec-store.js・js/machine-master.js・js/play-stats.js・`js/defs/*`・`checker-*`・kado-note は変えない（§9-71 の共通ファイル手順を回避するためにも触らない）
3. Googleとの通信は sync.html と sync-transport.js だけ。rec のページに Google のスクリプトを読み込まない
4. 収支・期待値・集計は rec の既存関数を渡して呼ぶ。同じ式を新しく書かない（§9-84）
5. 実データ（本人の実戦記録）を読まない・使わない。試験はすべて架空データ
6. 工程0〜5では、Google への実通信・GitHub main への書込み・Ready化・マージ・公開・設定変更をしない。feature ブランチへの push と Draft PR は可
7. Draft PR #126（feature/rec-sync-r107）を土台にしない・取り込まない
8. 仕様にないこと・決めきれないことが出たら、当てずっぽうで作らず止まって報告（作業規約12）

## 1. ブランチ・作業予約

- 作業予約表に登録してから着手（対象：slot-tools `feature/rec-sync-v1`、パスは本書 §2 の一覧）。期限付き
- 着手時と push 直前に予約表・開いている PR・main を確認（作業予約表ルール2・3）
- 基準 main の `.github/workflows` は `night-merge.yml`（`night-merge` ラベル付きの open PR を JST 0:00 にマージ）と `sunbreak-bz-e2e.yml` の2本。**この Draft PR に ****`night-merge`**** ラベルを付けない**。着手時に workflows が増えていないか確認して報告に書く

## 2. 変更してよいファイル

| 区分 | パス |
| --- | --- |
| 新規 | `js/rec-sync-projection.js` |
| 新規 | `tools/rec/sync.html`、`tools/rec/sync-client.js`、`tools/rec/sync-transport.js` |
| 変更 | `tools/rec/index.html`（仕様 §4 の追加と UI 版表記のみ） |
| 新規 | `tests/rec-sync-*.mjs`／`.cjs`、`tests/fixtures/rec-sync/*` |
| 新規 | `docs/specs/rec-sync-skeleton-v01.md`（B288＋B289 の写し）、`rec-sync-spec-v01.md`、`rec-sync-instructions-v01.md`、`rec-sync-fields-v01.md`（工程1で作る） |
| 変更 | `docs/specs/README.md`（3〜4行の挿入のみ）、`IDEAS.md`（tools/rec の最後に1行挿入のみ） |

これ以外のパスに差分があれば不合格。

---

## 3. 工程

### 工程0：準備（1コミット）

- 仕様書・骨格書・本書を `docs/specs/` に置く（Notion の本文を Markdown にそのまま写す。写した後、見出し・表・数値が Notion と一致することを報告に書く）。README に挿入。IDEAS.md に1行挿入：
`- [ ] tools/rec 実戦記録のGoogle同期（初期本番版：Android単独書込み・PC/AI閲覧のみ）。仕様 docs/specs/rec-sync-spec-v01.md`

### 工程1：全項目の棚卸しと「構造化文字列の許可表」（ここで止まる）

1. 機械的に棚卸しするスクリプト `tests/rec-sync-fields-inventory.mjs` を作る。入力：index.html の MACHINES（generic 含む全機種）、js/defs/*.js、js/machine-master.js、rec のコード中で session/ev/entry/store に代入されるプロパティ名
2. 出力：`docs/specs/rec-sync-fields-v01.md` に、保存されうる全パスを1行ずつ。各行に「出どころ（コードの行・機種）」「型」「入力の種類（選択肢／コード決定／数値入力／自由入力）」「分析表での扱い（T/E/M/P の列番号、S に出す、除外）」
3. **型を問わず**、全パスを「許可」か「除外」に分ける（仕様 v0.2 §5-1・§5-5）。許可には「型・値の範囲・由来・区分（台／出来事／店舗／収支）」を書く。文字列は「選択肢」「コード決定」だけ。数値は収支の増減と残高を区別し、残高・口座（例 `money.stockStart`）、ledger、旧互換パス、`snap` は除外。自由入力・判断できないものは除外側に入れ、判断できないものには「要確認」と書く
4. 旧データで、選択内容が文章にしか残らない出来事の種類を一覧にする（文章から読み取る処理は作らない。仕様 §5-3 の21列）
5. ここで push して **報告・停止**。シオンが許可表を照合して合格を出すまで工程2に進まない

### 工程2：分析行の作成（js/rec-sync-projection.js）＋S5

- `RecSyncProjection.project(copy, fns)` を純粋関数で。引数を変更しない。戻り値は6タブの2次元配列と件数・除外件数
- 許可表は工程1の表をそのまま JS 定数にして rec-sync-projection.js の中に置く
- 仕様 §5 のとおり。列の順・見出しの文字は仕様の表と完全一致
- テスト `tests/rec-sync-projection.verify.mjs`：仕様 §10-1 の全項目。期待値表はテストの中で独立に書く（投影関数を呼んで作らない）
- 収支列の一致は、同じ架空データを rec に取り込んで実描画した画面の値と比べる（作業規約6：関数直呼びだけで合格にしない）
- カナリア試験は必須（文字列に加え、残高・未知・入れ子・旧パスに入れた固有の数値と真偽）
- 事前測定：実データと同じ形の大容量架空データで、原本バイト数と6タブのセル数を測り、工程5の報告に載せる

### 工程3：rec の入口と固定コピー（index.html）＋S4

- 仕様 §4 のとおり。追加するコードは1か所にまとめ、既存関数の中に処理を挟まない（読むだけ）
- Web Lock は実際に取得し、未完了ジョブの確認から同期DBへの保存の読み戻しまで保持する（空きを確かめるだけの方式は不可）。IndexedDB meta 世代は saveGen 以下を条件にし、記録・簡易収支はIDで突き合わせて欠け・重複を拒否する
- 同期DB `slot-tools-rec-sync` を開くコードは rec と sync.html で同じもの（sync-client.js に置き、rec から読み込んでよい。ただし Google 通信部分は sync-transport.js に分け、rec からは読み込まない）
- テスト `tests/rec-sync-gate.verify.mjs`：仕様 §10-2 の全項目を、実際の rec ページを開いてボタン操作で確認
- 既存の rec テストを全部、基準 main と新しい版の両方で回して結果を並べる（同じであること）

### 工程4：sync.html と同期手順＋S3

- 仕様 §6〜§8。B284 の client/transport を参考にしてよいが、コピーではなく仕様に合わせて書く（試験用の固定SHA・固定件数・r107B284 キーを持ち込まない）
- sync.html：CSP（script-src は自分のファイルと accounts.google.com/gsi/client だけ、connect-src は googleapis.com の必要なものだけ）、自分の JS に SRI、`noindex`、外部計測・広告を読まない。正規URL（クエリなし・最上位ウィンドウ）以外では開始しない
- 「送る前の確認」：Google に通信せず、原本のバイト数と分析表のセル数を表示する（仕様 §7-3）
- 画面：状態・進捗（◯/◯）・停止理由・次の操作。ボタンは44px以上。390px と 360px で崩れない（§9-98 の方法で確認）
- 模擬 Google（ローカルの偽API）を作り、テスト `tests/rec-sync-mock.verify.mjs` で仕様 §10-3 の全項目
  - 応答喪失は「模擬APIでは処理し、ページには失敗を返す」で作る
  - 確定の同一 sheetId 重複は模擬APIでも 400 を返して batch 全体を無効にする
  - 世代1〜5の継続と片付け（確定マーカーは全世代残る）、古い世代の確定要求が遅れて届いたときの拒否、確定記録（45値）の3か所一致と読取側の不一致検出
  - 容量・減少確認（記録数・出来事数・簡易収支数）・初回0件・4.5MB 超は、模擬APIへの書込み回数0で止まること
  - 識別子の拒否、2タブ（rec と sync.html の両方）
- 外部への通信はテスト中すべて遮断し、遮断した要求が0件であることをログに出す

### 工程5：Draft PR と独立検収依頼（ここで止まる）

- 1課題1コミットで工程0〜4（工程1の許可表の修正はその後の別コミット可）
- Draft PR を作成（Ready にしない）。PR 本文：基準 main、各コミット、変更パス一覧、テスト結果、未確認
- 検収用 ZIP：対象ファイル一式、MANIFEST（パス・SHA-256）、架空データ、テストとログ、360/390 の画面画像（sync.html の各状態、rec の入口、ゲート不合格の表示）
- 受け渡し箱に「R107-B290 独立検収依頼」を書いて読み戻す。シオンは差分照合、独立検収は実装担当以外

---

## 4. 工程6以降（今は着手しない。承認ごとに別指示）

| 工程 | 中身 | 必要なもの |
| --- | --- | --- |
| 6 | S1・S2（実Google、試験データセット、PC 自動ブラウザ、同一セッション） | 夢爽の直接承認・作業予約。試験ページ `sync-test-s12.html` の配信が必要なら、その配信の承認も |
| 7 | 統合（Android 1回、架空、試験データセット） | 同上 |
| 8 | 旧R107試験ページの撤去（別PR） | 夢爽の承認 |
| 9 | 本番反映（rec の入口と sync.html） | 夢爽の対象指定の承認 |
| 10 | 初回登録と実データの初回同期 | 夢爽の直接承認。本人の操作 |

- S1 の作り方（決定事項）：Playwright の `route.fetch()` で実際に Google へ送り、`route.abort('internetdisconnected')` で応答だけ隠す。人が回線を切る試験はしない
- S1/S2 は、できるだけ1回の PC 本人確認でまとめる

## 5. 報告

- 工程1・工程5で止まって報告。様式：ブランチ先頭と基準 main のハッシュ／変更パス／テスト結果（本数・合格数・既定SKIP）／基準 main との既存テスト比較／rec の既存保存が不変である証拠／未確認／仕様に無くて決めたこと
- コミット名義：実際に作業した人。ハッシュは `git log` からコピーし、push 後に報告
- 報告の後、WISHLIST/IDEAS の更新案を添える（作業規約11）
