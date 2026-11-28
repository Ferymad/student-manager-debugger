# Student Manager — Interactive Debugger

A standalone, step-through debugger for a first-semester Java **Student Manager** console app. Press **Step** to watch the real source lines execute while the call stack, heap, array slots, console, and `Scanner` input update.

**Live page:** https://ferymad.github.io/student-manager-debugger/

## Scenarios

| Scenario | Steps | What it shows |
|---|---:|---|
| Startup | 40 | `Runner.main` → `new Menu()` → `StudentManager` → the array → `init()` → the menu → quit |
| Add | 14 | Three prompts, a new `Student`, and the first `null` slot |
| Find | 14 | The scan, with `i` mapped to the highlighted array cell |
| Delete | 13 | The matching slot becoming `null` |
| Array full | 13 | The old array, the doubled array, and the reference copy |

Total: 94 trace states.

## Controls

- **Step** advances one line; **Back** rewinds.
- Click a line number in the code gutter to set a breakpoint; **Continue** runs to the next one.
- **Reset** replays the scenario.
- Click inside the debugger and use `←` / `→` to step, `c` to continue, `r` to reset.
- Deep links work: `?scenario=startup&step=17` opens Startup at step 17.

## What is real, and what is scaled

The code, filenames, line numbers, methods, and order of operations are real. Two numbers are smaller so every step fits on screen:

- `init()` seeds **3 students** instead of 100,000.
- The growth demo starts with **2 array slots** instead of 10.

The debugger is a teaching simulation — it does not compile or run the Java app itself.

## Run locally

There is no build step. Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Structure

```
index.html                     the lesson
assets/lesson.css              shared editorial styles
assets/debugger.css            debugger workbench styles
assets/debugger.js             trace player (no dependencies)
assets/student-manager-traces.js   the 94-state trace
assets/quiz.js                 the retrieval-practice quiz
```

## Deployment

GitHub Pages serves the `dev` branch root:
https://ferymad.github.io/student-manager-debugger/

The site is plain static HTML/CSS/JS. `.nojekyll` disables Jekyll processing.
