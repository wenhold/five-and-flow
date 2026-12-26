# Five and flow

A phone-friendly home workout app: five full-body workouts and one stretch session a week, for 12 weeks and beyond. No build step and no accounts.

## Use it

Open `index.html` in a browser, or serve the folder (`python3 -m http.server`). Only the setup answers are remembered, in that browser. Workouts are not tracked.

No personal details are stored in this repository.

## How sessions are built

| Setting | Effect |
|---|---|
| Length | 10, 15 or 20 minutes, including warm-up and cool-down |
| Effort | Easy, Normal or Intense changes the moves, work, rest and hold times |
| Week | 30 s work / 25 s rest in week 1, up to 50 s / 15 s in week 12. Harder moves arrive in weeks 5 and 9 |

The main squat, deadlift and row stay for four weeks. Other moves rotate. The kettlebell is only used for goblet squats, weighted glute bridges and, as an option, Romanian deadlifts. Push-ups climb five steps: counter, table, sofa, slow lowering, full. Moves with the woman's clips are always chosen first; the others are used only where none of hers suits the settings.

## Files

- `exercises.js`: 286 moves with instructions, levels, equipment and picture names
- `anim/`: moving clips of a woman, used where one exists for the move
- `img/`: still pictures, one for each position of a move
- `tools/clips.py`: rebuilds `anim/` and `img/w-*` from the OpenReps `gh-pages` branch
- `tools/pictures.py`: rebuilds `img/` from a clone of the RepDB repository
- `tools/bundle.py`: writes `dist/`, a copy with all still pictures in one file
- `plan.js`: weekly structure, progression and session timing
- `app.js`, `styles.css`, `index.html`: the interface and HIIT timer
- `test.js`: run `node test.js` to check 6,480 combinations of week, day, length, effort and settings

## Run it as a website with GitHub Pages

In the repository's Settings, open Pages, choose "Deploy from a branch", then `main` and `/ (root)`. On a free GitHub account the repository has to be public first.

After changing a script or the styles, raise the `?v=` number in `index.html`, so that browsers fetch the new files instead of their saved copies.

## Clips and pictures

- Moving clips: exercise animations by [OpenReps](https://github.com/murillowelsi/openreps), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed here: skin colour added, resized, and most clips slowed down.
- Still pictures: [Exercise data by RepDB (repdb.co)](https://repdb.co), free tier. The pictures are free to use inside an app with this credit. They may not be republished as a dataset or used as input for generative AI. See the [RepDB licence](https://github.com/sergei-argutin/exercise-dataset/blob/main/LICENSE-DATA.md).

## Safety

General fitness guidance, not medical advice. Check with a doctor first if you are pregnant, recently gave birth, are injured or have a heart condition.
