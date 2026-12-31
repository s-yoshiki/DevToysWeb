# Architecture Decision Records

このディレクトリに、リポジトリの技術的な判断と決定事項を集約します。過去の判断も同じ形式で保持し、現在の状態を一覧から確認できるようにします。

- ファイル名は NNNN-kebab-case.md とし、番号は連番にする。
- 各ADRは Status と Date を持ち、状態は Proposed、Accepted、Superseded、Deprecated のいずれかにする。
- 既存の判断を変更するときは元のADRを書き換えず、新しいADRを追加して Supersedes を記録する。
- 新しい判断は実装と同じPRで追加し、コード・workflow・ドキュメントの変更理由を残す。
- PRとActionsの検証入口はルートの pnpm verify とする。

| ID                                           | Decision                                              | Status   |
| -------------------------------------------- | ----------------------------------------------------- | -------- |
| [0001](0001-repository-conventions.md)       | ex-foundry リポジトリ規約                             | Accepted |
| [0003](0003-oxlint-oxfmt-toolchain.md)       | Oxlint と Oxfmt を lint / formatter に使う            | Accepted |
| [0004](0004-verify-without-build.md)         | verify から独立した build 検証を除外する              | Accepted |
| [0005](0005-ide-style-workspace.md)          | ツール画面を IDE 風のワークスペースにする             | Accepted |
| [0006](0006-css-modules-base-ui.md)          | Tailwind を廃止し CSS Modules + Base UI に移行する    | Accepted |
| [0007](0007-tanstack-spa.md)                 | Next.js から TanStack Router の SPA（Vite）へ移行する | Accepted |
| [0008](0008-tool-ux-and-seo-improvements.md) | ツール UI の簡素化と SEO 改善の方針                   | Proposed |
| [0009](0009-design-skills-and-polish.md)     | デザインスキルを導入し UI の仕上げ基準を共通化する    | Accepted |
| [0010](0010-search-brand-signals.md)         | 検索結果でのサイト名表記をそろえる                    | Accepted |
| [0011](0011-agent-rules-in-agents-md.md)     | エージェント向けの共通手順を AGENTS.md に集約する     | Accepted |
| [0012](0012-site-restructure.md)             | 目的別の分類に再編し、重複ツールを統合する            | Accepted |

テンプレート: [template.md](template.md)
