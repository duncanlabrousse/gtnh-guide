#!/usr/bin/env bash
# Récupère les sources officielles GTNH aux versions exactes d'une release du pack.
# Usage : ./setup-sources.sh [version]   (défaut : 2.9.3)
set -euo pipefail
VERSION="${1:-2.9.3}"
ORG=https://github.com/GTNewHorizons
RAW=https://raw.githubusercontent.com/GTNewHorizons/DreamAssemblerXXL/master/releases/manifests
MODS=(Applied-Energistics-2-Unofficial AE2FluidCraft-Rework GT5-Unofficial EnderIO ForestryMC gendustry PersonalSpace NotEnoughEnergistics ThaumicEnergistics CropsNH NewHorizonsCoreMod
  MagicBees Binnie BeeBetterAtBees-GTNH BloodMagic BloodArsenal Botania Botanic-horizons
  ThaumicTinkerer ThaumicBases Gadomancy WarpTheory WitchingGadgets ForbiddenMagic Automagy-GTNH Electro-Magic-Tools thaumcraft-research-tweaks TCNodeTracker ThaumicBoots
  twilightforest Hardcore-Ender-Expansion Draconic-Evolution TinkersConstruct IguanaTweaksTConstruct Railcraft LogisticsPipes ProjectRed Steve-s-Factory-Manager OpenComputers
  StorageDrawers Jabba Infernal-Mobs WitcheryExtras MatterManipulator VendingMachine ServerUtilities Gravitation-Suite-Neo Nutrition SpiceOfLife Avaritia EnderStorage)
mkdir -p sources && cd sources
for V in "$VERSION"; do
  mkdir -p "$V"
  curl -fsSL "$RAW/$V.json" -o "$V/manifest.json"
  [ -d "$V/modpack" ] || git clone -q -c advice.detachedHead=false --depth 1 -b "$V" "$ORG/GT-New-Horizons-Modpack.git" "$V/modpack"
  for M in "${MODS[@]}"; do
    TAG=$(python3 -c 'import json,sys; d=json.load(open(sys.argv[1]))["github_mods"].get(sys.argv[2]); print(d["version"] if d else "")' "$V/manifest.json" "$M")
    if [ -z "$TAG" ]; then echo "[$V] $M : absent de cette version"; continue; fi
    [ -d "$V/$M" ] || git clone -q -c advice.detachedHead=false --depth 1 -b "$TAG" "$ORG/$M.git" "$V/$M" || { echo "[$V] $M : tag $TAG introuvable"; continue; }
    echo "[$V] $M : $TAG"
  done
done
# Seulement pour une texture (npm run textures) ; Chisel n’est pas dans la liste ci-dessus.
[ -d textures/Chisel ] || git clone -q -c advice.detachedHead=false --depth 1 -b 2.17.39-GTNH "$ORG/Chisel.git" textures/Chisel
[ -d DreamAssemblerXXL ] || git clone -q --depth 1 --filter=blob:none --sparse "$ORG/DreamAssemblerXXL.git"
git -C DreamAssemblerXXL sparse-checkout set "releases/changelogs" "releases/curated changelogs"
[ -d GTNH-Translations ] || git clone -q --depth 1 --filter=blob:none --sparse "$ORG/GTNH-Translations.git"
git -C GTNH-Translations sparse-checkout set fr_FR
echo "Terminé : $(pwd)"
