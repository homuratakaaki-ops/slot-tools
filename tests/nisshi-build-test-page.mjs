// node tests/nisshi-build-test-page.mjs
// 稼働日誌のテスト版 tools/nisshi/test.html を tools/nisshi/index.html から作る。
// 保存先（IndexedDB）を本番と分け、play-stats.js・tg-hanbetsu-view.js はテスト版のファイルを読む。
// 書き出しの format（slot-tools-nisshi）は本番と同じまま（書き出し・復元の互換のため置き換えない）。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

export function buildTestPage(source) {
  for (const [from, to, count] of [
    ['<title>稼働日誌</title>', '<title>稼働日誌（テスト版）</title>', 1],
    ["const DB_NAME='slot-tools-nisshi',", "const DB_NAME='slot-tools-nisshi-test',", 1],
    [/<script src="\.\.\/\.\.\/js\/play-stats\.js(?:\?v=[^"]*)?"><\/script>/g, '<script src="../../js/play-stats-test.js"></script>', 1],
    [/<script src="\.\.\/\.\.\/js\/tg-hanbetsu-view\.js(?:\?v=[^"]*)?"><\/script>/g, '<script src="../../js/tg-hanbetsu-view-test.js"></script>', 1],
    [/<script src="\.\.\/\.\.\/js\/day-rules\.js(?:\?v=[^"]*)?"><\/script>/g, '<script src="../../js/day-rules-test.js"></script>', 1],
  ]) {
    assert.equal(from instanceof RegExp ? [...source.matchAll(from)].length : source.split(from).length - 1, count, `置換数: ${from}`);
    source = source.replaceAll(from, to);
  }
  return source;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(new URL('../tools/nisshi/test.html', import.meta.url),
    buildTestPage(fs.readFileSync(new URL('../tools/nisshi/index.html', import.meta.url), 'utf8')));
}
