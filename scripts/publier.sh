#!/usr/bin/env bash
# Commit + push sur main avec un numéro de version choisi au dernier moment,
# d'après la version déjà sur GitHub : deux sessions en parallèle ne prennent
# jamais le même numéro. Si quelqu'un a poussé entre-temps, on se remet à jour
# et on reprend le numéro suivant.
# Usage : scripts/publier.sh [mineure|correctif] "message du commit"
#   mineure (défaut) : 1.13.0 -> 1.14.0 ; correctif : 1.13.0 -> 1.13.1
# Le message reçoit « (vX.Y.Z) » à la fin de sa première ligne.
set -euo pipefail
cd "$(dirname "$0")/.."
niveau=mineure
case "${1:-}" in mineure|correctif) niveau=$1; shift ;; esac
message=${1:?message du commit}
FICHIERS=(plugins/pratiques-dev/.claude-plugin/plugin.json .claude-plugin/marketplace.json)

version_actuelle() { sed -n 's/.*"version": "\([0-9]*\.[0-9]*\.[0-9]*\)".*/\1/p' "${FICHIERS[0]}" | head -1; }
suivante() {
  IFS=. read -r a b c <<<"$1"
  if [ "$niveau" = correctif ]; then echo "$a.$b.$((c + 1))"; else echo "$a.$((b + 1)).0"; fi
}

# 1. Le travail, sans changement de version (un numéro changé à la main est remis comme avant ;
#    les autres changements de ces fichiers sont gardés).
for f in "${FICHIERS[@]}"; do
  v0=$(git show "HEAD:$f" | sed -n 's/.*"version": "\([0-9]*\.[0-9]*\.[0-9]*\)".*/\1/p' | head -1)
  sed -i "s/\"version\": \"[0-9]*\.[0-9]*\.[0-9]*\"/\"version\": \"$v0\"/" "$f"
done
git add -A
git diff --cached --quiet && { echo "Rien à publier."; exit 1; }
git commit -q -m "$message"

for essai in 1 2 3 4 5; do
  # 2. Se mettre sur la dernière version de main (le commit n'a pas touché aux versions : pas de conflit dessus).
  git fetch -q origin main
  git rebase -q origin/main
  # 3. Numéro suivant celui de GitHub, dans les deux fichiers.
  avant=$(version_actuelle); v=$(suivante "$avant")
  sed -i "s/\"version\": \"$avant\"/\"version\": \"$v\"/" "${FICHIERS[@]}"
  grep -q "\"version\": \"$v\"" "${FICHIERS[1]}" || { echo "Version absente de ${FICHIERS[1]}"; exit 1; }
  if command -v claude >/dev/null; then claude plugin validate . >/dev/null; fi
  git add "${FICHIERS[@]}"
  premiere=$(printf '%s\n' "$message" | head -1); reste=$(printf '%s\n' "$message" | tail -n +2)
  git commit -q --amend -m "$premiere (v$v)$( [ -n "$reste" ] && printf '\n%s' "$reste")"
  # 4. Pousser ; refusé = quelqu'un est passé avant : retirer le numéro et recommencer.
  if git push -q origin HEAD:main 2>/dev/null; then echo "Publié : v$v ($(git rev-parse --short HEAD))"; exit 0; fi
  echo "main a bougé (essai $essai) : nouvelle tentative"
  git checkout -q HEAD~1 -- "${FICHIERS[@]}"
  git commit -q --amend -m "$message"
done
echo "Échec après 5 essais"; exit 1
