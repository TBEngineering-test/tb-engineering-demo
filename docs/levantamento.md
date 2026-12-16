# DEMO-02 — Região aceita maiúsculas e espaços nas pontas

## Causa
`conferir` em `src/frete.js` compara a região CRUA com as chaves de `BASE_POR_REGIAO` (`hasOwnProperty`). " Sul " e "SUDESTE" não são chaves, então viram RangeError.

## Todos os lugares onde a mesma causa vive
Qualquer uso de `pedido.regiao` sem normalização:
1. `conferir` (validação) — chamada por `calcularFrete` e por `mensagemFrete`; portanto as duas funções públicas recusam.
2. `calcularFrete` — `BASE_POR_REGIAO[pedido.regiao]` indexa pela região crua. Se só a validação fosse corrigida, " Sul " passaria em `conferir` e a tarifa sairia `undefined` (NaN).
3. A mensagem de erro `"região desconhecida: " + regiao` concatena o valor cru; com valor não-texto (ex.: Symbol) lançaria TypeError em vez de RangeError.
4. `mensagemFrete` não usa a região além de `conferir`; fica coberta pela correção de (1).

Nos testes: `test/frete.test.js` e `test/limite.test.js` só usam regiões minúsculas e sem espaços (nenhum cobre a forma não normalizada); `test/aceitacao/` é o oráculo e não muda.

## Correção
Uma única função `normalizarRegiao`: não-texto => RangeError (nunca TypeError); texto => `trim().toLowerCase()`. `conferir` devolve a região normalizada e `calcularFrete` usa esse valor para a tarifa. "tostring" e "lua" continuam fora de `BASE_POR_REGIAO` (RangeError).

## Testes
`test/regiao.test.js`: maiúsculas e espaços nas duas funções (mesmo resultado que a forma canônica), não-texto => RangeError, "toString"/"TOSTRING"/"lua" => RangeError.
