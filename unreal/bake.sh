#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
engine="${UE_ROOT:-$HOME/UnrealEngine}/Engine"
embree="$engine/Source/ThirdParty/Intel/Embree/Deploy/embree-4.3.3"
lib="$embree/Unix/x86_64-unknown-linux-gnu/lib"
g++ -O3 -fopenmp -std=c++17 bake.cpp -o bake -I"$embree/include" -L"$lib" -Wl,-rpath,"$lib:$engine/Binaries/Linux" -lembree4 -L"$engine/Binaries/Linux" -ltbb
export LD_LIBRARY_PATH="$engine/Binaries/Linux:$lib:${LD_LIBRARY_PATH:-}"
OMP_NUM_THREADS="${BAKE_THREADS:-8}" ./bake
