import test from "node:test";
import assert from "node:assert/strict";
import * as Types from "../types/index.ts";
import type {
  Role,
  RoomRecord,
  TenantRecord,
  Invoice,
  Ticket,
  Priority,
  TechnicianResponse,
} from "../types/index.ts";

test("src/types exports all core domain interfaces and constants", () => {
  assert.ok(Types !== undefined, "Types module must be resolvable");
  assert.ok(Array.isArray(Types.ROLES), "ROLES must be exported as an array");
  assert.ok(Array.isArray(Types.PRIORITIES), "PRIORITIES must be exported as an array");
  const role: Role = "tenant";
  const priority: Priority = "Khẩn cấp";
  assert.equal(role, "tenant");
  assert.equal(priority, "Khẩn cấp");
});

test("Technician domain types validate correctly", () => {
  const tech: TechnicianResponse = {
    id: "tech-1",
    fullName: "Võ Văn Thịnh",
    email: "thinh.vv@ktxhub.vn",
    phone: "0908 112 245",
    active: true,
  };
  assert.equal(tech.id, "tech-1");
  assert.equal(tech.active, true);
});
