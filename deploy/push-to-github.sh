#!/usr/bin/env bash
# Pushes the WHOLE project to GitHub. Can be run from anywhere (it moves to the project root itself).
set -e
cd "$(dirname "$0")/.."
[ -f package.json ] && [ -d client ] && [ -d server ] || { echo "Project root not found"; exit 1; }
rm -rf deploy/.git                      # remove a wrong nested repo if one exists
[ -d .git ] || git init -b main
git add -A
git commit -m "Handover Crew: React website + Node admin" || true
git branch -M main
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/Shivamvats6/handovercrew.git
git push -u origin main --force
echo "Pushed. Files in repo: $(git ls-files | wc -l)"
