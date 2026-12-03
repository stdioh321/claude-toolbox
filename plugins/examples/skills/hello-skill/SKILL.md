---
name: hello-skill
description: Example skill that greets the user and explains how plugin skills work. Use when the user says "hello skill", asks for a plugin skill demo, or invokes /examples:hello-skill.
argument-hint: "[topic]"
---

# Hello Skill (example)

This is the reference example of a plugin **skill**.

Arguments received: `$ARGUMENTS`
Configured greeting name (from the plugin's user config): `${user_config.greeting_name}`

## Steps

1. Greet the user by the configured greeting name. If it is empty, use "there".
2. If an argument was given, write one short paragraph about that topic.
   Otherwise, explain in 3 bullet points what a skill is:
   - a folder `skills/<name>/SKILL.md` with YAML frontmatter;
   - Claude loads it automatically when the request matches `description`;
   - the user can also run it as `/<plugin>:<name>`.
3. End with: "This answer came from the `examples:hello-skill` skill."
