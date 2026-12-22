# capture-fixtures

ブラウザと HTTP クライアントの統合テスト用に、応答の遅延、リダイレクト、リトライ、画像の遅延読み込みを再現できる Fastify サーバーです。
テストごとにレスポンスや失敗の回数を指定し、実際に何回リクエストが届いたかを確認できます。

A programmable Fastify server for browser and HTTP integration tests.
Reproduce slow responses, redirects, retries and lazy loading on demand, then check how often the client requested each resource.

## ローカルで試す / Run locally

Node.js 26 と package.json に指定した pnpm を使用します。Use Node.js 26 and the pnpm version pinned in package.json.

```sh
git clone https://github.com/uraitakahito/capture-fixtures.git
cd capture-fixtures
pnpm install --frozen-lockfile
pnpm run build
CAPTURE_FIXTURES_HOST=127.0.0.1 pnpm start
```

別の端末から確認します。In a second terminal, check the server.

```sh
curl -fsS http://127.0.0.1:8080/health
```

## HTTP テスト / In-process test

ビルド後、リポジトリのルートで実行できます。Run from the repository root after building.

```sh
node --input-type=module <<'JS'
import assert from "node:assert/strict";
import { buildFixture, scenarios } from "./dist/index.js";
const app = buildFixture();
try {
  const response = await app.inject(scenarios.httpStatus(503));
  assert.equal(response.statusCode, 503);
} finally {
  await app.close();
}
JS
```

## ドキュメント / Documentation

- [日本語](https://uraitakahito.github.io/capture-fixtures/ja/) · [English](https://uraitakahito.github.io/capture-fixtures/)
- [シナリオ一覧](https://uraitakahito.github.io/capture-fixtures/ja/scenarios/) · [Scenario reference](https://uraitakahito.github.io/capture-fixtures/scenarios/)

## 利用例 / Projects using capture-fixtures

- [BrowserHive](https://github.com/uraitakahito/browserhive) — ブラウザによるページ取得の E2E テスト / browser capture tests
- [capture-ledger](https://github.com/uraitakahito/capture-ledger) — クロールの動作確認 / crawl integration tests

## License

[Unlicense](./LICENSE)
