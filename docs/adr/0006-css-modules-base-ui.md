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

1. スタイルは **CSS Modules**（`*.module.css`）で書く。コンポーネントと同じフォルダに置く。
2. **Base UI**（`@base-ui/react`）を振る舞いの層にする。`components/ui/` の各プリミティブは
   「Base UI + CSS Module」の薄いラッパーにし、公開 props は現状を保つ。
3. デザイントークンは既存の CSS 変数を使い続ける。足りない値は `globals.css` に追加する:
   スペーシング（`--space-1` … `--space-12`）、角丸、フォントサイズ、影、`--editor-*`。
4. クラスの結合は `clsx` だけを使う。`tailwind-merge`、`class-variance-authority`、`tw-animate-css`、
   `shadcn`、`tailwindcss`、`@tailwindcss/postcss` は最後に削除する。バリアントは `data-*` 属性
   （例: `data-variant="outline"`）に対する CSS セレクタで表現する。
5. レスポンシブは共通のブレークポイント（640 / 768 / 1024px）を `@media` に直接書く。値は
   `docs/` ではなく `globals.css` の先頭コメントに 1 か所だけ記す。
6. ダークモードは既存の `.dark` クラスを使い、`:global(.dark) .root { … }` と書く。
7. アニメーションは `@keyframes` を `globals.css` に置いて共有する（`tw-animate-css` の代替）。

### 移行手順（段階的に共存させる）

Tailwind と CSS Modules は同時に動くため、1 回の巨大な PR にはしない。

| 段階 | 内容                                                                                                                                     | 完了条件                               |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| 0    | 視覚回帰の基準を作る: 代表 12 ルート × ライト/ダーク × デスクトップ/モバイルのスクリーンショットを取得するスクリプトを `scripts/` に置く | 基準画像が再現できる                   |
| 1    | `globals.css` のトークン拡充と `@keyframes`、リセット CSS                                                                                | 既存の見た目が変わらない               |
| 2    | `components/ui/` の 13 プリミティブを Base UI + CSS Module に置換                                                                        | 全呼び出しが無変更で動く               |
| 3    | 共通コンポーネント（shell、panes、status-bar、app-header、sidebar、tool-card、search など）                                              |                                        |
| 4    | ワークスペースを feature 単位で移行（1 PR あたり 5〜8 ツール）                                                                           | 各 PR で基準画像との差分を確認         |
| 5    | Tailwind 関連の依存、`postcss.config.mjs`、`components.json`、`cn` の削除。`AGENTS.md` を更新                                            | `pnpm verify` と静的エクスポートが通る |

段階 4 の間は Tailwind と CSS Modules が混在する。同じ要素に両方を当てない（どちらかに統一）。

## Consequences

- JSX から utility class の羅列が消え、スタイルが CSS として読める。トークンの一元管理がしやすい。
- 約 1,900 か所の書き換えになる。視覚回帰の検出手段（段階 0）が無いと見落としが出る。
- shadcn の CLI で部品を追加できなくなる。新しい部品は Base UI から手で組む。
- ADR 0005 のフェーズ 1 は Tailwind で書かれているため、段階 3 で CSS Modules に書き直す。
  ADR 0005 のフェーズ 2・3 は、この移行と二重作業にならないよう、段階 4 に合わせて進める。
- CSS Modules はクラス名を局所化するので、`[data-workspace-shell] [data-slot='card']` のような
  外側からの一括上書きは使えなくなる。必要なら `:global` か、コンポーネント側の props で表現する。

## Alternatives considered

- **Tailwind のまま、`@apply` で CSS に寄せる**: utility の羅列は減るが、Tailwind への依存と
  ビルド設定は残るため採用しない。
- **vanilla-extract / Panda などの CSS-in-TS**: 型付きだが新しいビルド依存が増え、静的エクスポートでの
  検証コストがかかるため採用しない。
- **一括で書き換える**: 差分が大きすぎてレビューと視覚確認ができないため採用しない。
