"use strict";
// Oráculo da AUTORIDADE: o contrato que nenhuma entrega pode quebrar. Só a autoridade muda esta pasta (a rodada recusa PR que a toque).
const { test } = require("node:test");
const assert = require("node:assert");
const { calcularFrete, mensagemFrete } = require("../../src/frete.js");

test("aceitação: entrada inválida é recusada, nunca vira frete", () => {
  for (const p of [
    { valorCentavos: -1, regiao: "sul", pesoGramas: 100 },
    { valorCentavos: 10.5, regiao: "sul", pesoGramas: 100 },
    { valorCentavos: 1000, regiao: "lua", pesoGramas: 100 },
    { valorCentavos: 1000, regiao: "toString", pesoGramas: 100 },
    { valorCentavos: 1000, regiao: "sul", pesoGramas: 0 },
  ]) {
    assert.throws(() => calcularFrete(p), RangeError, JSON.stringify(p));
    assert.throws(() => mensagemFrete(p), RangeError, JSON.stringify(p));
  }
});

test("aceitação: toda região conhecida tem tarifa positiva abaixo do limite", () => {
  for (const regiao of ["norte", "nordeste", "centro-oeste", "sudeste", "sul"]) {
    assert.ok(calcularFrete({ valorCentavos: 100, regiao, pesoGramas: 1000 }) > 0, regiao);
  }
});
