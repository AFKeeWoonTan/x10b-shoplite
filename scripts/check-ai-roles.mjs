#!/usr/bin/env node
// Enforces the lab's two-model rule: the AI that FIXES the code and the AI that
// SCANS the code must come from different vendors.
// Reads ai-roles.json, and compares it with the scanner actually configured in
// the workflow (AI_VENDOR / AI_MODEL repository variables), when they are set.
import fs from 'node:fs';

const roles = JSON.parse(fs.readFileSync('ai-roles.json', 'utf8'));
const norm = (v) => String(v || '').trim().toLowerCase().split(/[\s(]/)[0];
const errors = [];

const fixer = norm(roles.fixer?.vendor);
const scanner = norm(roles.scanner?.vendor);
if (!fixer) errors.push('ai-roles.json: fixer.vendor is empty');
if (!scanner) errors.push('ai-roles.json: scanner.vendor is empty');
if (fixer && scanner && fixer === scanner) {
  errors.push(`fixer and scanner are both from "${fixer}". Use a scanner from a different vendor.`);
}

// When the workflow uses a hosted provider, its configured vendor must match ai-roles.json.
const configured = norm(process.env.AI_VENDOR);
if (process.env.AI_MODEL && configured && configured !== scanner) {
  errors.push(`repository variable AI_VENDOR="${process.env.AI_VENDOR}" does not match ai-roles.json scanner.vendor="${roles.scanner?.vendor}"`);
}
if (configured && fixer && configured === fixer) {
  errors.push(`the configured scanner vendor "${configured}" is the same as the fixer vendor`);
}

console.log(`Fixer:   ${roles.fixer?.harness} / ${roles.fixer?.model} (${roles.fixer?.vendor})`);
console.log(`Scanner: ${roles.scanner?.model} (${roles.scanner?.vendor})`);
if (errors.length) {
  for (const e of errors) console.log(`::error::${e}`);
  process.exit(1);
}
console.log('OK: fixer and scanner come from different vendors.');
