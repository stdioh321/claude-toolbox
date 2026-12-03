#!/usr/bin/env node
// @ts-check
// Validates every plugin resource against the repo rules in CLAUDE.md:
// typed frontmatter, typed argument tables, single-responsibility file split,
// guides for every resource, type-checked code and schema-typed workflows.
// Usage: node scripts/validate-resources.mjs   (exit code 1 when any rule fails)
import { existsSync } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Repository root (this file lives in <root>/scripts). */
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
/** Folder that holds one sub-folder per plugin. */
const PLUGINS_DIRECTORY = join(REPO_ROOT, 'plugins');
/** Folder that holds the step-by-step guides. */
const DOCS_DIRECTORY = join(REPO_ROOT, 'docs');

/** Size and format limits from the "single-responsibility files" rule. */
const LIMITS = Object.freeze({
  /** Max lines of a resource Markdown file before it must be split (CLAUDE.md: ~150). */
  MAX_MARKDOWN_LINES: 150,
  /** Max non-comment lines of a shell file: shell is only allowed as a launcher. */
  MAX_SHELL_LAUNCHER_LINES: 3,
  /** Max length of a skill description (Claude Code truncates longer ones in listings). */
  MAX_DESCRIPTION_LENGTH: 1024,
});

/** Header every typed arguments table must use, in this order. */
const ARGUMENTS_TABLE_HEADER = '| Argument | Type | Required | Default | Description |';
/** Markers every type-checked JS module must start with. */
const TS_CHECK_DIRECTIVE = '// @ts-check';
/** Lower-case words separated by single hyphens. */
const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Models accepted in agent frontmatter. */
const AGENT_MODELS = Object.freeze(['haiku', 'sonnet', 'opus', 'inherit']);
/** Globals injected by the workflow runtime; used to compile workflow bodies for a syntax check. */
const WORKFLOW_GLOBALS = Object.freeze(['agent', 'parallel', 'pipeline', 'phase', 'log', 'args', 'budget', 'workflow']);

/**
 * @typedef {'string' | 'boolean'} FieldType
 * @typedef {{ type: FieldType, required: boolean, allowed?: readonly string[], kebabCase?: boolean }} FieldSpec
 * @typedef {Readonly<Record<string, FieldSpec>>} FrontmatterSpec
 * @typedef {Record<string, string | boolean>} Frontmatter
 * @typedef {{ file: string, message: string }} Violation
 * @typedef {'skills' | 'commands' | 'agents' | 'output-styles'} MarkdownResourceKind
 */

/** Typed frontmatter contract per Markdown resource kind. Unknown keys are rejected. */
/** @type {Readonly<Record<MarkdownResourceKind, FrontmatterSpec>>} */
const FRONTMATTER_SPECS = Object.freeze({
  skills: {
    name: { type: 'string', required: true, kebabCase: true },
    description: { type: 'string', required: true },
    'argument-hint': { type: 'string', required: false },
    'allowed-tools': { type: 'string', required: false },
    model: { type: 'string', required: false },
  },
  commands: {
    description: { type: 'string', required: true },
    'argument-hint': { type: 'string', required: false },
    'allowed-tools': { type: 'string', required: false },
    model: { type: 'string', required: false },
  },
  agents: {
    name: { type: 'string', required: true, kebabCase: true },
    description: { type: 'string', required: true },
    tools: { type: 'string', required: false },
    model: { type: 'string', required: false, allowed: AGENT_MODELS },
  },
  'output-styles': {
    name: { type: 'string', required: true, kebabCase: true },
    description: { type: 'string', required: true },
    'keep-coding-instructions': { type: 'boolean', required: true },
  },
});

/** Pure helpers: parsing and per-file rules. Each returns violations, never throws. */
const rules = {
  /**
   * Parses flat YAML frontmatter (`key: value`, optional quotes, true/false booleans).
   * @param {string} content
   * @returns {Frontmatter | null} null when the file has no frontmatter block.
   */
  parseFrontmatter(content) {
    const match = /^---\n([\s\S]*?)\n---\n/.exec(content);
    if (!match?.[1]) return null;
    /** @type {Frontmatter} */
    const frontmatter = {};
    for (const line of match[1].split('\n')) {
      const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
      if (!pair?.[1]) continue;
      const rawValue = (pair[2] ?? '').trim();
      const unquoted = rawValue.replace(/^(["'])(.*)\1$/, '$2');
      frontmatter[pair[1]] = rawValue === 'true' ? true : rawValue === 'false' ? false : unquoted;
    }
    return frontmatter;
  },

  /**
   * @param {string} file
   * @param {Frontmatter} frontmatter
   * @param {FrontmatterSpec} spec
   * @param {string} expectedName name derived from the file or folder
   * @returns {Violation[]}
   */
  checkFrontmatter(file, frontmatter, spec, expectedName) {
    /** @type {Violation[]} */
    const violations = [];
    for (const key of Object.keys(frontmatter)) {
      if (!spec[key]) violations.push({ file, message: `unknown frontmatter key "${key}" (allowed: ${Object.keys(spec).join(', ')})` });
    }
    for (const [key, field] of Object.entries(spec)) {
      const value = frontmatter[key];
      if (value === undefined || value === '') {
        if (field.required) violations.push({ file, message: `missing required frontmatter key "${key}" (${field.type})` });
        continue;
      }
      if (typeof value !== field.type) violations.push({ file, message: `"${key}" must be ${field.type}, got ${typeof value}` });
      if (field.allowed && typeof value === 'string' && !field.allowed.includes(value)) {
        violations.push({ file, message: `"${key}" must be one of ${field.allowed.join(', ')}` });
      }
      if (field.kebabCase && typeof value === 'string' && !KEBAB_CASE.test(value)) {
        violations.push({ file, message: `"${key}" must be kebab-case` });
      }
    }
    if (typeof frontmatter['name'] === 'string' && spec['name'] && frontmatter['name'] !== expectedName) {
      violations.push({ file, message: `"name" (${frontmatter['name']}) must match "${expectedName}"` });
    }
    const description = frontmatter['description'];
    if (typeof description === 'string' && description.length > LIMITS.MAX_DESCRIPTION_LENGTH) {
      violations.push({ file, message: `"description" is longer than ${LIMITS.MAX_DESCRIPTION_LENGTH} characters` });
    }
    return violations;
  },

  /**
   * A resource that takes arguments must declare them in a typed table.
   * @param {string} file
   * @param {string} content
   * @param {Frontmatter} frontmatter
   * @returns {Violation[]}
   */
  checkArgumentsTable(file, content, frontmatter) {
    if (!frontmatter['argument-hint']) return [];
    return content.includes(ARGUMENTS_TABLE_HEADER)
      ? []
      : [{ file, message: `has "argument-hint" but no typed arguments table with header: ${ARGUMENTS_TABLE_HEADER}` }];
  },

  /**
   * @param {string} file
   * @param {string} content
   * @returns {Violation[]}
   */
  checkMarkdownSize(file, content) {
    const lineCount = content.split('\n').length;
    return lineCount > LIMITS.MAX_MARKDOWN_LINES
      ? [{ file, message: `${lineCount} lines (max ${LIMITS.MAX_MARKDOWN_LINES}): split it into single-responsibility files` }]
      : [];
  },

  /**
   * Relative Markdown links (ignoring inline code and external URLs).
   * @param {string} content
   * @returns {string[]}
   */
  relativeLinks(content) {
    const withoutCode = content.replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`\n]*`/g, '');
    return [...withoutCode.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)]
      .map((match) => match[1] ?? '')
      .filter((target) => target !== '' && !/^[a-z]+:/i.test(target) && !target.startsWith('<'));
  },

  /**
   * @param {string} file
   * @param {string} content
   * @returns {Violation[]}
   */
  checkTypeCheckedModule(file, content) {
    const firstCodeLine = content.split('\n').find((line) => line.trim() !== '' && !line.startsWith('#!'));
    return firstCodeLine?.trim() === TS_CHECK_DIRECTIVE
      ? []
      : [{ file, message: `JS module must start with "${TS_CHECK_DIRECTIVE}" (after the shebang) and be covered by tsconfig` }];
  },

  /**
   * Shell is only allowed as a thin launcher for a type-checked module.
   * @param {string} file
   * @param {string} content
   * @returns {Violation[]}
   */
  checkShellLauncher(file, content) {
    const codeLines = content.split('\n').filter((line) => line.trim() !== '' && !line.trim().startsWith('#'));
    return codeLines.length > LIMITS.MAX_SHELL_LAUNCHER_LINES
      ? [{ file, message: `shell file has ${codeLines.length} code lines (max ${LIMITS.MAX_SHELL_LAUNCHER_LINES}): move logic to a type-checked .mjs` }]
      : [];
  },

  /**
   * Workflows must compile as the runtime runs them and type every agent() result with a schema.
   * @param {string} file
   * @param {string} content
   * @returns {Violation[]}
   */
  checkWorkflow(file, content) {
    /** @type {Violation[]} */
    const violations = [];
    const body = content.replace(/^export const meta\s*=/m, 'const meta =');
    try {
      const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
      new AsyncFunction(...WORKFLOW_GLOBALS, body);
    } catch (error) {
      violations.push({ file, message: `syntax error: ${error instanceof Error ? error.message : String(error)}` });
    }
    const code = body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const agentCalls = (code.match(/\bagent\(/g) ?? []).length;
    const schemaOptions = (code.match(/\bschema:/g) ?? []).length;
    if (schemaOptions < agentCalls) {
      violations.push({ file, message: `${agentCalls} agent() call(s) but only ${schemaOptions} "schema:" option(s): every agent() must return schema-typed output` });
    }
    return violations;
  },
};

/** Side effects: file system reads. */
const files = {
  /**
   * @param {string} directory
   * @returns {Promise<string[]>} absolute paths of direct entries, sorted
   */
  async list(directory) {
    if (!existsSync(directory)) return [];
    return (await readdir(directory)).sort().map((entry) => join(directory, entry));
  },

  /**
   * @param {string} path
   * @returns {Promise<boolean>}
   */
  async isDirectory(path) {
    return (await stat(path)).isDirectory();
  },

  /**
   * @param {string} path
   * @returns {Promise<string>}
   */
  read(path) {
    return readFile(path, 'utf8');
  },

  /**
   * @param {string} directory
   * @returns {Promise<string[]>} every file below the directory, recursively
   */
  async walk(directory) {
    /** @type {string[]} */
    const found = [];
    for (const entry of await files.list(directory)) {
      if (basename(entry) === 'node_modules') continue;
      if (await files.isDirectory(entry)) found.push(...(await files.walk(entry)));
      else found.push(entry);
    }
    return found;
  },
};

/** Per-resource checks that combine file reads with pure rules. */
const checks = {
  /**
   * @param {string} file
   * @param {MarkdownResourceKind} kind
   * @param {string} expectedName
   * @returns {Promise<Violation[]>}
   */
  async markdownResource(file, kind, expectedName) {
    const content = await files.read(file);
    const frontmatter = rules.parseFrontmatter(content);
    if (!frontmatter) return [{ file, message: 'missing YAML frontmatter' }];
    return [
      ...rules.checkFrontmatter(file, frontmatter, FRONTMATTER_SPECS[kind], expectedName),
      ...rules.checkArgumentsTable(file, content, frontmatter),
      ...rules.checkMarkdownSize(file, content),
      ...(await checks.links(file, content)),
    ];
  },

  /**
   * @param {string} file
   * @param {string} content
   * @returns {Promise<Violation[]>}
   */
  async links(file, content) {
    return rules
      .relativeLinks(content)
      .filter((target) => !existsSync(resolve(dirname(file), target)))
      .map((target) => ({ file, message: `broken link: ${target}` }));
  },

  /**
   * SKILL.md orchestrates; every references/*.md has one responsibility, a title and is linked from SKILL.md.
   * @param {string} skillDirectory
   * @returns {Promise<Violation[]>}
   */
  async skill(skillDirectory) {
    const skillFile = join(skillDirectory, 'SKILL.md');
    if (!existsSync(skillFile)) return [{ file: skillDirectory, message: 'missing SKILL.md' }];
    const skillContent = await files.read(skillFile);
    /** @type {Violation[]} */
    const violations = await checks.markdownResource(skillFile, 'skills', basename(skillDirectory));
    const linked = new Set(rules.relativeLinks(skillContent).map((target) => resolve(skillDirectory, target)));
    for (const referenceFile of await files.list(join(skillDirectory, 'references'))) {
      if (extname(referenceFile) !== '.md') continue;
      const content = await files.read(referenceFile);
      if (!linked.has(referenceFile)) violations.push({ file: referenceFile, message: 'not linked from SKILL.md (orphan reference file)' });
      if (!content.startsWith('# ')) violations.push({ file: referenceFile, message: 'must start with a "# " title naming its responsibility' });
      if (rules.parseFrontmatter(content)) violations.push({ file: referenceFile, message: 'reference files must not have frontmatter' });
      violations.push(...rules.checkMarkdownSize(referenceFile, content), ...(await checks.links(referenceFile, content)));
    }
    return violations;
  },

  /**
   * @param {string} guideType folder under docs/
   * @param {string} name resource name
   * @param {string} readme README.md content
   * @returns {Violation[]}
   */
  guide(guideType, name, readme) {
    const guidePath = join(DOCS_DIRECTORY, guideType, `${name}.md`);
    const guideLink = relative(REPO_ROOT, guidePath);
    if (!existsSync(guidePath)) return [{ file: guideLink, message: `missing guide for ${guideType}/${name}` }];
    return readme.includes(`(${guideLink})`) ? [] : [{ file: 'README.md', message: `catalog does not link ${guideLink}` }];
  },

  /**
   * @param {string} pluginDirectory
   * @param {string} readme
   * @returns {Promise<Violation[]>}
   */
  async plugin(pluginDirectory, readme) {
    /** @type {Violation[]} */
    const violations = [...checks.guide('plugins', basename(pluginDirectory), readme)];
    for (const skillDirectory of await files.list(join(pluginDirectory, 'skills'))) {
      violations.push(...(await checks.skill(skillDirectory)), ...checks.guide('skills', basename(skillDirectory), readme));
    }
    /** @type {ReadonlyArray<Exclude<MarkdownResourceKind, 'skills'>>} */
    const singleFileKinds = ['commands', 'agents', 'output-styles'];
    for (const kind of singleFileKinds) {
      for (const file of await files.list(join(pluginDirectory, kind))) {
        if (extname(file) !== '.md') continue;
        const name = basename(file, '.md');
        violations.push(...(await checks.markdownResource(file, kind, name)), ...checks.guide(kind, name, readme));
      }
    }
    violations.push(...(await checks.code(pluginDirectory)));
    return violations;
  },

  /**
   * Every JS module is type-checked, shell is launcher-only, workflows are schema-typed.
   * @param {string} pluginDirectory
   * @returns {Promise<Violation[]>}
   */
  async code(pluginDirectory) {
    /** @type {Violation[]} */
    const violations = [];
    for (const file of await files.walk(pluginDirectory)) {
      const content = await files.read(file);
      const isWorkflow = basename(dirname(file)) === 'workflows' && extname(file) === '.js';
      if (isWorkflow) violations.push(...rules.checkWorkflow(file, content));
      else if (['.mjs', '.js', '.cjs'].includes(extname(file))) violations.push(...rules.checkTypeCheckedModule(file, content));
      else if (extname(file) === '.sh' || content.startsWith('#!/usr/bin/env sh') || content.startsWith('#!/usr/bin/env bash')) {
        violations.push(...rules.checkShellLauncher(file, content));
      }
    }
    return violations;
  },
};

/** @returns {Promise<number>} number of violations found */
async function main() {
  const readme = await files.read(join(REPO_ROOT, 'README.md'));
  /** @type {Violation[]} */
  const violations = [];
  const pluginDirectories = await files.list(PLUGINS_DIRECTORY);
  for (const pluginDirectory of pluginDirectories) violations.push(...(await checks.plugin(pluginDirectory, readme)));
  for (const violation of violations) {
    process.stderr.write(`✘ ${relative(REPO_ROOT, resolve(REPO_ROOT, violation.file))}: ${violation.message}\n`);
  }
  process.stdout.write(
    violations.length === 0
      ? `✔ ${pluginDirectories.length} plugin(s): all resources follow the typing and structure rules\n`
      : `✘ ${violations.length} violation(s)\n`,
  );
  return violations.length;
}

main()
  .then((violationCount) => {
    process.exitCode = violationCount === 0 ? 0 : 1;
  })
  .catch((/** @type {unknown} */ error) => {
    process.stderr.write(`validate-resources: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
