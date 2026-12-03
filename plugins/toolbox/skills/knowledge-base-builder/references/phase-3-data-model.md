# Phase 3: Data model

1. Read the migrations in order (or the consolidated schema, if one exists)
   to get the current structure.
2. If the database MCP is available, confirm the real structure
   (tables, columns, constraints, indexes, triggers) and record any
   differences between migrations and the database in `_review.md`.
3. For each relevant table, record in `data-model.md`:
   - its business purpose (inferred from the name, code usage, and docs);
   - its main relationships;
   - the meaning of each status/enum/flag (look for constants and enums in the code);
   - which repos read from it and which write to it;
   - legacy, deprecated, or tricky fields.
4. **Don't copy migrations.** Record the meaning, not the DDL.
