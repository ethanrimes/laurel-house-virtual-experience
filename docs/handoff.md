# Laurel House operations

## Project and storage

The public site is [laurel-house-virtual-experience.vercel.app](https://laurel-house-virtual-experience.vercel.app/). The Vercel project is connected to the GitHub main branch. The project uses Unreal Engine 5.9.0, installed Linux build 61469031, with Vulkan on the EU-SE-1 RunPod. The editor and camera service run under the ue4 user. The engine lives at `~/UnrealEngine` and the active project at `~/Laurel`.

The global volume named amazing_crimson_amphibian is mounted at `/workspace`. Check `findmnt /workspace` and the RunPod Volumes tab on a replacement pod. The working snapshot under `/workspace/LaurelHouse` holds the source project and compressed mesh. The releases subdirectory holds versioned archives of tracked GitHub files. The engine, build caches and logs are disposable. Keep the source presentation, private endpoints, credentials and registry token outside the public repository.

Use the owner’s SSH key and the current direct TCP host and port from the RunPod Connect tab. Set the remote user to `ue4` for direct SSH, SCP and tunneling. The RunPod gateway also supports interactive access with a PTY. Use direct access for file copies. On a replacement host, recheck the SSH identity and the deployment URL.

## Runtime

1. The tour runs entirely in the visitor’s browser and does not need the GPU. A visit starts at once, while `backend.js` checks in the background whether a GPU is there to draw a sharper still picture. The browser downloads `house.lh`, a compressed mesh with millimetre coordinates, vertex lighting and finish identifiers, split into spatial groups. `house.json` holds the SHA-256 of the full model and is always fetched fresh. It also holds a version for each packed file, and the browser keeps `house.lh?v=<version>` until that changes. Phones and tablets load `phone.lh` instead: the same house with the points left out that barely change its shape or lighting (`model/tools/lighten.mjs`). Each group is unpacked and sent to the graphics card by itself, because phone browsers close a page that uses too much memory. If that still happens, the next visit waits on the cover and uses smaller pictures. WebGL 2 draws the moving view and skips groups hidden behind walls. A settled view draws every group in range. JavaScript controls movement, collisions and each visitor’s independent camera.
2. After the camera settles, the browser sends position, heading, pitch, field of view, eye height and the picture width its screen needs to the public WebSocket frame endpoint. Vercel serves the endpoint URL from the production variable `LAUREL_STREAM` through `/api/render`. Its value is the pod’s public HTTPS proxy address for port 8888 with the wss scheme and /walk path. Visitors can see this URL. It must only reach the frame service.
3. `stream.py` checks the origin, bounds and payload size. It serializes camera requests through local shared memory. `AHouseMode` generates a procedural mesh in the game world, renders JPEG views 1440, 1920, 2560 or 2880 pixels wide (always 16:10) at twice that size, averages them down to smooth the edges, and uses a second capture for the pool reflection. The display rejects frames for outdated positions. The active game builds the scene at BeginPlay, so opening the empty editor map by itself shows no house. The capture turns off vignette, bloom and color grading on purpose: the still picture must match the walking view, or the room visibly changes when a visitor stops. To test a renderer beside the live one, use a separate project folder without copying `Intermediate`, and set `LAUREL_CACHE`, `LAUREL_PORT`, `LAUREL_ORIGIN` and `LAUREL_MCP` for it.
4. The frame service accepts up to 16 sockets. Frequent refreshes in the pool hall and fireside rooms stop after 20 seconds of inactivity. Idle sockets are released. Visible visits check for a fresh frame after 24 seconds without a reply, including during continuous walking. After a failed connection, invalid image or timeout, the browser’s own drawing stays on screen and the page tries the GPU again a minute later. When the pod changes, update the Vercel production variable and redeploy. Verify the origin in `stream.py` if the production domain changes.
5. `run.sh` records the SHA-256 of the uncompressed mesh at startup. The browser passes the digest stored in `house.lh`, which `model/tools/pack.mjs` computes from the same uncompressed mesh, on its frame connection. A mismatch closes the socket with code 4009. The page then offers a refresh if the site has a newer house, and otherwise carries on without the GPU. Always launch with the script. Test the rear gallery while walking and after settling. A runner or furniture that changes between these views indicates mismatched releases. During deployment, keep the previous release until the new GPU and browser meshes match.

To test an outage safely, serve just the public folder locally. Open the root and `/#scullery`. Both should open the tour and keep the "Walk mode" label when the view settles. On the production domain, click the room name or press M to travel. The fixed map uses the same metre coordinates as the room rectangles in `public/scripts/rooms.js`, with the street at the bottom.

## Whole-room view

The "See the whole room" button (or V) shows the current room from above with its ceiling off. The visitor's browser draws it from the same `house.lh`, so it needs no GPU picture, and a change to it needs no GPU restart. `drawWhole` in `renderer.js` fits the room to the screen. A second copy of the surface shader leaves out the ceiling, other rooms and the walls nearest the camera. In `rooms.js`, `cut` is the height where each ceiling comes off. Check it when a room's ceiling changes. Links such as `/#nail-salon/whole-room` open the view directly.

## Restore on a fresh GPU host

The verified container image is `ghcr.io/epicgames/unreal-engine:dev-slim-5.9.0`. The original RunPod template alone selects a different image. Check the effective image and registry connection before launch. Use a 150 GB container disk, NVIDIA_DRIVER_CAPABILITIES=all, a single global volume at /workspace, a key-only SSH service on 22/tcp, and 8888/http for frames. The installed CLI 3.2.0 lacks a global mount option on pod creation. Check the [RunPod API schema](https://api.runpod.io/v2/openapi.json) and confirm mounts.global on the pod before restoring. See the private operator prompts for account-specific details.

Use the matching installed build, driver, Python 3.10+, pip, g++ and Vulkan support. Start in a fresh project directory on local storage. From a repository checkout, run the following commands on the pod.

```bash
mkdir -p ~/Laurel/Content
# The project folder on the pod is flat: every script looks for its files beside itself.
cp -r unreal/project/. unreal/scripts/. unreal/bake/. ~/Laurel/
cp public/images/estate.jpg ~/Laurel/
node model/tools/pack.mjs --restore ~/Laurel/house.bin   # exact copy, from unreal/model/house.pack
cd ~/Laurel
python3 -m pip install --user websockets==16.1.1
bash build.sh
nohup bash run.sh > ~/game.log 2>&1 </dev/null & echo $! > ~/game.pid
nohup python3 stream.py > ~/stream.log 2>&1 </dev/null & echo $! > ~/stream.pid
nohup bash editor.sh > ~/editor.log 2>&1 </dev/null & echo $! > ~/editor.pid
```

On a restored volume, the same files are available directly under `/workspace/LaurelHouse`. Decompress its `house.bin.gz` in place of the repository mesh. Verify `Laurel ready` in the game log and wait for shader compilation. Only launch one of each process. Before a restart, verify the recorded PID and command with ps, send TERM to the affected process and wait for exit. RunPod offers 8888 as a default Jupyter port. This instance uses it exclusively for frame requests.

## Epic Unreal MCP

The editor launcher enables Epic’s ModelContextProtocol and selected editor toolsets. The editor listens on loopback port 8000, with the game instance on a separate loopback port 8001. The client supports discovery and tool invocation. Run these commands from the remote project.

```bash
python3 inspect_mcp.py
python3 inspect_mcp.py list_toolsets '{}'
python3 inspect_mcp.py call_tool '{"toolset_name":"EditorToolset.LevelToolset","tool_name":"GetCurrentLevel","arguments":{}}'
```

For a local MCP client, use SSH local forwarding to 127.0.0.1 port 8000 on the pod and point the client at `http://127.0.0.1:8000/mcp`. Keep the MCP listeners private. Inspect game frames via the frame connection. [Epic’s Unreal MCP guide](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor)

## Make and verify changes

Interior direction takes priority over the presentation palette. Wall paint, paneling, casings, crowns and baseboards are white, with occasional green accent walls. Keep ivory off the walls. Use the neutral architectural finishes in `surface.glsl` for painted wood, white stone and whitewashed slats. Warmth comes from lamps, oak, upholstery and aged brass. Keep the substantial moulding profiles and the recessed limestone fireplaces. When changing trim, inspect close views at the door jambs and run `node model/tools/check-paths.mjs` after generating the mesh.

Use light white oak for dry floors. Finish ceilings with a perimeter crown and no exposed beams. Use recessed, low-glare studio lights with an indirect wash at the perimeter. Exterior windows have arched fanlights with continuous metal frames. Stop panel mouldings and chair rails at the reveals so they never cross the glass. Review both long galleries while moving and when still after replacing a model.

The plan uses the rear left corner as the origin, X toward the social wing, Y toward the street and Z up. The footprint is 54 × 41.3 metres. The brief’s page 7 diagram takes priority for room placement where later area schedules differ. Door openings, accessible paths in the model, plantings and detailed joinery are illustrative. Design references include the bathing hall on pages 13, 28 and 42 and the Library on pages 23 and 29.

- Edit `model/house.mjs` for the shell and main furniture, `model/rooms/interiors.mjs` for equipment, room dressing and built-ins, and `model/building/mesh.mjs` for geometry primitives. Update destinations and initial viewing angles in `public/scripts/rooms.js`. Run `node model/house.mjs` at the repository root with Node 22+ to generate the raw mesh, lights and browser collisions.
- Edit `public/shaders/surface.glsl` for finishes. Clear glass opacity is in `public/shaders/glass.glsl`. Run `node model/tools/shaders.mjs` to generate `unreal/project/House.hlsl` and `unreal/project/Glass.hlsl`. Both paths use `public/images/estate.jpg` as the material atlas.
- Transfer `raw.bin`, `lights.txt`, `bake.sh` and `bake.cpp` from `unreal/bake/` to the remote project. Run `bash bake.sh` there. It uses the engine’s Embree and TBB libraries. Copy `house.bin` back and run `node model/tools/pack.mjs house.bin` at the repository root. It writes `public/house/house.lh`, `public/house/phone.lh`, `public/house/house.json` and `unreal/model/house.pack`. Commit all four with the collision file. Never edit or replace one of them alone. Copy changed shaders and atlas to the pod and restart the camera renderer. Rebuild for C++ changes.
- Verify direct links to the Library, Caldarium and dressing suite in a signed-out browser. Walk around the pool, test the doors and check sitting and standing. Inspect browser and Unreal views at the same pose. Confirm that the Unreal label appears when stationary and disappears on movement.
- Push to main, wait for Vercel’s production deployment, then confirm the live page and API. Save an archive of the tracked revision on the global volume and compare its checksum with the original. Preserve previous working snapshots until the new one is verified.

## Capacity measurements

A short on-pod test used the RTX A6000 with the MCP editor open and a single camera renderer. Each local WebSocket client requested up to one frame every 175 ms for seven seconds across the pool, Library and dressing room. The sample interval was 200 ms. The test excludes internet latency and browser rendering.

| Clients | Aggregate Unreal frames/s | Median response | 95th percentile | Mean GPU utilization | Peak VRAM |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 5.65 | 72 ms | 94 ms | 35% | 1,564 MiB |
| 4 | 14.89 | 257 ms | 353 ms | 31% | 1,564 MiB |
| 8 | 14.71 | 534 ms | 714 ms | 32% | 1,564 MiB |

This measures a shared frame queue. The browser handles continuous locomotion. For this workload, a 16 GB NVIDIA card with 32 GB system memory is a reasonable lower-cost target to benchmark. Check the Vulkan driver and CPU availability. Re-test for denser assets, real-time GI or full video streaming. [Epic’s Linux requirements](https://dev.epicgames.com/documentation/unreal-engine/linux-development-requirements-for-unreal-engine?application_version=5.9)
