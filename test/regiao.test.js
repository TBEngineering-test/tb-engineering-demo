"use strict";
const { test } = require("node:test");
const assert = require("node:assert");
const { calcularFrete, mensagemFrete } = require("../src/frete.js");

const base = { valorCentavos: 5000, pesoGramas: 800 };

test("região com espaços nas pontas vale como a canônica, nas duas funções", () => {
  const canon = { ...base, regiao: "sul" };
  const p = { ...base, regiao: " Sul " };
  assert.strictEqual(calcularFrete(p), 1800);
  assert.strictEqual(calcularFrete(p), calcularFrete(canon));
  assert.strictEqual(mensagemFrete(p), mensagemFrete(canon));
});

test("região em maiúsculas vale como a canônica, nas duas funções", () => {
  const canon = { ...base, regiao: "sudeste" };
  const p = { ...base, regiao: "SUDESTE" };
  assert.strictEqual(calcularFrete(p), 1500);
  assert.strictEqual(calcularFrete(p), calcularFrete(canon));
  assert.strictEqual(mensagemFrete(p), mensagemFrete(canon));
});

test("região composta (centro-oeste) também normaliza", () => {
  assert.strictEqual(calcularFrete({ ...base, regiao: "\t Centro-Oeste\n" }), 2400);
});

test("região que não é texto é RangeError, nunca TypeError", () => {
  for (const regiao of [1, null, undefined, {}, [], Symbol("x"), true]) {
    for (const fn of [calcularFrete, mensagemFrete]) {
      assert.throws(() => fn({ ...base, regiao }), RangeError, String(typeof regiao));
    }
  }
  for (const fn of [calcularFrete, mensagemFrete]) {
    assert.throws(() => fn({ ...base }), RangeError, "ausente");
  }
});

test("toString, TOSTRING e lua continuam RangeError", () => {
  for (const regiao of ["toString", "TOSTRING", " toString ", "lua", "", "   "]) {
    for (const fn of [calcularFrete, mensagemFrete]) {
      assert.throws(() => fn({ ...base, regiao }), RangeError, regiao);
    }
  }
});
