const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calcularFrete, mensagemFrete } = require('../src/frete.js');

const pedido = {
  valorCentavos: 20000,
  regiao: 'sudeste',
  pesoGramas: 500
};

test('Pedido de R$ 200 tem frete gratis', () => {
  assert.equal(calcularFrete(pedido), 0);
});

test('Pedido de R$ 200 informa frete gratis', () => {
  assert.equal(mensagemFrete(pedido), 'Frete grátis');
});
