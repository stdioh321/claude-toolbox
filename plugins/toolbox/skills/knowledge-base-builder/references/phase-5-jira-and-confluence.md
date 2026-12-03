# Phase 5: Cross-reference with Jira and Confluence

If the Atlassian connector is available and included in `--sources`:

1. Search Confluence for specification, business rule, architecture, and
   technical decision pages in the project's space.
2. For each rule found in the docs, look for it in the code and update its
   confidence (🟢, 🔵, or 🔴).
3. Search Jira for issues with rule-related terms ("rule", "validation", "must not",
   "block", "allow") and for recurring bugs in the same module, which point to
   poorly enforced rules.
4. Record relevant technical decisions in `decisions.md`, linking the source.
5. Recurring business terms go into `glossary.md`.

Don't copy whole pages. Summarize and link the source.
