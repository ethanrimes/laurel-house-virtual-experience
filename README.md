# The Laurel House

[Enter the house](https://laurel-house-virtual-experience.vercel.app/) · [Library](https://laurel-house-virtual-experience.vercel.app/#library) · [Dressing suite](https://laurel-house-virtual-experience.vercel.app/#dressing-suite) · [Caldarium](https://laurel-house-virtual-experience.vercel.app/#caldarium)

A first-person architectural concept for a 24,000-square-foot wellness and social club in Northern Virginia. The layout follows the conceptual room diagram. Partitions, door positions, furniture, and finishes are design interpretations.

Walk with the arrow keys or the joystick. A and D turn, W and S look up and down, and dragging looks around. Hold Shift to walk faster. The lower-right map marks your position and heading. Select the room name or press M to choose from 26 destinations. In furnished seating areas, choose **Take a seat** and **Stand up**. The crest returns to the cover.

## Running the experience

Serve `public/` over HTTP with `python3 -m http.server 8080 --directory public` to preview the static offline cover. Entering the tour requires a working `/api/render` route, an allowed origin on the frame service and a decoded Unreal frame. See [operations](docs/handoff.md) for deployment. The visitor needs WebGL 2 and gzip DecompressionStream for the moving view. The Unreal Engine label indicates a live GPU frame is on screen. The cover is a generated concept illustration.

- `model/` generates the space in metres and builds the common material shader.
- `public/` holds navigation, the baked 3D mesh, collision bounds, floor plan, textures and the WebGL renderer.
- `unreal/` contains the Unreal Engine 5.9 C++ project, the offline light bake, the MCP inspection client and the camera gateway.
- `api/render.js` supplies the public frame URL to the visitor.

See the [operations and design handoff](docs/handoff.md) for the GPU workflow, persistent storage, regeneration and verification.
