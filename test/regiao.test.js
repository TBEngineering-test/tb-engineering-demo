"use strict";
const { test } = require("node:test");
const assert = require("node:assert");
const { calcularFrete, mensagemFrete } = require("../src/frete.js");

const base = { valorCentavos: 5000, pesoGramas: 800 };

// Região que a missão manda aceitar: a recusa CONHECIDA ("região desconhecida") vira falha de asserção; qualquer outra
// exceção (erro de tipo, módulo, etc.) não é capturada aqui e continua sendo erro, não "falha por asserção".
function aceita(fn, pedido) {
  assert.doesNotThrow(() => fn(pedido), /região desconhecida/, "região válida recusada: " + JSON.stringify(pedido.regiao));
  return fn(pedido);
}

test("região com espaços nas pontas vale como a canônica, nas duas funções", () => {
  const canon = { ...base, regiao: "sul" };
  const p = { ...base, regiao: " Sul " };
  assert.strictEqual(aceita(calcularFrete, p), 1800);
  assert.strictEqual(aceita(calcularFrete, p), calcularFrete(canon));
  assert.strictEqual(aceita(mensagemFrete, p), mensagemFrete(canon));
});

test("região em maiúsculas vale como a canônica, nas duas funções", () => {
  const canon = { ...base, regiao: "sudeste" };
  const p = { ...base, regiao: "SUDESTE" };
  assert.strictEqual(aceita(calcularFrete, p), 1500);
  assert.strictEqual(aceita(calcularFrete, p), calcularFrete(canon));
  assert.strictEqual(aceita(mensagemFrete, p), mensagemFrete(canon));
});

test("região composta (centro-oeste) também normaliza", () => {
  const p = { ...base, regiao: "\t Centro-Oeste\n" };
  assert.strictEqual(aceita(calcularFrete, p), 2400);
  assert.strictEqual(aceita(mensagemFrete, p), mensagemFrete({ ...base, regiao: "centro-oeste" }));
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

test("a mensagem de região desconhecida mostra o valor recebido, não o normalizado", () => {
  for (const regiao of [" LUA ", "lua", "toString", "TOSTRING", "", "   "]) {
    for (const fn of [calcularFrete, mensagemFrete]) {
      assert.throws(
        () => fn({ ...base, regiao }),
        { name: "RangeError", message: "região desconhecida: " + JSON.stringify(regiao) },
        JSON.stringify(regiao),
      );
    }
  }
});

test("toString, TOSTRING e lua continuam RangeError", () => {
  for (const regiao of ["toString", "TOSTRING", " toString ", "lua", "", "   "]) {
    for (const fn of [calcularFrete, mensagemFrete]) {
      assert.throws(() => fn({ ...base, regiao }), RangeError, regiao);
    }
  }
});
