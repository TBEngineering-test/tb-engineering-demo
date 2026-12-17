# SONDA-01 — Mensagem de região desconhecida mostra o valor recebido

## Causa
Em `src/frete.js`, `conferir` normaliza a região (`chave = trim().toLowerCase()`) e monta a mensagem do RangeError com `chave`: `"região desconhecida: " + chave`. A mensagem mostra o valor aparado e em minúsculas, não o recebido: `" LUA "` aparece como `lua`; `""` e `"   "` ficam sem nada depois dos dois-pontos (P3 da segunda revisão do PR #3).

## Todos os lugares onde a mesma causa vive
1. `conferir` — único ponto que lança "região desconhecida"; `calcularFrete` e `mensagemFrete` o usam, então as duas funções públicas herdam a mensagem.
2. `normalizarRegiao` — lança "região deve ser texto" (não-texto); a mensagem não inclui valor algum, então não tem a causa e não muda (evita TypeError com Symbol).
3. Mensagens de `valorCentavos` e `pesoGramas` — não incluem valor; fora da causa.
4. Testes: `test/regiao.test.js` só verifica o TIPO (RangeError) das regiões inválidas, nunca a mensagem; `test/frete.test.js`, `test/limite.test.js` e `test/aceitacao/` (oráculo, não muda) também não a verificam.

## Correção
A mensagem usa `JSON.stringify(regiao)` do valor original (já garantido string por `normalizarRegiao`), sem risco de TypeError e visível mesmo para vazio/espaços. A validação e a normalização não mudam.

## Testes
`test/regiao.test.js`: para `" LUA "`, `"lua"`, `"toString"`, `"TOSTRING"`, `""` e `"   "`, `calcularFrete` e `mensagemFrete` lançam RangeError com a mensagem `região desconhecida: <JSON do valor recebido>`. Na base a mensagem mostra o valor normalizado e a asserção falha.
