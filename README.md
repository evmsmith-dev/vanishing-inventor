# The Vanishing Inventor

A cozy augmented reality escape room for ages 9 to 12, played in a phone's browser. Puzzles float over the camera view, and each answer is a clue to the next.

- **Chapter 1:** help the inventor get home
- **Chapter 2:** wake up the clocks
- **Chapter 3:** help the lost numbers Seven, Four and Two get home
- **Chapter 4:** wake up a twilight garden
- **Chapter 5:** switch on the Grand Invention
- **Explorer** level has free hints. **Expert** is trickier.

## Play

Open the site in Chrome on an Android phone, choose **Play in my room**, and allow the camera. **Play by swiping** works on any device without a camera.

Clear the floor first and play with a grown-up nearby.

## Privacy

No accounts, ads, analytics or outside services. The camera picture is only shown on screen. It is never saved or sent. Saved games stay on the device, in the browser's own storage. The name on the certificate is never saved or sent.

## Install it like an app

In Chrome on Android, open the menu, tap **Add to Home screen**, then **Install**. It then works offline.

## Tests and publishing

There is no bundler. `scripts/stage.js` copies the files into `_site` and stamps them with a version made from their contents, so every change to the game gets a fresh offline cache. Players see an Update button on the start screen.

Every change to `main` runs the tests in GitHub Actions. The site updates only if they all pass.

```
npm install
npx playwright install chromium
npm test        # puzzle rules, then full playthroughs
npm start       # play at http://localhost:8080
```

## Files

- `index.html` and `style.css`: the page and its look
- `js/puzzles.js`: the puzzle rules, with no drawing, so they are easy to test
- `js/state.js`: everything that changes during a game
- `js/game.js`: moving from lock to lock
- `js/chapter1-scenes.js` and so on: what each chapter draws
- `js/chapter3.js`, `js/chapter4.js`, `js/chapter5.js`: those chapters' locks and hints
- `js/garden-rules.js`, `js/invention-rules.js`: the puzzle rules for chapters 4 and 5
- `js/certificate.js`: the certificate for finishing every chapter
- `js/effects.js`: confetti, music and other finishing touches
- `js/`: smaller files for the camera, sound, hints, saves, controls and menu
- `tests/`: rule checks and full playthroughs
- `sw.js`: offline play
- `manifest.webmanifest` and icons: lets people add the game to their Home Screen
- `fonts/`: Limelight and Josefin Sans, both under the SIL Open Font License
