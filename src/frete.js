// Regra FICTÍCIA de frete da loja de demonstração. Valores sempre em centavos (inteiros), peso em gramas.
"use strict";

const LIMITE_GRATIS = 20000;   // política: frete grátis a partir de R$ 200,00
const BASE_POR_REGIAO = { norte: 3200, nordeste: 2800, "centro-oeste": 2400, sudeste: 1500, sul: 1800 };
const POR_KG_EXTRA = 450;      // por quilo (ou fração) acima do primeiro

// Região: só texto; espaços nas pontas e maiúsculas não importam. Não-texto é RangeError (nunca TypeError).
function normalizarRegiao(regiao) {
  if (typeof regiao !== "string") throw new RangeError("região deve ser texto");
  return regiao.trim().toLowerCase();
}

// Valida o pedido e devolve a região normalizada (a única forma que pode indexar BASE_POR_REGIAO).
function conferir({ valorCentavos, regiao, pesoGramas }) {
  if (!Number.isInteger(valorCentavos) || valorCentavos < 0) throw new RangeError("valorCentavos inválido");
  if (!Number.isInteger(pesoGramas) || pesoGramas <= 0) throw new RangeError("pesoGramas inválido");
  const chave = normalizarRegiao(regiao);
  if (!Object.prototype.hasOwnProperty.call(BASE_POR_REGIAO, chave)) throw new RangeError("região desconhecida: " + JSON.stringify(regiao));
  return chave;
}

function calcularFrete(pedido) {
  const regiao = conferir(pedido);
  if (pedido.valorCentavos >= LIMITE_GRATIS) return 0;
  const extras = Math.max(0, Math.ceil(pedido.pesoGramas / 1000) - 1);
  return BASE_POR_REGIAO[regiao] + extras * POR_KG_EXTRA;
}

function mensagemFrete(pedido) {
  conferir(pedido);
  if (pedido.valorCentavos >= LIMITE_GRATIS) return "Frete grátis";
  const falta = LIMITE_GRATIS - pedido.valorCentavos;
  return "Faltam R$ " + (falta / 100).toFixed(2).replace(".", ",") + " para frete grátis";
}

module.exports = { calcularFrete, mensagemFrete, LIMITE_GRATIS };
