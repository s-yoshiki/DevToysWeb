# ADR 0007: Next.js から TanStack Router の SPA（Vite）へ移行する

- Status: Accepted
- Date: 2026-12-15
- Supersedes: AGENTS.md の「Next.js App Router の静的エクスポート」に関する記述

## Context

`apps/web` は Next.js App Router を `output: 'export'`（`trailingSlash: true`）で静的エクスポートし、
S3 + CloudFront から配信している。実際に Next.js の機能として使っているのは次の範囲だけで、サーバー機能は使っていない。

- ルーティング: `app/[locale]/page.tsx`、`[category]/page.tsx`（カテゴリ一覧とコンテンツページ）、
  `[category]/[tool]/page.tsx`、`not-found.tsx`、`app/page.tsx`（`/` → `/ja/`）。
- `generateStaticParams`（約 160 ツール × 2 言語 + コンテンツページ）と `generateMetadata`（SEO、ADR なし）。
- `next/link`（6）、`next/navigation`（8）、`next/dynamic`（2）、`next/script`（GA）、`next-themes`（4）。
- `app/sitemap.ts`、`app/robots.ts`。環境変数は `NEXT_PUBLIC_API_MOCKS` と `NEXT_PUBLIC_DIAGNOSTICS_API_URL`。

関連リポジトリの [s-yoshiki/yagip](https://github.com/s-yoshiki/yagip) は、Vite + TanStack Router の SPA で、
コードベースで定義した `router.tsx` と `@tanstack/react-query` を使っている。同じ構成に揃える。

最大のリスクは SEO である。現在は全ツールページが、ページごとの `title`、`description`、canonical、
`hreflang`、Open Graph、JSON-LD を持つ HTML として配信される。素朴な SPA にすると、すべてのページが同一の
`index.html` になり、検索結果とソーシャルカードが劣化する。

インフラ（`scripts/infra`）には CloudFront Function `index-document-rewrite.js` があり、`/x/` を
`/x/index.html` に書き換え、末尾スラッシュのない URL を 301 で補正している。`/` の `/ja/` への転送は、
現在はクライアント側のリダイレクトで行っている。404 は S3 の 403 を `/404.html`（404 ステータス）に変換している。

## Decision

### 1. 構成

- **Vite + `@vitejs/plugin-react` + `@tanstack/react-router`**。ルートは yagip と同様にコードで定義する
  （`src/router.tsx`）。ルートは `/$locale`、`/$locale/$category`（カテゴリまたはコンテンツページ）、
  `/$locale/$category/$tool`、not found の 4 種類。`$locale`、`$category`、`$tool` はカタログで検証し、
  不正な値は not found にする。URL は現在と同じ（末尾スラッシュあり、`trailingSlash: 'always'`）。
- `next/link` → TanStack の `Link`、`next/navigation` → ルーターのフック、`next/dynamic` → `React.lazy` + `Suspense`、
  `next/script`（GA）→ `index.html` のインラインスクリプト。`next-themes` は Next 固有ではないため、そのまま使う。
- 環境変数は `VITE_` プレフィックスにし、読み取りは `libs/config.ts` の 1 か所にまとめる
  （Node のテストでは `process.env` にフォールバックする）。
- Monaco のワーカーは Vite の `?worker` 形式で読み込む。
- テストランナー（`node --import tsx --test`）は変えない。Vitest は導入しない。

### 2. SEO: ビルド時のプリレンダー（ヘッド + 本文は SPA）

`vite build` の後に `scripts/prerender` を実行し、全ルート × 全言語について `dist/<path>/index.html` を生成する。

- 各 HTML は `index.html`（アプリのシェル）の `<head>` に、`features/seo/domain` が作る `title`、`description`、canonical、
  `hreflang`、Open Graph、Twitter、JSON-LD を埋め込んだもの。`features/seo/domain` は既にフレームワーク非依存なので再利用する。
- `sitemap.xml` と `robots.txt` も、同じスクリプトで生成する（`app/sitemap.ts`、`app/robots.ts` の置き換え）。
- 本文は、クライアントのレンダリングで描く。検索クローラーは JS を実行し、ソーシャルカードは `<head>` を読む。
- 将来、本文も事前に描く必要が出た場合は、同じスクリプトで `react-dom/server` の `renderToString` に拡張できる
  （現在も同じコンポーネントをサーバーでレンダリングしているため、実現性は高い）。今回は行わない。
- 移行前後の回帰確認として、旧ビルド（`out/`）と新ビルド（`dist/`）の全 HTML から `title`、canonical、`hreflang`、
  JSON-LD の件数を取り出して比較するスクリプトを使う。スクリーンショットは使わない。

### 3. CloudFront Function とインフラの調整

プリレンダーで、現在と同じ `/<route>/index.html` のファイル構成が得られる。そのため関数の骨格は維持し、次を調整する。

| 項目                 | 変更                                                                                                                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                  | 関数で `/ja/` へ 301 リダイレクトする（クライアントリダイレクトを廃止）。`defaultRootObject` は不要になる                                                                                                            |
| 末尾スラッシュ補正   | 維持する。ただし `/assets/` 配下や `.` を含むファイル名は、従来どおり対象外にする                                                                                                                                    |
| 未プリレンダーのパス | S3 の 403 を `/404.html`（404 ステータス）に変換する現行の設定を維持する。`404.html` は SPA のシェルで、ルーターが not found を描く。`/index.html` へのフォールバック（200）は使わない（ソフト 404 を避けるため）    |
| キャッシュ           | Vite のハッシュ付き `assets/*` は `Cache-Control: public, max-age=31536000, immutable`、HTML、`sitemap.xml`、`robots.txt` は短い TTL（`no-cache` 相当）にする。`BucketDeployment` の `cacheControl` でソースを分ける |
| 配信元ディレクトリ   | `apps/web/out` → `apps/web/dist`（CDK の `BucketDeployment`、`deploy-content.yml`、`turbo.json` の `outputs`）                                                                                                       |
| `BucketDeployment`   | 出力が約 1,300 → 約 330 オブジェクトに減るので、`memoryLimit` の根拠コメントを更新し、必要なら下げる                                                                                                                 |
| CSP                  | 現在は設定していない。導入する場合は、GA のインラインスクリプトと Vite のモジュールプリロードを許可する必要がある（今回は変更しない）                                                                                |
| 実行環境の制約       | CloudFront Functions の `cloudfront-js-2.0` は `for...of` を使えない。現行どおり添字ループで書く                                                                                                                     |

関数の変更は CDK のデプロイで反映される。AGENTS.md の方針どおり、デプロイやリソースの変更は明示的な指示があるまで行わない。

### 4. 移行手順

| 段階 | 内容                                                                                                                             |
| ---- | -------------------------------------------------------------------------------------------------------------------------------- |
| 1    | Vite のシェル（`index.html`、`main.tsx`）、`router.tsx`、`$locale` ルートを作り、ホームを動かす                                  |
| 2    | カテゴリ、ツール、コンテンツページ、not found のルートと、`next/*` の置き換え（約 11 ファイル）                                  |
| 3    | `scripts/prerender`（HTML、`sitemap.xml`、`robots.txt`）と、前後比較スクリプト                                                   |
| 4    | Monaco ワーカー、MSW（`dev:mock`）、環境変数、GA                                                                                 |
| 5    | CloudFront Function、CDK、ワークフロー、`turbo.json`、`README.md`、`AGENTS.md` の更新と、`next` 関連（依存、`app/`、設定）の削除 |

Tailwind 廃止（ADR 0006）の後に行う。2 つの変更は、前者がスタイル（約 111 ファイル）、後者がルーティングと
ビルド（約 11 ファイルと設定）で、ほぼ重ならない。

## Consequences

- Next.js への依存がなくなり、ビルドと開発サーバーが Vite になる。yagip と構成がそろう。
- 本文が事前に描かれなくなる。表示の初期化は JS の実行後になり、LCP が悪化する可能性がある。ヘッドのプリレンダーで
  SEO とソーシャルカードは維持するが、本文のクローラー評価は検索エンジンの JS 実行に依存する。
- ルーティングは自前の検証（`$locale`、`$category`、`$tool`）が必要になる。`generateStaticParams` に相当する
  ルート一覧は、プリレンダーのスクリプトがカタログから作る。
- CDK と CloudFront Function の変更を伴うため、デプロイ時に動作確認が必要になる。

## Alternatives considered

- **TanStack Start（SSG / プリレンダー）**: 本文もプリレンダーでき SEO に有利だが、サーバー機能を使わない
  このサイトには過剰で、yagip の構成とも異なるため採用しない。
- **本文まで `renderToString` でプリレンダーする**: 初回表示と SEO は有利だが、ハイドレーションの不一致が
  起きやすく（今回も UUID で発生した）、初期コストが大きいため、まずヘッドのみとして将来の拡張に残す。
- **`/index.html` へのフォールバック（200）**: 実装は簡単だが、存在しない URL がすべて 200 を返し、
  ソフト 404 の問題があるため採用しない。
- **Next.js のまま Tailwind だけを外す**: 要望（SPA 化）を満たさないため採用しない。
