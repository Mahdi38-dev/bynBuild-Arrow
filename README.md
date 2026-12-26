# ARROWVERSE — MVP starter

## Run locally
1. Install Node.js 20+.
2. Extract this folder.
3. Open a terminal in the project folder.
4. Run `npm install`
5. Run `npm run dev`
6. Open the local URL printed by Vite.

## Current prototype
- Dark premium mobile-first interface
- Tap-to-clear directional arrow board
- Blocked move penalty, limited hints, restart, level selection
- Local progress persistence
- Basic sound feedback
- Adaptive status messaging scaffold

## Important prototype limitation
This is the first playable shell, not a production-ready puzzle system. The initial levels are sample boards and the blocker rule is a simplified row/column ray check. Before adding dozens of levels, implement a solver/validator and a proper adaptive difficulty model, then test every generated board for solvability and fairness.
