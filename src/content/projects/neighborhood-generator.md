---
title: Neighborhood Generator
description: A generator that turns a seed and a few settings into a whole suburban neighborhood, written as layered USD that opens in NVIDIA Isaac Sim, ready to produce labelled camera data.
date: 2026-12-08
thumbnail: /media/neighborhood-generator/social.jpg
madeWith: [Houdini, Python, USD, Isaac Sim]
heroImage: ../../assets/heroes/neighborhood-generator.jpg
links:
  - { label: Explore it, href: 'https://smleegraphics.github.io/procedural-neighborhood/' }
  - { label: View the code, href: 'https://github.com/smleegraphics/procedural-neighborhood' }
---

Robots and camera AI need many varied, realistic scenes to train and test on; every new seed is another one. The look is my hometown, Bryn Mawr, Pennsylvania: stone colonials, Tudors, curving roads and big old trees.

- **20.0 GB → 3.9 GB of Isaac GPU memory.** A tint on every tree stopped the renderer sharing the tree models; four shared looks per model fixed it.
- **Same seed, same files.** Two runs write byte-identical USD, and a test checks it. The Houdini UI and the headless command share one writer.
- **85 settings, 12 presets.** 8 of the settings change a running Isaac scene live, without Houdini.
- **Ground truth built in.** Labels on nearly every object, colliders, and 3 cameras per home with real sensor presets. Isaac gives RGB, semantic classes, depth and 3D boxes.

<div class="grid-2">
<figure><img src="/media/neighborhood-generator/preset-old-main-line-estates.webp" alt="Old Main Line estates" loading="lazy" /><figcaption>Old Main Line estates</figcaption></figure>
<figure><img src="/media/neighborhood-generator/preset-village-grid-morning.webp" alt="Village grid, morning" loading="lazy" /><figcaption>Village grid, morning</figcaption></figure>
<figure><img src="/media/neighborhood-generator/preset-summer-family-postwar.webp" alt="Summer family, postwar" loading="lazy" /><figcaption>Summer family, postwar</figcaption></figure>
<figure><img src="/media/neighborhood-generator/preset-crescents-overcast.webp" alt="Crescents, overcast" loading="lazy" /><figcaption>Crescents, overcast</figcaption></figure>
</div>

## How it works

The whole thing is one chain of HDAs. Each one makes its decisions in plain Python that I can test without Houdini, then builds the geometry with ordinary Houdini nodes. You can run the chain in the Houdini UI or headless from the command line, and both write the same USD.

1. **Plan.** Plain Python decides where the lines, shapes and numbers go. It's unit-tested and deterministic.
2. **Build.** Houdini nodes inside each HDA turn those decisions into geometry you can watch in the viewport.
3. **Write.** The USD Export HDA writes `scene.usda`, one layer per concern, and a `manifest.json`.
4. **Check.** Plain Python opens the result with `pxr` and checks the axes, units, fps, cameras and lights.

## Security cameras

Every home has 3 cameras, at the front door, the drive and the back, and in Isaac Sim each one is a sensor. Next to the picture, it can output a class for every pixel, a 3D box around every road user and the distance to every pixel, all lined up frame by frame while the cars and people move.

<figure><video data-play="view" src="/media/neighborhood-generator/sensor-panel.mp4" poster="/media/neighborhood-generator/sensor-panel.jpg" muted loop playsinline controls preload="none" aria-label="One security camera shown as a picture, classes, 3D boxes and depth"></video><figcaption>One camera, with everything it can output.</figcaption></figure>

## Scene agent

You can ask for changes in plain words. One Claude agent drives both the generator and a running Isaac Sim scene, so it picks the settings, then either generates with Houdini or changes the scene live. A live change rewrites one layer and doesn't need Houdini.

<figure><video data-play="view" src="/media/neighborhood-generator/clip-dusk.mp4" poster="/media/neighborhood-generator/clip-dusk.jpg" muted loop playsinline controls preload="none" aria-label="A neighborhood in Isaac Sim changing from day to dusk"></video><figcaption>The agent moved this running Isaac scene to dusk, with no Houdini.</figcaption></figure>

## Houses and trees

4 styles: stone colonial, Tudor revival, clapboard colonial and stone ranch. Each house is built from a kit of windows, shutters, doors, dormers, porches and garages. The trees are 3 species (oak, spruce and azalea) in 12 variants.

<div class="grid-2">
<figure><img src="/media/neighborhood-generator/houses.webp" alt="Built procedurally in Houdini" loading="lazy" /><figcaption>Built procedurally in Houdini</figcaption></figure>
<figure><img src="/media/neighborhood-generator/trees.webp" alt="Grown in Houdini with the SideFX Labs tree tools" loading="lazy" /><figcaption>Grown in Houdini with the SideFX Labs tree tools</figcaption></figure>
</div>

## The main hurdles

### Making Houdini feel procedural again

Early on, every change rebuilt the whole neighborhood, so a new seed took 14–17 seconds, mostly in yards, trees and traffic. Making each step faster wouldn't have fixed that, so I stopped building what you don't need while you're shaping streets and lots. Each heavy node now has a Preview mode with stand-ins that updates in under a second after a seed change, and a Cook Full Build button builds the real thing when you want it.

<figure><img src="/media/neighborhood-generator/preview.webp" alt="A neighborhood drawn with simple stand-in shapes" loading="lazy" /><figcaption>Seed 7 in Preview mode: road ribbons, house boxes and tree stand-ins.</figcaption></figure>

### Karma and Isaac don't see the same file the same way

USD is supposed to be portable, but my first Isaac render had a sun about 15,000× too bright, because the two renderers read light levels differently. Now the export uses real-world light units (lux for the sun, nits for the sky) and splits faces into convex pieces, and I check every look change in Isaac as well as Karma.

<figure><img src="/media/neighborhood-generator/curbs.webp" alt="The same curb in Isaac before and after a fix" loading="lazy" /><figcaption>Isaac before (left) and after (right) the export split the curb faces into convex pieces.</figcaption></figure>

### Built from how neighborhoods work

I tried to base each system on how the real thing works. Street curves and curb ramps come from road-design standards and accessibility rules, and lot sizes, setbacks and tree cover from Lower Merion's zoning code and tree records. The house styles are the ones common around Bryn Mawr, and the cars and cameras take their dimensions and lens numbers from real spec sheets.

<figure><img src="/media/neighborhood-generator/rules.webp" alt="A crossroads with curb ramps, crosswalks and street trees" loading="lazy" /><figcaption>A seed 7 crossroads.</figcaption></figure>

More on the [project site](https://smleegraphics.github.io/procedural-neighborhood/), including the interactive map and credits for every model.
