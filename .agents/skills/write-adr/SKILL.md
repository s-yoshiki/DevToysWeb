---
name: write-adr
description: Write or supersede an Architecture Decision Record (ADR) in a repository's docs/adr/. Use when asked to record a technical or structural decision, when a change reverses or narrows an earlier ADR, or when the repository guide requires an ADR before implementing.
---

# Write ADR

## Before writing

1. Read the repository guide (`AGENTS.md` / `CLAUDE.md`), `docs/adr/README.md`, and `docs/adr/template.md`. They override this skill.
2. Read the existing ADRs that touch the same topic.
3. Pick the next number. Check the working tree (including untracked files) and the default branch, so that two branches do not take the same number:

   ```sh
   ls docs/adr
   git fetch origin
   git ls-tree --name-only origin/HEAD docs/adr/
   ```

## Write

- File name: `docs/adr/NNNN-kebab-case.md`, four-digit sequential number.
- Follow the template's headings. Include Status and Date.
- Write in the language of the existing ADRs.
- One decision per ADR. Keep it short.
  - **Context**: the problem, constraints, and facts that force a decision. Check facts against the code; do not rely on older documents.
  - **Decision**: what is adopted, concrete enough to implement.
  - **Consequences**: benefits, trade-offs, and operational notes.
  - **Alternatives considered**: what was rejected and why. Do not invent alternatives that were never weighed.
- Use `Proposed` unless the user has already made the decision; then use `Accepted`.

## Changing an earlier decision

- Do not rewrite the old ADR's content. Add a new ADR and state what it supersedes (the whole ADR, or which part).
- Update the old ADR's status only if the repository's ADR README or history does so.

## Finish

1. Add a row to the index table in `docs/adr/README.md`, matching its column order.
2. Run the repository's formatting check if it covers Markdown.
3. Report the file created and what it supersedes. Do not commit unless asked.

## If the repository has no ADR directory

Ask before creating `docs/adr/` with a README and template.
