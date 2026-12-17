#!/usr/bin/env bash
# Copie les skills de ce repo dans .claude/skills/ d'un projet (seul endroit que
# les sessions cloud chargent). Remplace les skills de ce repo, laisse les autres.
# Usage : scripts/copier-dans-projet.sh /chemin/du/projet
set -euo pipefail
src="$(cd "$(dirname "$0")/.." && pwd)"
dest="${1:?chemin du projet}/.claude/skills"
version=$(sed -n 's/.*"version": "\(.*\)".*/\1/p' "$src/plugins/pratiques-dev/.claude-plugin/plugin.json")
commit=$(git -C "$src" rev-parse --short HEAD)
mkdir -p "$dest"
# Retire les skills copiés la fois précédente qui n'existent plus ici (renommés ou supprimés).
if [ -f "$dest/SOURCE.md" ]; then
  sed -n 's/^- `\(.*\)`$/\1/p' "$dest/SOURCE.md" | while read -r n; do
    if [ -n "$n" ] && [ ! -d "$src/plugins/pratiques-dev/skills/$n" ]; then rm -rf "${dest:?}/$n"; fi
  done
fi
# Anciens noms copiés avant que SOURCE.md liste les skills.
[ -d "$src/plugins/pratiques-dev/skills/caveman" ] || rm -rf "$dest/caveman"
for d in "$src"/plugins/pratiques-dev/skills/*/; do
  n=$(basename "$d")
  rm -rf "${dest:?}/$n"
  cp -R "$d" "$dest/$n"
done
cat > "$dest/SOURCE.md" <<FIN
# Skills copiés — ne pas modifier ici

Copie des skills de https://github.com/littleyellowboy/claude-skills (pratiques-dev v$version, commit $commit).
Pour les changer : modifier claude-skills, puis recopier avec scripts/copier-dans-projet.sh.
Préfixe ext- = skill externe (autre auteur) ; sans préfixe = skills de l'utilisateur.

Skills copiés :
$(for d in "$src"/plugins/pratiques-dev/skills/*/; do echo "- \`$(basename "$d")\`"; done)
FIN
echo "$dest : $(ls -d "$dest"/*/ | wc -l) skills (v$version)"
# Scripts de CI communs (dossier ci/) : seulement pour les projets qui ont un ci.config.json.
projet="${1:?}"
if [ -f "$projet/ci.config.json" ]; then
  commun="$projet/scripts/commun"
  rm -rf "$commun" && mkdir -p "$commun"
  cp "$src"/ci/*.mjs "$commun/"
  cat > "$commun/LISEZMOI.md" <<FIN
# Scripts de CI communs — ne pas modifier ici

Copie de \`ci/\` de https://github.com/littleyellowboy/claude-skills (v$version, commit $commit),
recopiée avec les skills au début de chaque intervention. Réglages propres au projet : \`ci.config.json\`.
FIN
  echo "$commun : $(ls "$commun"/*.mjs | wc -l) scripts communs"
fi
