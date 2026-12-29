# Near Light

Fly through the real sky at close to the speed of light, and see what special relativity does to the stars.

**[Open in your browser](https://nguyenthienhieu71.github.io/gan-anh-sang/)** · English and Vietnamese

![The sky at 92.5% of the speed of light, with the constellations crowding ahead](docs/2.jpg)

## What you see

- **The stars crowd ahead.** This is aberration: the faster you fly, the more the sky shrinks towards your direction of travel.
- **The stars change colour.** Bluer ahead, redder behind, then dark. At very high speed the cosmic microwave background appears as a glowing spot right in front of the ship.
- **Two clocks.** A trip to Betelgeuse takes a few years on board, while centuries pass on Earth.
- Switch each effect on or off to learn which one does what, or choose **Free flight** and drag up to 99.99…%.

| 35.8% | 99.88% |
|---|---|
| ![](docs/1.jpg) | ![](docs/3.jpg) |

## How it is calculated

25,791 stars sit at their true positions in three dimensions, drawn with WebGL 2. Every frame, the graphics card works out the direction, colour and brightness of each one again. The ship speeds up at a steady 1 g for the first half of the trip, turns around, and brakes at 1 g for the second half.

| File | What it does |
|---|---|
| `src/relativity.ts` | Formulas: clocks, distance, aberration, Doppler |
| `src/relativity.test.ts` | Checks them against known results |
| `src/shaders.ts`, `src/sky.ts` | The same formulas for every star on the graphics card |
| `tools/build-stars.mjs` | Packs the star catalogue into `public/stars.bin`, 16 bytes per star |

## What is not real

- The faint Milky Way in the background is built from a formula. It is not a photo.
- Brightness is compressed, as if your eyes were adapting, and star colours are a little stronger than you would see. Otherwise the screen would be all white or all black.
- 851 stars with no reliable distance are placed at 1,000 parsecs.

## Run it locally

```bash
npm install
npm run dev      # opens at http://localhost:5173
npm test
npm run build    # writes static files to dist
```

You need Node 22.18 or newer. Every push to `main` runs the tests on GitHub Actions, builds, and deploys to GitHub Pages.

## Data

- [HYG Database](https://github.com/astronexus/HYG-Database) v4.1, CC BY-SA 4.0. `public/stars.bin` is made from it, so it is under the same licence.
- Constellation lines from [d3-celestial](https://github.com/ofrohn/d3-celestial), BSD 3-Clause.

Fonts: Anybody and Be Vietnam Pro, under the SIL Open Font License. Code: [MIT](LICENSE).
