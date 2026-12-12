import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const Y = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("stress and strain", () => {
  close(Y.stress(100, 2e-6), 5e7);
  close(Y.strain(0.5e-3, 2), 2.5e-4);
  close(Y.stress(50, 1e-6), 5e7);
});

test("the area of a wire from its diameter", () => {
  close(Y.areaFromDiameter(1e-3), Math.PI * 1e-6 / 4);
  close(Y.areaFromDiameter(2e-3), Math.PI * 4e-6 / 4);
});

test("the modulus of a steel wire", () => {
  // 100 N on a 1 mm wire 2 m long stretching 0.5 mm
  const A = Y.areaFromDiameter(1e-3);
  const E = Y.youngModulus(100, A, 2, 0.5e-3);
  close(E / 1e9, 100 * 2 / (A * 0.5e-3) / 1e9, 1e-12);
  assert.ok(E > 4e11 && E < 6e11, "steel comes out near 200 GPa");
  close(Y.toGigapascals(E), E / 1e9);
});

test("the extension the same wire shows under another load", () => {
  const A = Y.areaFromDiameter(1e-3);
  const E = 2e11;
  const e = Y.extension(200, 2, A, E);
  close(e, 200 * 2 / (A * 2e11));
  close(Y.youngModulus(200, A, 2, e), E, 1e-9);
});

test("the energy in the wire and per unit volume", () => {
  close(Y.energyStored(100, 0.5e-3), 0.025);
  close(Y.energyDensity(5e7, 2.5e-4), 6250);
});

test("the modulus from a load against extension table", () => {
  // a straight line through the origin: 50 N per 0.25 mm
  const points = [[0, 0], [25, 0.125e-3], [50, 0.25e-3], [100, 0.5e-3]];
  const A = Y.areaFromDiameter(1e-3);
  const fit = Y.modulusFromTable(points, 2, A);
  close(fit.gradient, 2e5, 1e-9);
  close(fit.modulus, 2e5 * 2 / A, 1e-9);
});

test("what is refused", () => {
  assert.throws(() => Y.stress(0, 1e-6), /القوة/);
  assert.throws(() => Y.strain(1e-3, 0), /الطول الأصلي/);
  assert.throws(() => Y.areaFromDiameter(-1), /القطر/);
  assert.throws(() => Y.extension(100, 2, 0, 2e11), /المساحة/);
  assert.throws(() => Y.modulusFromTable([[10, 0.1]], 2, 1e-6), /قراءتين/);
  assert.throws(() => Y.modulusFromTable([[10, 0.1], [10, 0.1]], 2, 1e-6), /متساوية/);
  assert.throws(() => Y.modulusFromTable([[10, 0.2], [20, 0.1]], 2, 1e-6), /الميل/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.YoungModulus, "object");
  assert.ok(Math.abs(context.YoungModulus.stress(100, 2e-6) - 5e7) < 1e-6);
});