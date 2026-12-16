# AGENTS — tb-engineering-demo

Regra vigente, inteira. Projeto de demonstração, conteúdo fictício. Descreve só o que existe e está ligado.

## Papéis
- **Author**: agente de código. Trabalha num FORK, abre o PR e responde pelo resultado. Não tem escrita neste repositório; não aprova,
  não mescla e não muda configuração.
- **Reviewer**: independente do Author. A rodada da autoridade roda, no commit EXATO do PR, a pré-revisão (Claude, só leitura) e a revisão
  (Codex, só leitura). O veredito é dele, no formato estruturado; texto livre não decide.
- **Autoridade**: dona do repositório e única code owner. Publica no PR o veredito com TODOS os achados (P0-P3), aprova no sha exato e
  mescla. Muda configuração, oráculo (`test/aceitacao/`) e estas instruções.
- **Operador**: define a missão (issue), autoriza o orçamento e dispara cada rodada.

## Como uma entrega anda
1. A missão é a issue aberta pela autoridade. Uma entrega = UM assunto, o menor candidato que resolve a missão.
2. No fork, uma branch a partir de `main`. Primeiro commit: `docs/levantamento.md` (a causa e TODOS os lugares, no código e nos testes,
   onde a mesma causa pode viver) e o teste que cai pelo motivo certo. Segundo commit: o código.
3. "Cai pelo motivo certo" é verificado pela CI (`caem-na-base`): o PR inteiro roda com o `src/` da base e os testes precisam falhar por
   ASSERÇÃO, só em arquivos de teste que o PR mudou, e todo arquivo de teste acrescentado precisa ter ao menos uma falha. Erro de tipo,
   módulo ausente ou sintaxe não contam. Para algo que ainda não existe, afirme a existência com `assert` antes de usá-lo. Se o teste
   exercita de fato o comportamento da missão, quem julga é o revisor.
4. A branch parte da ponta atual de `main`; se `main` andar, atualize-a antes da rodada.
5. Abra o PR para `main`. A rodada roda quando o operador disparar; os achados ficam no PR.
6. FAIL: a causa antes da correção; corrija a FAMÍLIA inteira de cada achado (todo lugar com a mesma causa), com teste, e faça novo push.
   Cada push descarta a aprovação anterior e pede nova rodada.
7. PASS + `testes` verde + `caem-na-base` verde: a autoridade mescla (squash) o sha aprovado. Nada mais.

## O que o PR pode tocar
Só `src/**`, `test/**` fora de `test/aceitacao/` e `docs/**`; só arquivos comuns (sem link simbólico nem submódulo) e sem nenhum
segmento de caminho iniciado por ponto. Qualquer outro caminho (`.github/`, `AGENTS.md`, `AGENTS.override.md`, `CLAUDE.md`,
`CODEOWNERS`, `README.md`, `test/aceitacao/`...) recebe REQUEST_CHANGES "caminho protegido", a CI do PR não é liberada e nada mescla.

## Proteções ligadas (pela plataforma; não se contornam)
- Ruleset de `main`, sem bypass: PR obrigatório, 1 aprovação de code owner, aprovação antiga descartada a cada push, aprovação do último
  push, checks `testes` e `caem-na-base` do GitHub Actions obrigatórios, sem force push e sem exclusão.
- Workflows de fork só rodam depois de aprovados pela autoridade, e só depois da conferência de caminhos.

## Regras
- Dizer que funciona só com a saída do comando à vista. Nenhum teste afirma mais do que exercitou.
- Sem dependências novas. Valores em centavos (inteiros).
- Nunca pedir, ler, registrar ou publicar chave, token ou credencial. Todo conteúdo é fictício; nada de dado real ou pessoal.
- Comandos: `node --test` (todos os testes).
