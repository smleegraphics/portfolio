---
title: Procedural Mushroom Tool
description: A Houdini-based procedural tool for generating stylized mushrooms with space colonization-driven growth animation.
date: 2022-02-01
thumbnail: /images/projects/procedural-mushroom-tool/mushroom_still.png
madeWith: [Houdini, VEX, Python]
heroVimeo: '1157994498'
---

Building on my experience with the procedural flower tool, I wanted to explore more complex organic structures. Mushrooms presented an interesting challenge—combining geometric construction of caps, gills, and stems with a biologically-inspired growth algorithm. This tool generates fully art-directable mushrooms and uses space colonization to simulate realistic growth patterns.

## Inspiration

I drew inspiration from the iconic Amanita muscaria mushroom, studying its distinctive dome-shaped cap, radial gill structure, and cylindrical stem. Understanding the natural proportions and organic variations in real mushrooms was essential for creating convincing procedural results.

<div class="grid-2">
<figure><img src="/media/procedural-mushroom-tool/mushroom-inspo.webp" width="960" height="640" alt="Amanita muscaria mushroom reference" loading="lazy" /></figure>
<figure><img src="/media/procedural-mushroom-tool/mushroom-inspo2.webp" width="1800" height="1013" alt="Mushroom reference" loading="lazy" /></figure>
</div>

## Cap Construction

The mushroom cap starts as a basic hemisphere, which is then sculpted using a user-defined profile curve. This approach allows for a wide range of cap shapes—from flat parasols to bulbous domes. Noise is applied to break up the geometric perfection and add organic variation to the surface.

<div class="grid-3">
<figure><img src="/media/procedural-mushroom-tool/cap3.webp" width="1646" height="1312" alt="Profile curve for cap shape" loading="lazy" /><figcaption>Profile curve input</figcaption></figure>
<figure><img src="/media/procedural-mushroom-tool/cap1.webp" width="1646" height="1312" alt="Base hemisphere shape" loading="lazy" /><figcaption>Base hemisphere</figcaption></figure>
<figure><img src="/media/procedural-mushroom-tool/cap2.webp" width="1646" height="1312" alt="Cap with organic deformation" loading="lazy" /><figcaption>Organic deformation</figcaption></figure>
</div>

## Gill Generation

The gills are generated using a radial distribution of lines emanating from the center, bounded by the cap's edge. Each line is then extruded and shaped into a blade-like form with tapered edges. The gill count, length, and curvature are all controllable parameters.

<div class="grid-3">
<figure><img src="/media/procedural-mushroom-tool/gill-generation1.webp" width="1646" height="1312" alt="Radial line distribution" loading="lazy" /><figcaption>Radial distribution</figcaption></figure>
<figure><img src="/media/procedural-mushroom-tool/gill-generation2.webp" width="1646" height="1312" alt="Boundary ring" loading="lazy" /><figcaption>Boundary definition</figcaption></figure>
<figure><img src="/media/procedural-mushroom-tool/gill-generation3.webp" width="1646" height="1312" alt="Final gill geometry" loading="lazy" /><figcaption>Final gill geometry</figcaption></figure>
</div>

## Stem Construction

The stem is built by sweeping a circle along a user-provided curve input, allowing for straight, curved, or twisted stems. Noise displacement adds natural imperfections to the surface. The tool accepts any curve as input, making it easy to integrate with the space colonization growth paths.

<div class="grid-3">
<figure><img src="/media/procedural-mushroom-tool/stem3.webp" width="1646" height="1312" alt="Input curve" loading="lazy" /><figcaption>Input curve</figcaption></figure>
<figure><img src="/media/procedural-mushroom-tool/stem2.webp" width="1646" height="1312" alt="Swept stem geometry" loading="lazy" /><figcaption>Swept geometry with noise</figcaption></figure>
<figure><img src="/media/procedural-mushroom-tool/stem1.webp" width="606" height="448" alt="Houdini network" loading="lazy" /><figcaption>Subnetwork setup</figcaption></figure>
</div>

## Space Colonization Algorithm

To simulate organic mushroom growth across terrain, I implemented a simplified version of the <a href="https://medium.com/@jason.webb/space-colonization-algorithm-in-javascript-6f683b743dc5">space colonization algorithm</a> in VEX. This algorithm was originally developed for modeling tree branching, where growth points compete for "attractor" points scattered in space, creating complex branching structures.

For mushrooms, I adapted the algorithm to produce non-branching growth paths. Unlike trees that split into multiple branches, mushroom stems grow as single stalks toward the surface. Each growth point claims a single attractor and extends directly toward it, resulting in smooth, upward-reaching paths that mimic how real mushrooms push through soil toward light.

The simplified algorithm works as follows:

<ol>
  <li><strong>Scatter attractors</strong> in the volume above the terrain where mushrooms should grow.</li>
  <li><strong>Initialize growth points</strong> on the terrain surface.</li>
  <li><strong>Find closest attractor</strong> for each growth point.</li>
  <li><strong>Extend upward</strong> by adding new points in the direction of the claimed attractor.</li>
  <li><strong>Remove attractors</strong> when a growth point gets close enough.</li>
  <li><strong>Repeat</strong> until all attractors are consumed or maximum iterations reached.</li>
</ol>

<figure><img src="/media/procedural-mushroom-tool/space-colonization-diagram.webp" width="1283" height="805" alt="Space colonization algorithm diagram" loading="lazy" /><figcaption>The standard space colonization algorithm (shown above) produces branching structures. My implementation simplifies this by removing the branching behavior—each stem grows as a single path toward its target attractor.</figcaption></figure>

<figure><img src="/media/procedural-mushroom-tool/space-colonization-vex.webp" width="1800" height="986" alt="VEX implementation in Houdini" loading="lazy" /><figcaption>VEX implementation of the space colonization algorithm in Houdini.</figcaption></figure>

## Growth Animation

By combining the space colonization paths with the mushroom tool, I created an animated growth system. Mushrooms sprout from a terrain surface, with their stems following the organic growth paths generated by the algorithm. The attractor points define where mushrooms will emerge, and the iterative growth creates a natural-looking animation of mushrooms pushing up through the ground.

<div class="grid-2">
<figure><video data-play="view" src="/media/procedural-mushroom-tool/predetermined-growth-paths.mp4" width="646" height="422" poster="/media/procedural-mushroom-tool/predetermined-growth-paths.jpg" muted loop playsinline controls preload="none" aria-label="Space colonization paths visualization"></video><figcaption>Generates predetermined growth paths</figcaption></figure>
<figure><video data-play="view" src="/media/procedural-mushroom-tool/animated-growth-paths.mp4" width="498" height="334" poster="/media/procedural-mushroom-tool/animated-growth-paths.jpg" muted loop playsinline controls preload="none" aria-label="Terrain with growing mushrooms"></video><figcaption>Animates along path by resample length</figcaption></figure>
</div>

## Final Result

<figure><div class="embed"><iframe src="https://player.vimeo.com/video/781691175?autoplay=1&loop=1&muted=1&badge=0&autopause=0&player_id=0&app_id=58479" title="Procedural Mushroom Growth Render" loading="lazy" allow="autoplay; fullscreen; picture-in-picture"></iframe></div></figure>

## Future Improvements

There are several areas I'd like to explore to enhance this tool:

<ul>
  <li><strong>Mushroom variety</strong> — Expand the tool to generate a wider range of mushroom types beyond the classic toadstool shape, including chanterelles, morels, and shelf fungi.</li>
  <li><strong>Softer growth animation</strong> — Add easing to the end of the growth animation and introduce subtle noise-based movement at the final height to simulate mushrooms naturally swaying over time.</li>
  <li><strong>Cap-aware growth</strong> — Account for mushroom cap size in the space colonization algorithm to prevent intersections between neighboring mushrooms, creating more realistic clustering.</li>
</ul>
