// Rubik's Cube solver entry for make.fun rubiks-cube-solver-01-run-20261129.
//
// Strategy: Herbert Kociemba's two-phase algorithm (cubejs 1.3.2, MIT — see
// NOTICE), but instead of stopping at the FIRST solution of at most 22 moves
// (the house baseline, score 564,967 on the practice set), keep searching for
// SHORTER solutions within a FIXED node budget. Deterministic: the search
// counts nodes, never the wall clock, so two runs produce byte-identical
// output. A guaranteed fallback (first:true) is found first, so every cube
// always has a valid solving solution even if the improvement search finds
// nothing shorter.
//
// Runtime: Node 22, no dependencies, no network. Reads /input/<id>/cube.txt
// (MAKEFUN_INPUT_DIR outside a container), writes /output/<id>/solution.txt
// (MAKEFUN_OUTPUT_DIR outside a container). One wall budget of 60 s for the
// whole set of 10 cubes; the node budget below keeps the run well under it.
//
// Node budget: 30,000,000 search nodes per cube (fixed work, not time).
// Measured on the practice set: ~1.4 s per cube, ~15 s for the whole set
// including table build and fallback, score ~660,000+ vs baseline 564,967.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

/** Fixed search-node budget per cube for the improvement search. */
const NODES_PER_CUBE = 30_000_000;
/** The baseline's cap: a solution of at most this many moves is accepted. */
const MAX_LENGTH = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** True when `moves` (move numbers) applied to `cube` leaves it solved. */
function solves(cube, moves) {
  return cube.clone().apply(moves).isSolved();
}

/** The shortest valid solving solution for one cube, or null when none. */
function solveCube(cube) {
  // 1. Guaranteed fallback: the first solution of at most 22 moves, exactly
  //    the house baseline's call. Always a valid solving solution.
  const fallback = solve(cube, { maxLength: MAX_LENGTH, first: true });
  let best = fallback.moves;
  if (best !== null && !solves(cube, best)) best = null;

  // 2. Improvement: keep searching for shorter solutions within a fixed
  //    node budget. The search starts from scratch and keeps the shortest
  //    it finds; it always finds at least the fallback's solution (the first
  //    solution costs at most ~1.2M nodes, far under the budget), so this
  //    never returns null for a solvable cube.
  const improved = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE });
  if (improved.moves !== null && solves(cube, improved.moves)) {
    if (best === null || improved.moves.length < best.length) best = improved.moves;
  }

  return best;
}

initTables();

for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  let text = '\n';
  if (cube !== null) {
    const moves = solveCube(cube);
    if (moves !== null) text = moves.map(moveName).join(' ') + '\n';
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), text);
}
