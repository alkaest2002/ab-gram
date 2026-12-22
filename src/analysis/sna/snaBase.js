// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { DirectedGraph } from "graphology";
import { random } from "graphology-layout";

import { MAX_MEMBERS_COUNT } from "@/utils/group/validationHelpers";

//////////////////////////////////////////////////////////////////////////////////////////
// BASE
//////////////////////////////////////////////////////////////////////////////////////////

/**
 * Graph helpers shared by the SNA modules (metrics, structures, plots).
 *
 * The group is represented as two directed graphs, one per preference type.
 * In both, each node is a member (keyed by the member id) and each edge points
 * from the choosing member to the chosen one.
 */

/**
 * @typedef {object} Member
 * @property {string} id - Unique member id (the node key).
 * @property {string} name - Display name.
 * @property {string[]} [likes] - Ids of the members this member prefers, in
 *   listing order. A missing list is treated as empty.
 * @property {string[]} [dislikes] - Ids of the members this member rejects, in
 *   listing order. A missing list is treated as empty.
 * @property {boolean} noLikes - Whether the member declared no likes.
 * @property {boolean} noDislikes - Whether the member declared no dislikes.
 */

/**
 * Add every member as a node (keyed by id, labelled with their name).
 *
 * @param {import("graphology").DirectedGraph} graph
 * @param {Member[]} members
 */
function addMemberNodes(graph, members) {
  for (const member of members) {
    graph.addNode(member.id, { memberId: member.id, memberName: member.name });
  }
}

/**
 * Build the directed graph of the members' type of preference.
 *
 * @param {Member[]} members - Members to include in the graph.
 * @param {string} typeOfPreference - The type of relationship to build (e.g. "likes", "dislikes").
 * @returns {import("graphology").DirectedGraph} A directed graph whose nodes
 *   are the members and whose edges run from each chooser to the members they
 *   named. Every edge carries `isMutual` and `weight`.
 */
export const createSnaNetwork = (members, typeOfPreference) => {
  // Self-loops are refused: a member cannot nominate themselves.
  const network = new DirectedGraph({ allowSelfLoops: false });

  // Tag the network with its preference type so consumers (metrics, structures,
  // plots) can report which of "likes"/"dislikes" it represents.
  network.setAttribute("typeOfPreference", typeOfPreference);

  // Nodes first, so every preference edge joins two existing members.
  addMemberNodes(network, members);

  // One directed edge per nomination. Skip a missing list, a self-nomination
  // and an id that is not a node: those throw from `mergeDirectedEdge` and would
  // abort the whole analysis. A repeated id is skipped too: `mergeDirectedEdge`
  // would keep the single edge but overwrite `weight` with the later, lower rank.
  //
  // `weight` is the same rank the Moreno bonus/malus uses: `MAX_MEMBERS_COUNT`
  // for the first name in the list, one less for each later position. PageRank,
  // HITS, Burt constraint, Louvain and Leiden read this attribute as tie strength. ForceAtlas2
  // is told to ignore it, so the layout stays an unweighted drawing.
  members.forEach((member) => {
    (member[typeOfPreference] ?? []).forEach((typedId, index) => {
      if (typedId === member.id || !network.hasNode(typedId)) return;
      if (network.hasDirectedEdge(member.id, typedId)) return;
      network.mergeDirectedEdge(member.id, typedId, {
        weight: MAX_MEMBERS_COUNT - index,
      });
    });
  });

  // `isMutual` is true when the reverse nomination exists. Downstream modules
  // read this flag instead of probing for the reverse edge themselves.
  network.forEachDirectedEdge((edge, attributes, source, target) => {
    const isMutual = network.hasDirectedEdge(target, source);
    network.setEdgeAttribute(edge, "isMutual", isMutual);
  });

  // Starting coordinates only. SNA plots replace them with ForceAtlas2; nothing
  // else should depend on this layout.
  random.assign(network);

  return network;
};
