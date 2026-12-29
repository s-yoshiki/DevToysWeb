# ADR 0011: エージェント向けの共通手順を AGENTS.md に集約する

- Status: Accepted
- Date: 2026-12-29
- Supersedes: ADR 0001 のうち、エージェント手順の配置に関する決定

## Context

`.agents/skills/ex-foundry-maintainer/` は、常に守る規約を skill として持っていた。内容の多くが `AGENTS.md` と重複し、リポジトリごとのコピーは実態からずれていた。また `.claude/skills` から参照されておらず、Claude Code では読み込まれていなかった。

## Decision

- `ex-foundry-maintainer` skill を廃止する。
- 常に守る規約は `AGENTS.md` に置く。
- skill は、特定の作業をするときだけ読む手順に限る。

## Consequences

規約の置き場所が `AGENTS.md` に一本化され、エージェントの種類を問わず読み込まれる。リポジトリ間で共通する規約を変える場合は、各リポジトリの `AGENTS.md` を更新する。

## Alternatives considered

- skill を `.claude/skills` からも参照する案: 重複と記述のずれが残るため採用しない。
