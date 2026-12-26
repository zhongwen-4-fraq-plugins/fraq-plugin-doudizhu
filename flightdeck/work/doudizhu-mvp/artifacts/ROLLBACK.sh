#!/usr/bin/env bash
set -euo pipefail
modified_copy="${1:?modified copy path is required}"
baseline_copy="${2:?baseline copy path is required}"
cp -- "$baseline_copy" "$modified_copy"
printf 'ROLLBACK_OK restored=%s\n' "$modified_copy"
