# The Laurel House

[Enter the house](https://laurel-house-virtual-experience.vercel.app/) · [Library](https://laurel-house-virtual-experience.vercel.app/#library) · [Dressing suite](https://laurel-house-virtual-experience.vercel.app/#dressing-suite) · [Caldarium](https://laurel-house-virtual-experience.vercel.app/#caldarium)

A first-person architectural concept for a 24,000-square-foot wellness and social club in Northern Virginia. The layout follows the conceptual room diagram. Partitions, door positions, furniture, and finishes are design interpretations.

Walk with WASD, arrow keys or the joystick. Drag to look around, or use Q and E to turn. Press Shift while moving to walk faster. The floor plan opens with M and offers 26 destinations. In furnished seating areas, choose **Take a seat** and **Stand up**. The crest returns to the cover.

## Running the experience

Serve `public/` over HTTP, for example with `python3 -m http.server 8080 --directory public`. A modern WebGL 2 browser with gzip DecompressionStream support runs the interactive model locally. Vercel production also connects to the Unreal Engine renderer when the camera settles. The Unreal Engine label indicates that a live GPU frame is on screen. The landing photograph is a generated concept illustration.

- `model/` generates the space in metres and builds the common material shader.
- `public/` holds navigation, the baked 3D mesh, collision bounds, floor plan, textures and the WebGL renderer.
- `unreal/` contains the Unreal Engine 5.9 C++ project, the offline light bake, the MCP inspection client and the camera gateway.
- `api/render.js` supplies the public frame URL to the visitor.

See the [operations and design handoff](docs/handoff.md) for the GPU workflow, persistent storage, regeneration and verification.
