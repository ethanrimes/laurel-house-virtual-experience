#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
exec "${UE_ROOT:-$HOME/UnrealEngine}/Engine/Binaries/Linux/UnrealEditor" "$PWD/Laurel.uproject" -game -RenderOffscreen -nosound -unattended -NoSplash -NoScreenMessages -ResX=64 -ResY=64 -stdout -FullStdOutLogOutput -ExecCmds="t.MaxFPS 60,r.ScreenPercentage 100"
