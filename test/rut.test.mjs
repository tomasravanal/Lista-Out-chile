import test from "node:test";
import assert from "node:assert";
import { normalizarRut, dvCorrecto, formatearRut } from "../lib/rut.js";

test("normaliza RUT con puntos, guion y k minúscula", () => {
  assert.equal(normalizarRut("23.067.065-k"), "23067065K");
  assert.equal(normalizarRut(" 12345678-5 "), "123456785");
});
test("dígito verificador", () => {
  assert.equal(dvCorrecto("123456785"), true);
  assert.equal(dvCorrecto("123456789"), false);
});
test("formato", () => assert.equal(formatearRut("23067065K"), "23.067.065-K"));
