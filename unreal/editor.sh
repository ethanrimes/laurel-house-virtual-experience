#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
exec "${UE_ROOT:-$HOME/UnrealEngine}/Engine/Binaries/Linux/UnrealEditor" "$PWD/Laurel.uproject" -RenderOffscreen -nosound -unattended -NoSplash -stdout -FullStdOutLogOutput -EnablePlugins=ModelContextProtocol,EditorToolset,SceneCaptureToolset,GeometryToolset,FileSystemToolset -ModelContextProtocolStartServer -ModelContextProtocolPort=8000 -ExecCmds="t.MaxFPS 12"
