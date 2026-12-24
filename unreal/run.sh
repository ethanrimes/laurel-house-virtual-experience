#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
# Pin the identity of the mesh this process loads. Staging the next bake
# must not change the identity of an already running instance.
sha256sum house.bin | cut -d' ' -f1 > /dev/shm/laurel-model.new
mv /dev/shm/laurel-model.new /dev/shm/laurel-model
exec "${UE_ROOT:-$HOME/UnrealEngine}/Engine/Binaries/Linux/UnrealEditor" "$PWD/Laurel.uproject" -game -RenderOffscreen -ModelContextProtocolPort=8001 -nosound -unattended -NoSplash -NoScreenMessages -ResX=64 -ResY=64 -stdout -FullStdOutLogOutput -ExecCmds="t.MaxFPS 60,r.ScreenPercentage 100"
