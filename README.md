# Rubik's Cube Solver — 29 November 2026

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Budi-ren/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/Budi-ren/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

A make.fun entry for **rubiks-cube-solver-01-run-20261129**: "Build the best
Rubik's Cube solver, 29 November 2026". See the bounty page:
https://make.fun/bounty/rubiks-cube-solver-01-run-20261129

## What it does

`main.ts` (Node 22, no dependencies, no network) reads the 10 scrambled
3×3×3 cubes from `/input/<id>/cube.txt` (each a 54-letter facelet string,
Kociemba order, faces U, R, F, D, L, B) and writes a move string that solves
each one to `/output/<id>/solution.txt` (moves separated by whitespace, in
the half-turn metric: U, U2 and U' each count one move).

## How it beats the baseline

The house baseline is make.fun's own two-phase 1.0.0 (Herbert Kociemba's
two-phase algorithm as cubejs 1.3.2 implements it). It stops at the FIRST
solution of at most 22 moves — about 21–22 moves per cube, score 564,967
on the practice set, in ~2 seconds. It leaves ~58 seconds of the 60-second
wall budget unused.

This entry uses the same two-phase algorithm (`twophase.mjs`, MIT — see
`NOTICE`) but keeps searching for SHORTER solutions within a fixed node
budget of 30,000,000 search nodes per cube, keeping the shortest found.
A guaranteed fallback (the first solution, exactly the baseline's call) is
found first, so every cube always has a valid solving solution. Every
solution is validated by re-applying it to the scrambled cube and
confirming it is solved before it is written.

Practice-set result: **score 662,198** (10/10 solved, average 19.5 moves,
range 16–21), vs the baseline's 564,967 (average 21.8 moves) — a beat of
97,231 points. Total runtime ~16 s for the whole set, well under the 60 s
wall. Deterministic: the search counts nodes, never the wall clock, so two
runs produce byte-identical output (verified).

## How to run it

```sh
MAKEFUN_INPUT_DIR=<input dir> MAKEFUN_OUTPUT_DIR=<output dir> node main.ts
```

Outside a container the two environment variables stand in for `/input`
and `/output`. Run the unit tests with:

```sh
node --test tests/test.mjs
```

## Files

- `main.ts` — the entry: reads the cubes, solves each one, validates the
  solution, writes the answers.
- `cube.mjs` — the cubie model (cubejs 1.3.2, MIT): facelet parsing,
  legality, the 18 moves, applying a move list.
- `twophase.mjs` — Kociemba's two-phase solver (cubejs 1.3.2, MIT):
  coordinates, move and pruning tables, the node-counted search.
- `tests/test.mjs` — unit tests (parser, legality, move engine,
  coordinates/tables, fast solver, improvement, validator).
- `NOTICE` — upstream licence and copyright for `cube.mjs`/`twophase.mjs`.

## License

MIT — see `LICENSE`.
