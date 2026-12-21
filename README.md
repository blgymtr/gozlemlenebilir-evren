# From the quantum to the universe

[Türkçe](README.tr.md)

An interactive 3D simulation that grows without a cut from the Planck scale (10⁻³⁵ m) to the edge of the observable universe (10²⁷ m). It runs in the browser on WebGL 2. The on-screen text is in Turkish.

![The observable universe](gorsel/evren.jpg)

**[Open the simulation](https://blgymtr.github.io/gozlemlenebilir-evren/)**

## Run it locally

Download the repository and open `index.html`. There is no build step and nothing to install. three.js and the font come from a CDN, so you need an internet connection.

## Controls

| Action | Input |
|---|---|
| Change scale | Mouse wheel, pinch, or the ruler at the bottom |
| Rotate | Drag |
| Play or pause | Space |
| Previous or next stop | Left and right arrows |

Left alone, it plays through all 28 stops in about 2 minutes 15 seconds.

## What is computed and what is illustration

Computed in the page:

- **Quarks:** a small live simulation with a constant-tension confining force.
- **Carbon atom:** Monte Carlo samples of the 1s, 2s and 2p electron densities, using Slater effective charges.
- **Planets:** positions from J2000 orbital elements, starting at today's date.
- **Named stars and galaxies:** approximate real directions and distances.
- **Cosmic web:** 262,144 particles moved by the Zel'dovich approximation from a Gaussian random field. In the last scene, structure gets younger with distance.

Illustration:

- Quantum foam and the unexplored range below 10⁻¹⁹ m are speculative, and the page says so.
- Continents are rough hand-drawn outlines. The landscape, clouds and microwave background pattern are procedural.
- Planets and stars are enlarged so that they can be seen. The cosmic web in the last scene is also enlarged.

## Stops along the way

| | |
|---|---|
| ![Quantum foam](gorsel/kopuk.jpg)<br>Quantum foam | ![Proton](gorsel/proton.jpg)<br>Proton |
| ![DNA](gorsel/dna.jpg)<br>DNA | ![Leaf cell](gorsel/hucre.jpg)<br>Leaf cell |
| ![Tree](gorsel/agac.jpg)<br>Tree | ![Earth](gorsel/dunya.jpg)<br>Earth |
| ![Milky Way](gorsel/samanyolu.jpg)<br>Milky Way | ![Observable universe](gorsel/evren.jpg)<br>Observable universe |

## Files

| File | Contents |
|---|---|
| `ortak.js` | Noise, material factory, continent outlines, 3D FFT |
| `katman-mikro.js` | Foam, quarks, nucleus, atom, DNA, cell |
| `katman-dunya.js` | Leaf, tree, terrain, Earth, Moon |
| `katman-evren.js` | Solar System, stars, Milky Way, Local Group, cosmic web |
| `ana.js` | Scale engine, camera, bloom, interface |

In the browser console, `sim.git(7.2)` jumps to a scale given as log10 metres.
