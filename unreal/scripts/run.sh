#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
# Pin the identity of the mesh this process loads. Staging the next bake
# must not change the identity of an already running instance.
sha256sum house.bin | cut -d' ' -f1 > "${LAUREL_CACHE:-/dev/shm}/laurel-model.new"
mv "${LAUREL_CACHE:-/dev/shm}/laurel-model.new" "${LAUREL_CACHE:-/dev/shm}/laurel-model"
exec "${UE_ROOT:-$HOME/UnrealEngine}/Engine/Binaries/Linux/UnrealEditor" "$PWD/Laurel.uproject" -game -RenderOffscreen -ModelContextProtocolPort="${LAUREL_MCP:-8001}" -nosound -unattended -NoSplash -NoScreenMessages -ResX=64 -ResY=64 -stdout -FullStdOutLogOutput -ExecCmds="t.MaxFPS 60,r.ScreenPercentage 100"
