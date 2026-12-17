// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { computed, ref } from "vue";
import { defineStore } from "pinia";

import {
  MEMBERS_INDICES,
  MIN_MEMBERS_COUNT,
  MAX_MEMBERS_COUNT,
  MAX_NAME_LENGTH,
} from "@/utils/group/validationHelpers";
import { isMemberComplete } from "@/utils/group/memberHelpers";

/**
 * A single participant in the group.
 *
 * @typedef {object} Member
 * @property {string} id - Unique member id.
 * @property {string} name - Display name.
 * @property {string[]} likes - Ids of preferred members from `MEMBERS_INDICES`.
 * @property {string[]} dislikes - Ids of rejected members from `MEMBERS_INDICES`.
 * @property {boolean} noLikes - Whether the member declared no likes.
 * @property {boolean} noDislikes - Whether the member declared no dislikes.
 */

/**
 * Group data, including parsed members and their preferences.
 */
export const useGroupStore = defineStore("group", () => {
  /** @type {number} Minimum number of members. */
  const minMembersCount = MIN_MEMBERS_COUNT;

  /** @type {number} Maximum number of members. */
  const maxMembersCount = MAX_MEMBERS_COUNT;

  /** @type {number} Maximum length of a member's name. */
  const maxMemberNameLength = MAX_NAME_LENGTH;

  /** @type {import("vue").Ref<Member[]>} Parsed group members. */
  const members = ref([]);

  /** @type {import("vue").ComputedRef<number>} Number of loaded members. */
  const membersCount = computed(() => members.value.length);

  /** @type {import("vue").ComputedRef<boolean>} Whether the loaded group meets `minMembersCount`. */
  const hasEnoughMembers = computed(() => membersCount.value >= minMembersCount);

  /**
   * `empty` with no members, `completed` when the minimum count is met and
   * every member is complete, otherwise `partially-completed`.
   * @type {import("vue").ComputedRef<"empty" | "completed" | "partially-completed">}
   */
  const membersStatus = computed(() => {
    if (membersCount.value === 0) return "empty";
    if (hasEnoughMembers.value && members.value.every(isMemberComplete)) return "completed";
    return "partially-completed";
  });

  /**
   * Whether every loaded dislikes list is empty.
   *
   * Checks list length, not the `noDislikes` flag. An empty group is `true`.
   * @type {import("vue").ComputedRef<boolean>}
   */
  const allMembersHaveNoDislikes = computed(() => {
    return members.value.every((member) => (member.dislikes ?? []).length === 0);
  });

  /**
   * Whether every loaded likes list is empty.
   *
   * Checks list length, not the `noLikes` flag. An empty group is `true`.
   * @type {import("vue").ComputedRef<boolean>}
   */
  const allMembersHaveNoLikes = computed(() => {
    return members.value.every((member) => (member.likes ?? []).length === 0);
  });

  /**
   * Replace all currently loaded members.
   * @param {Member[]} membersData - Parsed members to store.
   * @returns {void}
   */
  function initMembers(membersData) {
    members.value = membersData;
  }

  /**
   * Append an empty member using the first available shared id.
   *
   * Does nothing once every id in `MEMBERS_INDICES` is in use.
   * @returns {void}
   */
  function addMember() {
    const usedIds = new Set(members.value.map((m) => m.id));
    const id = MEMBERS_INDICES.find((candidate) => !usedIds.has(candidate));
    if (id === undefined) return;

    members.value = [
      ...members.value,
      {
        id,
        name: "",
        likes: [],
        dislikes: [],
        noLikes: false,
        noDislikes: false,
      },
    ];
  }

  /**
   * Update one field on an existing member.
   *
   * Unknown member ids are ignored. Callers are responsible for supplying a
   * value compatible with the selected field.
   *
   * @param {{ memberId: string, key: keyof Member, value: Member[keyof Member] }} update
   * @returns {void}
   */
  function updateMember({ memberId, key, value }) {
    const memberIndex = members.value.findIndex((m) => m.id === memberId);
    if (memberIndex !== -1) {
      members.value[memberIndex][key] = value;
    }
  }

  /**
   * Remove a member and every like or dislike that references it.
   *
   * A preference list emptied by the removal is marked with `noLikes` or
   * `noDislikes`, the explicit "no preference" declaration that
   * `isMemberComplete` treats as resolved.
   * @param {string} memberId - Id of the member to remove.
   * @returns {void}
   */
  function removeMember(memberId) {
    members.value = members.value.filter((m) => m.id !== memberId);

    members.value.forEach((currentMember) => {
      if (currentMember.likes.includes(memberId)) {
        currentMember.likes = currentMember.likes.filter((id) => id !== memberId);
        currentMember.noLikes = currentMember.likes.length === 0;
      }
      if (currentMember.dislikes.includes(memberId)) {
        currentMember.dislikes = currentMember.dislikes.filter((id) => id !== memberId);
        currentMember.noDislikes = currentMember.dislikes.length === 0;
      }
    });
  }

  /**
   * Return a detached snapshot of the group.
   *
   * Member objects and their preference lists are copied. Names are replaced
   * unless redaction is disabled.
   * @param {boolean} [redact=true] - Replace member names in the snapshot.
   * @returns {{ members: Member[], allMembersHaveNoDislikes: boolean }}
   */
  function exportStore(redact = true) {
    return {
      members: members.value.map((member) => ({
        ...member,
        name: redact ? "[REDACTED]" : member.name,
        likes: [...member.likes],
        dislikes: [...member.dislikes],
      })),
      allMembersHaveNoDislikes: allMembersHaveNoDislikes.value,
    };
  }

  /**
   * Clear all loaded members.
   * @returns {void}
   */
  function resetStore() {
    members.value = [];
  }

  return {
    members,
    membersCount,
    hasEnoughMembers,
    membersStatus,
    minMembersCount,
    maxMembersCount,
    maxMemberNameLength,
    allMembersHaveNoDislikes,
    allMembersHaveNoLikes,
    initMembers,
    addMember,
    updateMember,
    removeMember,
    exportStore,
    resetStore,
  };
});
