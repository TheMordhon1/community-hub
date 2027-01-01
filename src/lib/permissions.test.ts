// @ts-expect-error Node's test-runner declarations are excluded from the browser app typecheck.
import { describe, it } from "node:test";
// @ts-expect-error Node's test-runner declarations are excluded from the browser app typecheck.
import assert from "node:assert/strict";
import {
  filterAccessibleMenus,
  hasActionPermission,
  hasMenuPermission,
  isCoreTitle,
  isLeadershipTitle,
} from "./permissions";

describe("active-period delegated permissions", () => {
  it("recognizes core permanent titles and leadership titles", () => {
    assert.equal(isCoreTitle("ketua"), true);
    assert.equal(isCoreTitle("wakil_ketua"), true);
    assert.equal(isCoreTitle("bendahara"), true);
    assert.equal(isCoreTitle("sekretaris"), true);
    assert.equal(isCoreTitle("menteri_humas"), false);
    assert.equal(isCoreTitle(null), false);

    assert.equal(isLeadershipTitle("ketua"), true);
    assert.equal(isLeadershipTitle("wakil_ketua"), true);
    assert.equal(isLeadershipTitle("bendahara"), false);
    assert.equal(isLeadershipTitle(null), false);
  });

  it("admins always have every action and menu permission", () => {
    assert.equal(hasActionPermission(true, [], "finance.manage"), true);
    assert.equal(hasMenuPermission(true, [], "menu-1"), true);
  });

  it("non-admin users only get explicitly delegated actions and menus", () => {
    assert.equal(
      hasActionPermission(false, ["events.manage", "polls.manage"], "events.manage"),
      true,
    );
    assert.equal(
      hasActionPermission(false, ["events.manage", "polls.manage"], "finance.manage"),
      false,
    );
    assert.equal(hasMenuPermission(false, ["menu-2"], "menu-2"), true);
    assert.equal(hasMenuPermission(false, ["menu-2"], "menu-1"), false);
  });

  it("filterAccessibleMenus filters delegated menus, protects /admin/access, and honors extraAllowedUrls", () => {
    const menus = [
      { id: "m-finance", url: "/finance" },
      { id: "m-titles", url: "/admin/titles" },
      { id: "m-access", url: "/admin/access" },
    ];

    assert.deepEqual(
      filterAccessibleMenus(menus, true, []).map((m) => m.id),
      ["m-finance", "m-titles", "m-access"],
    );

    assert.deepEqual(
      filterAccessibleMenus(menus, false, ["m-finance", "m-access"]).map((m) => m.id),
      ["m-finance"],
    );

    assert.deepEqual(
      filterAccessibleMenus(
        menus,
        false,
        ["m-finance"],
        new Set(["/admin/titles", "/admin/access"]),
      ).map((m) => m.id),
      ["m-finance", "m-titles", "m-access"],
    );
  });
});
