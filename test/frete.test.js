"use strict";
const { test } = require("node:test");
const assert = require("node:assert");
const { calcularFrete, mensagemFrete } = require("../src/frete.js");

test("sudeste, até 1 kg, abaixo do limite: tarifa base", () => {
  assert.strictEqual(calcularFrete({ valorCentavos: 5000, regiao: "sudeste", pesoGramas: 800 }), 1500);
});

test("cada quilo ou fração acima do primeiro soma a tarifa extra", () => {
  assert.strictEqual(calcularFrete({ valorCentavos: 5000, regiao: "sul", pesoGramas: 2001 }), 1800 + 2 * 450);
});

test("bem acima do limite: frete grátis e a mensagem diz isso", () => {
  const p = { valorCentavos: 35000, regiao: "norte", pesoGramas: 500 };
  assert.strictEqual(calcularFrete(p), 0);
  assert.strictEqual(mensagemFrete(p), "Frete grátis");
});

test("abaixo do limite: a mensagem diz quanto falta", () => {
  assert.strictEqual(mensagemFrete({ valorCentavos: 15050, regiao: "sudeste", pesoGramas: 500 }), "Faltam R$ 49,50 para frete grátis");
});
