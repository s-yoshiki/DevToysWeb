# ADR 0006: Tailwind を廃止し CSS Modules + Base UI に移行する

- Status: Proposed
- Date: 2026-12-15
- Supersedes: AGENTS.md の「shadcn/Base UI と Tailwind トークンを使う」方針

## Context

`apps/web` は Tailwind CSS v4、shadcn、`tailwind-merge`、`class-variance-authority`、`tw-animate-css` で
スタイルを書いている。規模は次のとおり（2026-12-15 時点）。

- `className` を使う tsx: 111 / 122 ファイル、`className` は 1,869 か所、`cn()` は 87 か所。
- `components/ui/` の 13 プリミティブ（badge, button, card, dialog, dropdown-menu, input, label,
  select, separator, sheet, switch, textarea, tooltip）。うち 10 ファイルが `@base-ui/react` を使う。
- デザイントークンは既に `globals.css` の CSS 変数（`--bg`, `--accent` など）に集約されている。

utility class の羅列は 1 要素あたりの記述が長く、IDE 風 UI（ADR 0005）のようにレイアウトと状態を
まとめて調整する作業で読みづらい。スタイルをコンポーネントごとの CSS に分け、振る舞いは Base UI の
headless コンポーネントに寄せたい。

制約: `output: 'export'`、ja/en、ライト/ダーク（`.dark` クラス）、既存の見た目を壊さないこと。

## Decision

実装の作法は、同じ作者の [s-yoshiki/yagip](https://github.com/s-yoshiki/yagip)
（`packages/ui` の Base UI + CSS Modules）に合わせる。

1. スタイルは **CSS Modules** で書く。コンポーネントと同じフォルダに `<kebab-case>.module.css` を置く
   （既存の tsx ファイル名は変えない）。
2. **Base UI**（`@base-ui/react`）を振る舞いの層にする。`components/ui/` の各プリミティブは
   「Base UI + CSS Module」の薄いラッパーにし、公開 props は現状を保つ（yagip の `Button`、`Modal` と同じ形）。
3. バリアントは props から `styles[variant]` のクラスを選んで表す。`className` は props で受け取り、
   `[styles.root, styles[variant], className].filter(Boolean).join(' ')` で結合する。
   `class-variance-authority` と `tailwind-merge` は使わない。
4. テーマは **`light-dark()`** で切り替える。`:root` に `color-scheme: light dark` を置き、
   `next-themes` が付ける `.dark` クラスには `color-scheme: dark`、ライト指定には `color-scheme: light` を当てる。
   コンポーネントの CSS に `.dark` セレクタを書かない。
5. トークンは `globals.css` の CSS 変数にそろえる。色は意味付けした名前（`--surface`, `--text-secondary`,
   `--accent-strong`, `--border` など）、余白は `--space-1,2,3,4,6,8,12`、角丸は `--radius-sm,md,lg,pill`、
   文字は `--font-size-xs…2xl`、動きは `--duration-fast` / `--easing-standard`。存在しないトークンは使わない。
   既存の `--bg`, `--accent` などは、移行が終わるまで別名として残す。
6. レスポンシブは `@media (max-width: 1023px)`（ペインの縦積み）と `@media (max-width: 600px)`（スマートフォン）
   の 2 つに絞る。`prefers-reduced-motion` を尊重する。
7. `@keyframes` は `globals.css` に置いて共有する（`tw-animate-css` の代替）。
8. Tailwind 関連（`tailwindcss`、`@tailwindcss/postcss`、`tailwind-merge`、`class-variance-authority`、
   `tw-animate-css`、`shadcn`、`components.json`、`postcss.config.mjs`）は、最後の段階でまとめて削除する。

### 移行手順（低コストで段階的に）

厳密な視覚回帰テストは行わない。各段階で `pnpm verify` と `pnpm build` を通し、代表ページ
（ホーム、JSON 整形、UUID、フォーム型のツール）を `ja` / `en`、ライト/ダーク、スマートフォン幅で目視する。
Tailwind と CSS Modules は共存できるので、1 つのコンポーネントはどちらか一方だけで書く。

| 段階 | 内容                                                                                                           |
| ---- | -------------------------------------------------------------------------------------------------------------- |
| 1    | `globals.css` にトークン（`light-dark()` 版）、`@keyframes`、`color-scheme` を追加する。既存の見た目は変えない |
| 2    | `components/ui/` の 13 プリミティブを Base UI + CSS Module に置換する（呼び出し側は無変更）                    |
| 3    | 共通コンポーネント（shell、panes、status-bar、header、sidebar、tool-card、search など）                        |
| 4    | ワークスペースを feature 単位で移行する。ADR 0005 のフェーズ 2・3 は、ここで一緒に進める                       |
| 5    | Tailwind 関連の依存と設定を削除し、`AGENTS.md` を更新する                                                      |

## Consequences

- JSX から utility class の羅列が消え、スタイルが CSS として読める。トークンの一元管理がしやすい。
- 約 1,900 か所の書き換えになる。厳密な視覚回帰テストを行わないため、細かな見た目の差は目視で拾う。
- shadcn の CLI で部品を追加できなくなる。新しい部品は Base UI から手で組む。
- ADR 0005 のフェーズ 1 は Tailwind で書かれているため、段階 3 で CSS Modules に書き直す。
  ADR 0005 のフェーズ 2・3 は、二重作業にならないよう段階 4 に合わせて進める。
- CSS Modules はクラス名を局所化するので、`[data-workspace-shell] [data-slot='card']` のような
  外側からの一括上書きは使えなくなる。必要なら `:global` か、コンポーネント側の props で表現する。

## Alternatives considered

- **Tailwind のまま、`@apply` で CSS に寄せる**: utility の羅列は減るが、Tailwind への依存と
  ビルド設定は残るため採用しない。
- **vanilla-extract / Panda などの CSS-in-TS**: 型付きだが新しいビルド依存が増え、静的エクスポートでの
  検証コストがかかるため採用しない。
- **一括で書き換える**: 差分が大きすぎてレビューと目視確認ができないため採用しない。
- **視覚回帰のスクリーンショット基盤を先に作る**: 費用に見合わないため採用しない（目視で代替する）。
