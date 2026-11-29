// node tests/nisshi-ui-build-test-page.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

export function buildTestPage(source) {
  for (const [from, to] of [
    ["const DB_NAME='slot-tools-nisshi',", "const DB_NAME='slot-tools-nisshi-test',"],
    ['<title>稼働日誌</title>', '<title>稼働日誌（テスト版）</title>'],
    ['<small>UI nisshi3</small>', '<small>テスト版</small>'],
    ['<div id="notice" role="status"></div>', '<p class="muted">テスト版：本番の日誌とは別の保存先です。ここでの取り込み・登録は本番に入りません</p>\n<div id="notice" role="status"></div>'],
    ["'nisshi-'+localDate", "'nisshi-test-'+localDate"],
  ]) {
    assert.equal(source.split(from).length - 1, 1, `置換数: ${from}`);
    source = source.replace(from, to);
  }
  return source;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(new URL('../tools/nisshi/test.html', import.meta.url),
    buildTestPage(fs.readFileSync(new URL('../tools/nisshi/index.html', import.meta.url), 'utf8')));
}
