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

The main squat, deadlift and row stay for four weeks. Other moves rotate. The kettlebell is only used for deadlifts, glute bridges and goblet squats. Push-ups climb five steps: counter, knees, sofa, slow lowering, full.

## Files

- `exercises.js`: 198 moves with instructions, levels, equipment and poses
- `figures.js`: draws an illustrated woman from those poses and moves her between them (turns joints the short way, keeps hands on the floor, alternates sides)
- `plan.js`: weekly structure, progression and session timing
- `app.js`, `styles.css`, `index.html`: the interface and HIIT timer
- `test.js`: run `node test.js` to check 5,400 combinations of week, day, length, effort and settings

## Safety

General fitness guidance, not medical advice. Check with a doctor first if you are pregnant, recently gave birth, are injured or have a heart condition.
