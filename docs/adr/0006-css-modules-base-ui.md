# ADR 0006: Tailwind を廃止し CSS Modules + Base UI に移行する

- Status: Accepted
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
   `tw-animate-css`、`shadcn`、`components.json`、`postcss.config.mjs`）は、codemod の完了後にまとめて削除する。

### 移行手順（一括置換）

Tailwind との共存期間は設けず、機械変換（codemod）で一度に置き換える。厳密な視覚回帰テストは行わない。
各ステップで `pnpm typecheck`、`pnpm test`、`pnpm build` を通し、代表ページ（ホーム、JSON 整形、UUID、
フォーム型のツール）を `ja` / `en`、ライト/ダーク、スマートフォン幅で目視する。

1. **codemod**: Tailwind 自身のコンパイラで、ソース中の全クラス文字列から実際の CSS を生成し、
   ファイルごとの `*.module.css` と `styles.xxx` に置き換える。`className` 属性、`cn()` / `cva()` / `clsx()` の引数、
   `*Class*` 名の変数やプロパティを対象にし、`group` / `peer` のマーカークラスは文字列のまま残して、
   セレクタ側は `:global()` で参照する。
2. **グローバル CSS**: テーマ変数、リセット、`@property`、`@keyframes` は、生成結果から 1 つの通常の
   CSS ファイルに書き出して `globals.css` から読み込む（Tailwind のランタイムには依存しない）。
3. **レイヤー**: `components/ui/` の CSS は `@layer components`、それ以外は `@layer utilities` に置く。
   呼び出し側の `className` による上書きが、モジュールの読み込み順に左右されないようにするため。
4. **手作業の仕上げ**: `@apply` を含む `globals.css`、cva を使う部品、className 以外の文字列
   （背景のチェック柄、状態バッジの色など）。
5. **削除**: Tailwind 関連の依存と設定、`cn` の `tailwind-merge`、`AGENTS.md` の記述を更新する。

ADR 0005 のフェーズ 2・3（IDE 風 UI の残り）は、この移行の後に行う。

## Consequences

- JSX から utility class の羅列が消え、スタイルが CSS として読める。トークンの一元管理がしやすい。
- 約 1,900 か所の書き換えになる。厳密な視覚回帰テストを行わないため、細かな見た目の差は目視で拾う。
- shadcn の CLI で部品を追加できなくなる。新しい部品は Base UI から手で組む。
- ADR 0005 のフェーズ 1 のコードも一括置換の対象になる。フェーズ 2・3 は、この移行の後に行う。
- CSS Modules はクラス名を局所化するので、`[data-workspace-shell] [data-slot='card']` のような
  外側からの一括上書きは使えなくなる。必要なら `:global` か、コンポーネント側の props で表現する。

## Alternatives considered

- **Tailwind のまま、`@apply` で CSS に寄せる**: utility の羅列は減るが、Tailwind への依存と
  ビルド設定は残るため採用しない。
- **vanilla-extract / Panda などの CSS-in-TS**: 型付きだが新しいビルド依存が増え、静的エクスポートでの
  検証コストがかかるため採用しない。
- **一括で書き換える**: 差分が大きすぎてレビューと目視確認ができないため採用しない。
- **視覚回帰のスクリーンショット基盤を先に作る**: 費用に見合わないため採用しない（目視で代替する）。
