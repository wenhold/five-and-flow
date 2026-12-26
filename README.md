# Five and flow

A phone-friendly home workout app: five full-body workouts and one stretch session a week, for 12 weeks and beyond. No build step and no accounts.

## Use it

Open `index.html` in a browser, or serve the folder (`python3 -m http.server`). Progress is kept in the browser. When the page runs as a Claude artifact, it is also saved privately to the viewer's Claude account.

No personal details are stored in this repository. Setup answers and workout history stay with the person using the app.

## How sessions are built

| Setting | Effect |
|---|---|
| Length | 10, 15 or 20 minutes, including warm-up and cool-down |
| Effort | Easy, Normal or Intense changes the moves, work, rest and hold times |
| Week | 30 s work / 25 s rest in week 1, up to 50 s / 15 s in week 12. Harder moves arrive in weeks 5 and 9 |
| Feedback | Two "too easy" ratings add 5 s work and remove 5 s rest. One "too hard" does the opposite |

The main squat, deadlift and row stay for four weeks. Other moves rotate. Push-ups climb five steps: counter, knees, sofa, slow lowering, full.

## Files

- `exercises.js`: 200 moves with instructions, levels, equipment and poses
- `figures.js`: draws and animates the figures from those poses
- `plan.js`: weekly structure, progression and session timing
- `app.js`, `styles.css`, `index.html`: the interface, timer and saved progress
- `test.js`: run `node test.js` to check 16,200 combinations of week, day, length, effort and settings

## Safety

General fitness guidance, not medical advice. Check with a doctor first if you are pregnant, recently gave birth, are injured or have a heart condition.
