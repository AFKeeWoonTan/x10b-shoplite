#!/usr/bin/env node
// Compare SARIF results from several scanners and print a Markdown table.
// Usage: node scripts/compare-sarif.mjs <dir-or-file> [more ...] > comparison.md
//
// Findings on the same file within LINE_WINDOW lines of each other are grouped
// into one row. That is a rough heuristic: check each row yourself.
// The table does not say which scanner is right.

import fs from 'node:fs';
import path from 'node:path';

const LINE_WINDOW = Number(process.env.LINE_WINDOW || 3);

function sarifFiles(args) {
  const out = [];
  for (const a of args) {
    if (!fs.existsSync(a)) continue;
    if (fs.statSync(a).isDirectory()) {
      for (const f of fs.readdirSync(a, { recursive: true })) {
        if (String(f).endsWith('.sarif')) out.push(path.join(a, String(f)));
      }
    } else out.push(a);
  }
  return out.sort();
}

// ESLint writes absolute file:// URIs; CodeQL and AI-Scan write repo-relative paths.
function normalisePath(uri) {
  let p = decodeURIComponent(uri.replace(/^file:\/\//, ''));
  if (path.isAbsolute(p)) p = path.relative(process.cwd(), p);
  return p.split(path.sep).join('/').replace(/^\.\//, '');
}

function toolLabel(run) {
  const name = run.tool?.driver?.name || 'unknown';
  const model = run.properties?.model;
  return model ? `${name} (${model})` : name;
}

const findings = [];
const tools = new Set();
const status = [];

for (const file of sarifFiles(process.argv.slice(2))) {
  const sarif = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const run of sarif.runs || []) {
    const tool = toolLabel(run);
    tools.add(tool);
    const inv = run.invocations?.[0];
    if (inv && inv.executionSuccessful === false) {
      const why = (inv.toolExecutionNotifications || []).map((n) => n.message?.text).join('; ');
      status.push(`- **${tool}: INCOMPLETE** ${why}`);
    }
    for (const r of run.results || []) {
      const loc = r.locations?.[0]?.physicalLocation;
      if (!loc) continue;
      findings.push({
        tool,
        rule: r.ruleId || 'unknown',
        file: normalisePath(loc.artifactLocation?.uri || '?'),
        line: loc.region?.startLine || 0,
      });
    }
  }
}

// Group findings into rows by file and nearby line.
findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
const rows = [];
for (const f of findings) {
  const row = rows.find((r) => r.file === f.file && Math.abs(r.line - f.line) <= LINE_WINDOW);
  if (row) {
    (row.byTool[f.tool] ||= new Set()).add(f.rule);
  } else {
    rows.push({ file: f.file, line: f.line, byTool: { [f.tool]: new Set([f.rule]) } });
  }
}

const toolList = [...tools].sort();
const isAi = (t) => t.startsWith('AI-Scan');
const counts = { all: 0, toolsOnly: 0, aiOnly: 0, mixed: 0 };

const lines = [];
lines.push('## Scanner comparison', '');
lines.push(`Scanners: ${toolList.join(', ') || 'none found'}`, '');
if (status.length) lines.push('### Scan status', ...status, '');
lines.push(`| # | Location | ${toolList.join(' | ')} | Seen by |`);
lines.push(`|---|---|${toolList.map(() => '---').join('|')}|---|`);
rows.forEach((r, i) => {
  const seen = toolList.filter((t) => r.byTool[t]);
  const ai = seen.filter(isAi).length;
  const nonAi = seen.length - ai;
  let label;
  if (seen.length === toolList.length) { label = 'all scanners'; counts.all++; }
  else if (ai === 0) { label = 'tools only'; counts.toolsOnly++; }
  else if (nonAi === 0) { label = 'AI only'; counts.aiOnly++; }
  else { label = 'some tools + AI'; counts.mixed++; }
  const cells = toolList.map((t) => (r.byTool[t] ? [...r.byTool[t]].join('<br>') : ''));
  lines.push(`| ${i + 1} | \`${r.file}:${r.line}\` | ${cells.join(' | ')} | ${label} |`);
});
lines.push('');
lines.push(`Rows: ${rows.length} (all scanners: ${counts.all}, tools only: ${counts.toolsOnly}, AI only: ${counts.aiOnly}, some tools + AI: ${counts.mixed})`);
lines.push('');
lines.push('_Grouping is by file and nearby line only. A row is a candidate, not a confirmed vulnerability._');
console.log(lines.join('\n'));
