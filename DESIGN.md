# Design

The site is one trip through space, from the galaxy in the hero to the black hole in Contacts. The sky tells the story; the interface stays quiet on top of it. It should feel dark, minimal and a little futuristic, never like the cockpit of a spaceship game.

## The trip

| Section    | Place                                   | What the scroll does               |
| ---------- | --------------------------------------- | ---------------------------------- |
| Hero       | The galaxy, with the photo at its heart | The first gesture takes off, 2.1 s |
| About      | One of the galaxy's arms                | Zooms in                           |
| Experience | A nebula                                | Two trails grow through time       |
| Projects   | A sun, its asteroid belt and planets    | Passes by                          |
| Skills     | Star clusters, one per category         | The black hole appears, far away   |
| Contacts   | The black hole                          | You fly all the way to it          |

Nothing in the sky fades in from nowhere: a new place is reached by moving the camera.

Everything in the sky must make physical sense: what orbits has something to orbit, light comes from the sun of that place, and orbits of one system share a plane.

## Colour

One accent, the theme's `--primary-color`, for the main action, the route and the live parts of the timeline. Everything else is a neutral. The sky uses the theme's twelve galaxy colours. Any colour added must follow all seasons, night mode and the terminal palettes. Two exceptions, in the terminal: a typed command is green when it exists and red when it does not, in every theme.

| Token                          | Use                                                                |
| ------------------------------ | ------------------------------------------------------------------ |
| `--ink`                        | Titles, main text                                                  |
| `--soft`                       | Long text, secondary links                                         |
| `--mute`                       | Notes, inactive icons                                              |
| `--accent`, `--on-accent`      | Main button, progress; text on it                                  |
| `--surface`, `--surface-hover` | Secondary buttons, tiles                                           |
| `--panel`, `--line`            | Menus and sheets; the one hairline that separates black from black |

Text over the sky sits on `.veil`, a soft patch of dark. It is not a card and has no edge.

## Type

- **Outfit** 600 for titles, tight tracking (-0.03em), sentence case.
- **Sora** for text and controls, 1rem and 1.6 line height.
- **VT323** only for Turi's voice.
- Monospace only inside the terminal.

Titles go from 2.2 to 4rem, the name up to 6.2rem, all fluid.

## Shape and space

Radius 10px for controls (`--r-s`) and 16px for panels and tiles (`--r`). Side gutter `--gutter`. Sections breathe with 120 to 160px above and below. Touch targets are at least 44px.

## Motion

- One curve, `--ease`. Interface moves take 0.2 to 0.65 s.
- Long movement belongs to the scroll and can always be reversed.
- Turi moves only with his own physics: he glides, he never jumps.
- What circles Turi passes both behind and in front of him.
- The bots' bodies are chunky voxels, their faces a fine LED matrix: solid eyes without pupils, thick strokes, so a mood still reads on a phone.
- With reduced motion there are no flights: each place is a still picture.

## Do not add

Crosshairs, brackets, coordinates, `//`, numbered labels, uppercase mono captions, glowing borders, gradient text, glitches, noise, badges, rows of identical cards, a second background effect inside a section.
