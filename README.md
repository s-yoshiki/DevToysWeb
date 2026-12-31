<h1 align="center">
  DevToysWeb
</h1>
<p align="center">
  A bilingual collection of free, browser-based developer tools
</p>
<p align="center">
  <a href="https://devtoys.ex-foundry.com/" target="_blank">
    <img src="https://img.shields.io/badge/Website-devtoys.ex--foundry.com-blue" alt="Website" />
  </a>
</p>

## Website

ブラウザからそのまま使えます。インストールは不要です。

- 日本語: <https://devtoys.ex-foundry.com/ja/>
- English: <https://devtoys.ex-foundry.com/en/>

変換・エンコード・フォーマット・生成など、開発でよく使うツールを日英2言語で提供しています。
入力データの変換はブラウザ内で完結します（DNS・WHOIS・OGP・SEO・JWT検証など、
ネットワークアクセスが必要なツールのみ API を経由します）。

## Description

DevToysWeb is an independent web app offering free developer tools in Japanese and English.
It runs in the browser and includes utilities for conversion, formatting, generation, validation,
and diagnostics. The project was inspired by [DevToys](https://github.com/veler/DevToys),
[DevToysMac](https://github.com/ObuchiYuki/DevToysMac), [DevBox](https://www.dev-box.app/), and
[DevUtils](https://devutils.app/).

DevToysWebは、DevToys、DevToysMac、DevBox、DevUtilsに着想を得た独立したWebアプリです。
開発者向けの変換・整形・生成・検証・診断ツールを日英2言語で提供し、ブラウザからそのまま利用できます。

## Local development

```
# init repository
git clone https://github.com/s-yoshiki/DevToysWeb.git
cd DevToysWeb

# install dependencies
$ pnpm install

# serve with hot reload at localhost:5173
$ pnpm dev

# build for production and launch server
$ pnpm build
$ pnpm start

# lint and format with Oxlint / Oxfmt
$ pnpm check
$ pnpm format
```

## API mocks

DNS・TLS・HTTP診断、WHOIS検索、OGPチェック、SEOチェック、JWT署名検証は `apps/api`
(Lambda) を呼び出します。ローカルでは [MSW](https://mswjs.io/) がこれらのレスポンスを
返すため、AWSに接続せずに動作確認できます。

```sh
# service workerを有効にしてdevサーバーを起動
pnpm --filter @repo/web dev:mock
```

ハンドラーは `apps/web/src/mocks/handlers.ts`、フィクスチャーは
`apps/web/src/mocks/fixtures.ts` にあります。次のホスト名で分岐を確認できます。

| 入力                          | 挙動                                                    |
| ----------------------------- | ------------------------------------------------------- |
| 任意のURL / ドメイン          | 正常なページレポート                                    |
| `sloppy.example.com`          | メタタグ・見出し欠落。SEO/OGPチェックが警告と失敗を返す |
| `unreachable.example.com`     | 取得失敗。エラーバナーを表示                            |
| `redirected.example.com`      | リダイレクト後に404                                     |
| `localhost` / `10.0.0.1` など | SSRFガードのエラーメッセージ                            |

`pnpm --filter @repo/web test` はNode側の同じハンドラーを使い、APIクライアントの
リクエスト内容とエラー処理を検証します。モックは `VITE_API_MOCKS=enabled`
かつ開発ビルドのときだけ読み込まれ、本番の静的出力には含まれません。

## AWS deployment

The production architecture is a private S3 bucket behind CloudFront, with `/api/*`
routed to a Lambda Function URL. The CDK application lives in `scripts/infra`, and
server-side API handlers live in `apps/api`.

Development and CI use Node.js 26. The Lambda currently uses AWS's latest managed
Node.js runtime (24) until the Node.js 26 managed runtime becomes available.

The site is served from `https://devtoys.ex-foundry.com` (prd) and
`https://dev.devtoys.ex-foundry.com` (dev). Both names live in the delegated
`devtoys.ex-foundry.com` hosted zone. CloudFront only accepts certificates from
`us-east-1`, so the ACM certificate is created by a separate stack pinned to that
region and passed to the site stack as a cross-region reference — which is why
`us-east-1` must be bootstrapped as well.

```sh
# One-time bootstrap for the target account/region. The CDK app is evaluated even
# for bootstrap, so the environment context is required.
AWS_PROFILE=ex-foundry pnpm --filter @repo/infra cdk bootstrap aws://822013579886/ap-northeast-1 --context environment=prd
# us-east-1 hosts the CloudFront certificate stack
AWS_PROFILE=ex-foundry pnpm --filter @repo/infra cdk bootstrap aws://822013579886/us-east-1 --context environment=prd

# Build the static site and deploy dev or prd from your machine.
# These deploy the certificate stack and the site stack together.
pnpm install
pnpm build
AWS_PROFILE=ex-foundry pnpm --filter @repo/infra deploy:dev
AWS_PROFILE=ex-foundry pnpm --filter @repo/infra deploy:prd
```

The environment stacks are named `DevDevToysStack` and `PrdDevToysStack`, with
their certificates in `DevDevToysCertificateStack` and `PrdDevToysCertificateStack`.
Both environments are deployed to AWS account `822013579886` in `ap-northeast-1`,
using the `AWS_PROFILE=ex-foundry` profile for local operations. Point that
profile at `822013579886` before running any of the commands above. To target a
different account or region temporarily, pass `-c account=<id>` / `-c region=<region>`
to the CDK commands, or set `CDK_DEPLOY_REGION`. An ambient `AWS_REGION` is
deliberately ignored so a shell setting cannot retarget the stacks.

`GET /api/health` returns the API health status through the CloudFront domain.

GitHub Actions deploys pushes to `main` to `prd`. A manual workflow run can deploy
either `dev` or `prd`. Configure both GitHub environments with the variables
`AWS_DEPLOY_ROLE_ARN` and (optionally) `AWS_REGION` and `AWS_ACCOUNT_ID`. Both
workflows assert that the assumed role lives in `AWS_ACCOUNT_ID` (defaulting to
`822013579886`) before deploying, so a stale role ARN fails fast rather than
deploying to the wrong account. The role must trust GitHub's
OIDC provider for this repository and have permission to deploy the CDK stack. No
long-lived AWS access keys are required.
The shared OIDC provider and environment-specific deployment roles are managed
centrally by `s-yoshiki/aws-terraform`, not by this CDK application.

The `Deploy website content` workflow can update only the static S3 content for a
selected environment without running CDK. It reads the bucket name and CloudFront
distribution ID from the environment stack, synchronizes `apps/web/dist`, and
invalidates the CloudFront cache. Run the CDK deployment once after adding these
stack outputs. The deployment role also needs S3 object write/delete permissions,
`cloudformation:DescribeStacks`, and `cloudfront:CreateInvalidation`.

## Tools

Tools are grouped by purpose, and each group has its own page (`/ja/categories/<group>/`).

| Group         | Examples                                                    |
| ------------- | ----------------------------------------------------------- |
| `data`        | JSON / YAML / XML / CSV / SQL formatting, conversion, diff  |
| `encoding`    | Base64, URL, JWT, hash, HMAC, certificate decoding          |
| `text`        | Text diff, analysis, mojibake repair, Markdown preview      |
| `development` | Regular expressions, cron, cURL conversion, JS / TS runner  |
| `web`         | Site diagnostics, OGP, SEO, WHOIS, CIDR, HTTP status codes  |
| `media`       | Image conversion and compression, EXIF removal, colours, QR |
| `time-math`   | Date and time zones, timers, calculator, units              |
| `generate`    | UUID, lorem ipsum, QR codes, emoji, search queries          |

## Contributing

See [CONTRIBUTING](./CONTRIBUTING.md)
