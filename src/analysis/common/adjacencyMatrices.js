// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import * as np from "numpy-ts";

/**
 * Build a square adjacency matrix for a preference type [either likes or dislikes].
 *
 * Rows and columns follow the order of `members`, so `matrix[i][j]` is `1`
 * when `members[i]` chose `members[j]` for the given preference and `0`
 * otherwise.
 *
 * Formally, entry `(i, j)` is
 *
 *   $$ a_{ij} = \begin{cases} 1 & \text{if member } i \text{ chose member } j \\ 0 & \text{otherwise} \end{cases} $$
 *
 * A missing preference list, an id that is not in `members` and a
 * self-nomination are dropped (as in `createSnaNetwork`), so the diagonal is
 * always `0`.
 *
 * @param {import("../sna/snaBase.js").Member[]} members
 * @param {"likes" | "dislikes"} preference
 * @returns {import("numpy-ts").NDArray} A `members.length` x `members.length`
 *   adjacency matrix.
 * @throws {Error} When `preference` is neither `"likes"` nor `"dislikes"`.
 */
export const createAdjacencyMatrix = (members, preference) => {
  if (preference !== "likes" && preference !== "dislikes") {
    throw new Error(`Unknown preference "${String(preference)}". Expected "likes" or "dislikes".`);
  }

  // Index the roster once so each choice is placed in O(1), not by scanning
  // the member list again.
  const indexById = new Map(members.map((member, index) => [member.id, index]));

  // Create the adjacency matrix initialized to 0.
  const size = members.length;
  const matrix = np.zeros([size, size], "float64");

  // Flat row-major indices of every choice. A missing list, an unknown
  // id and a self-nomination are dropped, matching `createSnaNetwork`.
  const flatChoices = members.flatMap((member, i) =>
    (member[preference] ?? [])
      .map((id) => indexById.get(id))
      .filter((index) => index !== undefined && index !== i)
      .map((index) => i * size + index),
  );

  // Set the chosen indices to 1 at the corresponding positions.
  np.put(matrix, flatChoices, [1]);

  return matrix;
};

/**
 * Build both adjacency matrices (likes and dislikes) for a set of members.
 *
 * `adjLikes` captures who likes whom, while `adjDislikes` captures who dislikes whom.
 *
 * @param {import("../sna/snaBase.js").Member[]} members
 * @returns {{ adjLikes: import("numpy-ts").NDArray, adjDislikes: import("numpy-ts").NDArray }}
 *   The likes matrix as `adjLikes` and the dislikes matrix as `adjDislikes`.
 */
export const createAdjacencyMatrices = (members) => {
  const adjLikes = createAdjacencyMatrix(members, "likes");
  const adjDislikes = createAdjacencyMatrix(members, "dislikes");
  return {
    adjLikes,
    adjDislikes,
  };
};

/**
 * Member ids in the order they occupy the rows/columns of an adjacency matrix.
 *
 * Row `i` belongs to the member whose id sits at position `i` in this array.
 *
 * @param {import("../sna/snaBase.js").Member[]} members
 * @returns {string[]} Member ids aligned with the matrix row order.
 */
export const getMemberIndices = (members) => members.map((member) => member.id);
