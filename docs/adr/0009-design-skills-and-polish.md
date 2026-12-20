# ADR 0009: デザインスキルを導入し UI の仕上げ基準を共通化する

- Status: Accepted
- Date: 2026-12-16
- Supersedes: (none)

## Context

ADR 0005 で IDE 風ワークスペース、ADR 0006 で CSS Modules + Base UI の方針を決めたが、
「どこまで整えれば仕上がりとみなすか」はエージェントごとにばらつく。外部のデザインスキル
[interface-design](https://github.com/Dammyjay93/interface-design)（MIT）と
[taste-skill-classics](https://github.com/Leonxlnx/taste-skill-classics)（MIT）を検討した。

- interface-design はダッシュボード/ツール向けで、本プロダクトの性格（高密度・フラット・単一アクセント）に合う。
  ただし Tailwind / shadcn 前提の記述と、ドメイン探索・画像参照など手順の重い部分がある。
- taste-skill-classics は LP 寄り（GSAP、スクロール連動、AIDA 構成、bento）で、ツール画面には不向き。
  全スキルが `disable-model-invocation` の手動呼び出し専用。

## Decision

1. 外部スキルをそのまま取り込まず、本リポジトリ専用の `devtoys-interface-design` を 1 本作る。
   正本は `.agents/skills/`（既存の `ex-foundry-maintainer` と同じ配置）、Claude Code 用に
   `.claude/skills/` からシンボリックリンクする。
2. interface-design から採用: 焦点要素、重みと色による階層、トークン束縛、状態の網羅、モーション規律、
   squint / token / swap の確認。taste-skill-classics からは「抑制されたパレット」「タイポグラフィで
   階層を作る」の原則のみ。LP 用のモーション・レイアウト規則は採用しない。
3. 本プロダクトの制約（CSS Modules、Tailwind 不使用、borders-only の深度、ja/en 両対応、プリレンダー整合）
   を SKILL の上位に置く。意図と値の根拠は `.interface-design/system.md` に記録する。
4. 共通レイヤーに反映する小さな変更:
   - `--ease-out` トークンの追加、ボタンの押下を `scale(0.97)` に、Switch の `transition: all` を個別指定に。
   - 見出しに `text-wrap: balance`、本文に `text-wrap: pretty`、ステータスバー等に `tabular-nums`。

## Consequences

- UI 変更の確認基準が 1 か所にそろい、エージェントが Tailwind 前提の助言に引きずられない。
- 外部スキルの更新は自動では取り込まれない。MIT の帰属は SKILL 冒頭に記載した。
- `text-wrap` の追加で既存の改行位置が一部変わりうる。ja/en の代表ルートで確認する。

## Alternatives considered

- **外部スキルをそのまま配置する**: Tailwind / shadcn 前提や LP 向け規則が混入するため採用しない。
- **taste-skill-classics の minimalist-ui を併用する**: 編集調の装飾（ウォームモノクロ、bento）が
  IDE 風の方針と合わないため採用しない。
- **Playwright 等で見た目の回帰テストを追加する**: 今回は基準の共有が目的で、別 ADR で検討する。
