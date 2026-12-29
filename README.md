# The Laurel House

[Enter the house](https://laurel-house-virtual-experience.vercel.app/) · [Library](https://laurel-house-virtual-experience.vercel.app/#library) · [Dressing suite](https://laurel-house-virtual-experience.vercel.app/#dressing-suite) · [Caldarium](https://laurel-house-virtual-experience.vercel.app/#caldarium)

A first-person architectural concept for a 24,000-square-foot wellness and social club in Northern Virginia. The layout follows the conceptual room diagram. Partitions, door positions, furniture, and finishes are design interpretations.

Walk and turn with the arrow buttons on screen, or with the arrow keys. A and D turn, W and S look up and down, and dragging looks around. Hold Shift to walk faster. The lower-right map marks your position and heading. Select the room name or press M to choose from 26 destinations. In furnished seating areas, choose **Take a seat** and **Stand up**. The crest returns to the cover.

## Running the experience

Serve `public/` over HTTP with `python3 -m http.server 8080 --directory public` to walk through the tour. No GPU is needed. When a GPU is running, sharper still pictures also need a working `/api/render` route and an allowed origin on the frame service. See [operations](docs/handoff.md) for deployment. The visitor needs WebGL 2 and gzip DecompressionStream for the moving view. The Unreal Engine label indicates a live GPU frame is on screen. The cover is a generated concept illustration.

## Where things are

```text
api/                  tells the page where the live renderer is
docs/                 operations and design handoff
model/                builds the house in metres
  house.mjs           start here: the shell, and the order everything is built in
  building/           geometry, walls, trim, ceilings and windows
  rooms/              one file for each room or group of rooms
  artwork/            lettering, the logo and the painted mural
  tools/              packs the house, translates the shaders, checks the walking paths
public/               the website
  index.html          the landing page, at /
  tour.html           the walk through the house, at /tour
  scripts/            navigation, walking, the floor plan and the browser renderer
  styles/  images/  fonts/
  shaders/            materials for the browser, translated for Unreal by model/tools
  house/              the finished house for computers and phones, and its collision bounds
unreal/               the GPU side
  project/            the Unreal Engine 5.9 C++ project
  bake/               the offline light bake
  scripts/            build, start and stream
  model/              an exact copy of the baked house
```

See the [operations and design handoff](docs/handoff.md) for the GPU workflow, persistent storage, regeneration and verification.
