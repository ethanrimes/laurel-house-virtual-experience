# Laurel House handoff

## Current setup

| Item | Status |
| --- | --- |
| GitHub | Private repository `ethanrimes/laurel-house-virtual-experience`. SSH access as `ethanrimes` was verified from the development machine. |
| Vercel | Intended host for the public URL. The saved local CLI session has expired and needs browser reauthorization. |
| RunPod | GPU pod reported as starting. Its ID, SSH command, image, GPU, and persistent volume details have yet to be recorded. |
| Project assets | Unreal Engine is the expected source workflow. Verify the project location, engine version, and available exports on the pod. |

## First session on the pod

1. Once the pod is running, copy the SSH command from the RunPod Connect panel. Use the configured key and verify the host identity through the pod owner or provider when prompted. Record the pod ID, SSH endpoint and username, container image, GPU, and volume mount in the handoff. Keep private keys, tokens, and credentials out of Git.
2. Verify the GPU with `nvidia-smi`. Check available disk space, identify which paths persist across pod restarts, and locate the Unreal `.uproject` and any existing packaged builds or exports. Record the engine version and asset source before choosing a viewer approach.
3. Keep the RunPod registry PAT separate from GitHub CLI and Vercel credentials. Use read-only access for image pulls.

## Choose the viewer after inspecting the source

- If a browser-ready asset is available, assess its size, fidelity, and collision needs. A client-side viewer can use the static site for the UI and a suitable asset host if the files need separate hosting.
- If the experience depends on Unreal runtime rendering or interactions, evaluate Unreal Pixel Streaming. Plan for a GPU host running the packaged app and for signaling, connectivity, and concurrent sessions. Vercel would serve the public entry point.
- Record the chosen approach and how to start, stop, and verify it. Confirm which assets may be served publicly before deployment.

## Deploy and verify

1. Run `vercel login` and complete browser authorization when needed. Verify the account with `vercel whoami`.
2. From the repo root, run `vercel` for a preview. Confirm the project is under the intended Vercel account or team.
3. Use `vercel --prod` when the deployment is ready to share. Open the production URL in a signed-out browser to verify that visitors can load it without a Vercel account.
4. Before calling the walkthrough complete, verify it from a second device or network. Check movement, look controls, boundaries or collisions, loading and reconnect behavior, and simultaneous visitors. Record the public URL and any device or input requirements here.
