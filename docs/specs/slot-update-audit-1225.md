# SLOT-UPDATE-AUDIT-1225 PR-2 — 分離確認版

- 設計正本：<https://app.notion.com/p/440e6e8ef88d81ed8465c903c703afb1>（シオン・2026-12-25）。基準 main: a489e8c9f7ab9beffc5b817db65c8991f66d4460。
- 夢爽の承認：2026-12-25 01:02:47 JST、実装・Draft PR・シオン独立検収依頼まで。本番・テスト版の公開、Ready化、マージは未承認。
- 参照だけの3機種は別PR #193。PR-2では本番コード・保存キー・URLを変更しない。NEW/機種一覧/sitemapへの導線なし。通常ページの既存計測・広告タグ・共通エンジン・設定推測エンジンは変更しない。

| 機種 | 確認用ファイル（HTML） | 確認用保存キー |
|---|---|---|
| バジリスクⅣ | basilisk4-audit1225-test-checker.html / basilisk4-audit1225-test-guide.html | basilisk4-checker-v1-audit1225-test |
| まほあこ | mahoako-audit1225-test-checker.html / mahoako-audit1225-test-guide.html | mahoako-checker-v1-audit1225-test |
| アサルトリリィ | assaultlily-audit1225-test-checker.html / assaultlily-audit1225-test-guide.html | assaultlily-checker-v1-audit1225-test |

各ページは noindex,nofollow、独立した機種JSを読み込み、既存保存キーから自動コピーしない。旧形式は架空の記録を確認用キーに直接置いた状態で互換性を検証する。本番移行は別承認と検収、夢爽の実機確認後に行う。

## バジリスクⅣ
- goldResult.noReturn / returned は nanaEnd.pair の内数。未確認は差分で計算し保存しない。内訳合計が親を越すデータは消さず要確認・金枠の下限表示を停止し、結果の減算で訂正可能。
- 親の減算は未確認が1以上のときのみ。加算は親を1回入力した後に結果を割り振る。復帰なしの範囲は設計書 §3-2 の安全側の条件。
- over.o456/o666 は画面中央に突破表示を見た回のみ。全体の最高示唆に入れるが、ユニバプレート行の括弧はプレートのみに限定。
- 既存ナナ様テンプレは文字・空白・記号を維持。突破表示は記録があるときに追記し、金枠の結果は振り分け（noReturn/returned）があるときに未確認も含めて追記する。旧金枠合計だけの記録はテンプレを変えず、入力・詳細カードでは未確認として表示。無効な内訳は要確認と表示。公開後の事後連絡は別工程。
- 終了画面・CZ失敗ボイスと状況別ステージの参照は設計 §3-5。必勝本リンクは掲載しない。

## まほあこ
- counts.atOther の意味・既存公表値は変更しない。atRoute.direct / viaCz を内数とし未確認は差分。親の減算・無効内訳の扱いは金枠と同様。天井・引き戻し・ボーナス契機は直AT内訳に入れない。直AT実測1/xは算出しない。
- edPush.white/blue/green/red/rainbow/unknown の記録を追加。rankは全て0で確定演出・設定推測から除外、不明は割合の分母から除外。
- 公表値は設計 §4 に従う。通常時直AT、突然RB、パネルキャラ振り分け、フリーズを既存参照形式で独立した表として追加。百合メーター、CZストックを明記。既存設定推測、初当り合計・カードのAT欄は不変。

## アサルトリリィ
- notice.chanceA/chanceB/ramune/rune4/rune5。確定演出に入れるのは後ろ3種のみ。開発元の★表記とちょんぼりすたの下限を区別する。青ラムネ・★なしは行を作らない。
- ヒュージバトルは実戦示唆の参照のみ。リフレイン非滞在の説明を追加。従来の奇偶逆・上位AT後50G等は維持。

## 検証
- `node --test tests/audit1225-input.test.mjs`：旧形式、未知キー、内訳上限・不正復旧、ナナ様テンプレ、推測不変、確定演出数、参照値、別キー・詳細カード最大40行。
- `CHROME_PATH=/path/to/chrome node tests/audit1225-input.browser.mjs`（Windowsでは環境変数 CHROME_PATH を設定）：localhost・一時プロファイル、外部通信遮断、実クリック・減算・取消・再読込・本番キーの架空非ゼロデータのバイト一致・カード・320/360/390/412/1280pxの全タブとガイド。
- 本番・実機・実データは使わない。独立検収では設計書の全セル、画面、旧記録・カードを再確認する。
