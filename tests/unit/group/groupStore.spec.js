// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";

import { useGroupStore } from "@/stores/group";

/**
 * Build a member whose preference lists are empty unless overridden.
 * Flags default to `false` so tests can show they do not drive the computed.
 * @param {Partial<{ id: string, name: string, likes: string[], dislikes: string[], noLikes: boolean, noDislikes: boolean }>} [overrides]
 */
function member(overrides = {}) {
  return {
    id: "A",
    name: "Alice",
    likes: [],
    dislikes: [],
    noLikes: false,
    noDislikes: false,
    ...overrides,
  };
}

describe("useGroupStore allMembersHaveNoLikes", () => {
  beforeEach(() => setActivePinia(createPinia()));

  it("is true when the group is empty", () => {
    expect(useGroupStore().allMembersHaveNoLikes).toBe(true);
  });

  it("is true when every likes list is empty, even if noLikes is false", () => {
    const store = useGroupStore();
    store.initMembers([
      member({ id: "A", noLikes: false }),
      member({ id: "B", name: "Bob", noLikes: false }),
    ]);

    expect(store.allMembersHaveNoLikes).toBe(true);
  });

  it("is false when any member has a like, even if noLikes is true", () => {
    const store = useGroupStore();
    store.initMembers([
      member({ id: "A", likes: ["B"], noLikes: true }),
      member({ id: "B", name: "Bob", likes: [], noLikes: true }),
    ]);

    expect(store.allMembersHaveNoLikes).toBe(false);
  });

  it("treats a missing likes list as empty", () => {
    const store = useGroupStore();
    store.initMembers([member({ likes: undefined })]);

    expect(store.allMembersHaveNoLikes).toBe(true);
  });

  it("is independent of dislikes", () => {
    const store = useGroupStore();
    store.initMembers([member({ likes: [], dislikes: ["B"] })]);

    expect(store.allMembersHaveNoLikes).toBe(true);
    expect(store.allMembersHaveNoDislikes).toBe(false);
  });

  it("updates when likes are replaced, removed, or the store is reset", () => {
    const store = useGroupStore();
    store.initMembers([
      member({ id: "A", likes: ["B"] }),
      member({ id: "B", name: "Bob", likes: ["A"] }),
    ]);
    expect(store.allMembersHaveNoLikes).toBe(false);

    store.updateMember({ memberId: "A", key: "likes", value: [] });
    expect(store.allMembersHaveNoLikes).toBe(false);

    store.removeMember("A");
    expect(store.members).toHaveLength(1);
    expect(store.members[0].likes).toEqual([]);
    expect(store.allMembersHaveNoLikes).toBe(true);

    store.addMember();
    expect(store.allMembersHaveNoLikes).toBe(true);

    store.updateMember({ memberId: store.members[1].id, key: "likes", value: ["B"] });
    expect(store.allMembersHaveNoLikes).toBe(false);

    store.resetStore();
    expect(store.allMembersHaveNoLikes).toBe(true);
  });
});
