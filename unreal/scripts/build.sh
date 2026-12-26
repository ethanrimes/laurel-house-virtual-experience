#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
mkdir -p Content
"${UE_ROOT:-$HOME/UnrealEngine}/Engine/Build/BatchFiles/Linux/Build.sh" LaurelEditor Linux Development -Project="$PWD/Laurel.uproject" -MaxParallelActions=5 -NoHotReload
