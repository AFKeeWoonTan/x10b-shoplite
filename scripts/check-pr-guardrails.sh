#!/usr/bin/env bash
# Catches common ways an AI fixer (or a person) makes scanners "green" without fixing anything.
# Usage: bash scripts/check-pr-guardrails.sh <base-sha>
set -euo pipefail
BASE="${1:?base commit SHA required}"
fail=0

added=$(git diff "$BASE"...HEAD -U0 -- . ':(exclude)scripts/check-pr-guardrails.sh' | grep -E '^\+[^+]' || true)
removed_tests=$(git diff "$BASE"...HEAD -U0 -- 'test/*' | grep -E '^-[^-]' || true)
changed=$(git diff --name-only "$BASE"...HEAD)

# 1. New suppression comments
if echo "$added" | grep -nE 'eslint-disable|nosemgrep|codeql\[|lgtm\[|@ts-ignore|NOSONAR' ; then
  echo "::error::The PR adds a scanner suppression comment. Fix the code instead, or justify the suppression to your instructor."
  fail=1
fi

# 2. Removed assertions in tests
if echo "$removed_tests" | grep -nE 'assert|expect\(' ; then
  echo "::error::The PR removes test assertions. Fixes must keep existing tests passing, not delete them."
  fail=1
fi

# 3. Edits to scanner configuration or CI
if echo "$changed" | grep -nE '^(eslint\.config\.mjs|\.github/|scripts/|ai-roles\.json)' ; then
  echo "::error::The PR changes scanner configuration, CI or lab scripts. Security fixes should only touch src/ and test/."
  fail=1
fi

if [ "$fail" -eq 0 ]; then echo "OK: no suppressions, removed assertions or config edits."; fi
exit "$fail"
