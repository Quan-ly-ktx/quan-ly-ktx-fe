import test from "node:test";
import assert from "node:assert/strict";
import {
  technicianService,
  mockTechnicianService,
} from "../services/technicianService.ts";
import type {
  TechnicianResponse,
  CreateTechnicianRequest,
} from "../types/technician.ts";

test("technicianService defines CRUD methods for staff accounts", () => {
  assert.equal(typeof technicianService.getTechnicians, "function");
  assert.equal(typeof technicianService.createTechnician, "function");
  assert.equal(typeof technicianService.getTechnician, "function");
  assert.equal(typeof technicianService.updateTechnician, "function");
  assert.equal(typeof technicianService.toggleStatus, "function");
});

test("mockTechnicianService performs CRUD and status toggle in memory", async () => {
  // 1. Get initial technicians
  const initial = await mockTechnicianService.getTechnicians();
  const list = Array.isArray(initial) ? initial : initial.content;
  assert.ok(list.length >= 2);
  const first = list[0];
  assert.ok(first.fullName);

  // 2. Create technician
  const newTech: CreateTechnicianRequest = {
    fullName: "Test Tech",
    email: `test.tech.${Date.now()}@ktxhub.vn`,
    phone: "0999888777",
    password: "Password123!",
  };
  const created = await mockTechnicianService.createTechnician(newTech);
  assert.equal(created.fullName, newTech.fullName);
  assert.equal(created.email, newTech.email);
  assert.equal(created.active, true);

  // 3. Get single technician
  const fetched = await mockTechnicianService.getTechnician(created.id);
  assert.equal(fetched.id, created.id);
  assert.equal(fetched.email, newTech.email);

  // 4. Update technician
  const updated = await mockTechnicianService.updateTechnician(created.id, {
    fullName: "Test Updated",
    email: created.email!,
    phone: "0999888999",
  });
  assert.equal(updated.fullName, "Test Updated");
  assert.equal(updated.phone, "0999888999");

  // 5. Toggle status
  const toggled = await mockTechnicianService.toggleStatus(created.id, false);
  assert.equal(toggled.active, false);

  // 6. Test filtering
  const filteredActive = await mockTechnicianService.getTechnicians({
    active: true,
  });
  const activeList = Array.isArray(filteredActive)
    ? filteredActive
    : filteredActive.content;
  assert.ok(activeList.every((t) => t.active));

  const searched = await mockTechnicianService.getTechnicians({
    search: "Test Updated",
  });
  const searchList = Array.isArray(searched) ? searched : searched.content;
  assert.ok(searchList.some((t) => t.id === created.id));
});
