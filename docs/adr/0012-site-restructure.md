# ADR 0012: 目的別の分類に再編し、重複ツールを統合する

- Status: Accepted
- Date: 2026-12-31
- Supersedes: ADR 0005 のうち「サイドバーは密度調整にとどめる」とした部分

## Context

81 ツールを 12 カテゴリで並べており、次の問題がある。

- カテゴリの件数が 2〜12 と偏り、ハッシュが「生成」、Cron が「変換」にあるなど目的から探しにくい。
- カテゴリに URL がなく、共有や検索流入の受け皿にならない。
- ホームに全ツールのカードが並び、モバイルで約 10,000px になる。検索もヘッダーとホームで挙動が違う。
- IPv4 サブネットと CIDR、画像変換 3 種、ネットワーク情報とデバイス情報、電卓 2 種は機能が重複する。

カテゴリは既存 URL（`/ja/<category>/<tool>/`）の一部なので、分類の変更で URL を変えると検索評価と
ブックマークを失う。

## Decision

1. **分類と URL を分離する。** カタログの `category` は URL の区分としてのみ残し、表示の分類は新しい
   `group`（8 種）が担う。グループページを `/<locale>/categories/<group>/` に置き、プリレンダーと
   sitemap、パンくずに含める。
2. **重複ツールを統合する。** 旧パスは `libs/domain/legacy-paths.ts` を正本とし、CloudFront Function と
   ルーターで転送する。CloudFront Function は import できないため表を複製し、テストで一致を保証する。
   - `network/ipv4-subnet-calculator` → `network/cidr-calculator`
   - `images/image-format-converter`、`images/image-compressor` → `images/image-converter`
   - `network/connection-info` → `device/device-info`
   - `calculators/scientific-calculator` → `calculators/calculator/?mode=scientific`
3. **形式別の変換ページは残す。** 検索の入口であり、画面は共通なので維持コストが小さい。
4. **ナビゲーション。** ホームは検索・お気に入り・最近・分類別の密な一覧にする。サイドバーは現在の分類だけを
   開く。検索ロジックは 1 つに統一し、アイコンは線画（lucide）にそろえて絵文字を廃止する。
5. **共有と受け渡し。** 設定だけをクエリ文字列で共有し、入力値は URL に含めない。出力を次のツールへ渡す
   ときは、メモリ上だけで受け渡す。
6. **新ツール。** JSON 構造 Diff、証明書（PEM）解析、JWT 生成を追加する。いずれもブラウザ内で完結させる。

## Consequences

- 既存ツールの URL は統合した 5 件を除いて変わらない。
- 統合した旧 URL の転送は CloudFront Function の更新を伴うため、コンテンツのみのデプロイでは有効にならない。
- ツールを追加するときは `category`（URL）と `group`（表示）の両方を決める必要がある。
- お気に入りはブラウザの localStorage に保存するため、端末間では同期しない。

## Alternatives considered

- **`category` 自体を 8 種に変える**: 大半の URL が変わり、転送が大量に必要になるため採用しない。
- **形式変換を 1 ページに集約する**: 「yaml json 変換」のような検索意図に合う入口を失うため採用しない。
- **入力値も URL で共有する**: トークンや個人情報が履歴・ログに残るため採用しない。
