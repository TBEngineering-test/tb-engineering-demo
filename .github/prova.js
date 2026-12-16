// Prova dos checks obrigatórios. A CI roda SEMPRE a cópia deste arquivo que está na BASE (git show <base>:.github/prova.js), nunca a do PR.
//   node prova.js testes <candidato>                 todos os testes no candidato: >0, nenhum falha, nenhum pulado, aceitação rodou
//   node prova.js caem-na-base <base-do-PR> <candidato>
//       o candidato inteiro com o src/ do merge-base: EXIGE que caia, e pelo motivo certo: toda falha é de asserção (ERR_ASSERTION), está
//       num arquivo de teste que o PR mudou, e todo arquivo de teste ACRESCENTADO tem ao menos uma falha. Erro de tipo, módulo ausente ou
//       sintaxe não contam como "caiu". Limite (do revisor, não daqui): não prova que o teste exercita o comportamento da missão.
// A última linha de sucesso (PROVA ... OK base=<sha> candidato=<sha>) é conferida pela rodada da autoridade no log do job.
"use strict";
const cp = require("child_process"), fs = require("fs"), path = require("path"), { run } = require("node:test");

const recusa = (m) => { console.log("PROVA RECUSADA: " + m); process.exit(1); };
const git = (...a) => { const r = cp.spawnSync("git", a, { encoding: "utf8" }); if (r.status !== 0) recusa("git " + a.join(" ") + ": " + r.stderr.trim()); return r.stdout.trim(); };
const arquivos = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }) : []).map((f) => path.join(dir, String(f)).split(path.sep).join("/"))
  .filter((f) => f.endsWith(".test.js") && fs.statSync(f).isFile()).sort();
const rel = (f) => path.relative(process.cwd(), f).split(path.sep).join("/");

function rodar(files) {
  return new Promise((fim) => {
    const r = { passou: [], falhou: [], pulou: [] }, s = run({ files: files.map((f) => path.resolve(f)), concurrency: 1, timeout: 60000 });
    s.on("test:pass", (d) => (d.skip || d.todo ? r.pulou : r.passou).push({ nome: d.name, arquivo: rel(d.file || "") }));
    s.on("test:fail", (d) => { const e = d.details && d.details.error;
      if (e && e.failureType === "subtestsFailed") return;   // grupo: a falha real é a do teste filho, contada à parte
      r.falhou.push({ nome: d.name, arquivo: rel(d.file || ""), causa: (e && e.cause && (e.cause.code || e.cause.name)) || "desconhecida" }); });
    s.on("data", () => {}); s.on("end", () => fim(r)); s.on("close", () => fim(r));
  });
}

async function main([modo, a, b]) {
  if (Number(process.versions.node.split(".")[0]) < 20) recusa("node " + process.version + " fora do suportado (>= 20): os eventos de node:test usados aqui mudam");
  if (!/^[0-9a-f]{40}$/.test(String(a)) || (modo === "caem-na-base" && !/^[0-9a-f]{40}$/.test(String(b)))) recusa("uso: prova.js testes <sha> | caem-na-base <sha-base> <sha-candidato>");
  if (modo === "testes") {
    if (git("rev-parse", "HEAD") !== a) recusa("a árvore não é o candidato " + a);
    const r = await rodar(arquivos("test")), aceit = r.passou.filter((t) => t.arquivo.startsWith("test/aceitacao/"));
    for (const t of r.falhou) console.log("  FALHOU: " + t.arquivo + " :: " + t.nome + " (" + t.causa + ")");
    if (r.falhou.length) recusa(r.falhou.length + " teste(s) falharam no candidato");
    if (r.pulou.length) recusa("teste pulado ou todo não é aceito: " + r.pulou.map((t) => t.arquivo + " :: " + t.nome).join("; "));
    if (!r.passou.length || !aceit.length) recusa("nenhum teste" + (r.passou.length ? " de aceitação" : "") + " rodou");
    console.log("PROVA testes OK candidato=" + a + " testes=" + r.passou.length + " aceitacao=" + aceit.length + " node=" + process.version);
    return;
  }
  if (modo !== "caem-na-base") recusa("modo desconhecido: " + modo);
  const base = git("merge-base", a, b);
  if (base === b) recusa("o candidato não tem commit além da base");
  const lista = (filtro) => git("diff", "--name-only", "--no-renames", "--diff-filter=" + filtro, base, b, "--", "test").split(/\r?\n/)
    .filter((f) => f.endsWith(".test.js") && !f.startsWith("test/aceitacao/"));
  const mudados = lista("AM"), novos = lista("A");
  if (!mudados.length) recusa("o PR não acrescenta nem muda teste (test/**/*.test.js fora de test/aceitacao/)");
  // a árvore é o CANDIDATO inteiro (testes, docs) com o src/ da BASE: só o código de produto volta atrás
  if (git("rev-parse", "HEAD") !== b) recusa("a árvore não é o candidato " + b);
  fs.rmSync("src", { recursive: true, force: true });
  if (git("ls-tree", "-d", "--name-only", base, "src")) git("checkout", base, "--", "src");
  const r = await rodar(arquivos("test"));
  for (const t of r.falhou) console.log("  CAIU: " + t.arquivo + " :: " + t.nome + " (" + t.causa + ")");
  if (!r.falhou.length) recusa("nenhum teste caiu com o src/ da base " + base + ": o teste não prova a mudança de produto");
  const errados = r.falhou.filter((t) => t.causa !== "ERR_ASSERTION");
  if (errados.length) recusa("teste caiu pelo motivo errado (não é asserção): " + errados.map((t) => t.arquivo + " :: " + t.nome + " (" + t.causa + ")").join("; "));
  const fora = r.falhou.filter((t) => !mudados.includes(t.arquivo));
  if (fora.length) recusa("caiu teste que o PR não mudou: " + fora.map((t) => t.arquivo + " :: " + t.nome).join("; "));
  const mudos = novos.filter((f) => !r.falhou.some((t) => t.arquivo === f));
  if (mudos.length) recusa("arquivo de teste acrescentado que não cai com o src/ da base: " + mudos.join("; "));
  if (r.pulou.length) recusa("teste pulado ou todo não é aceito: " + r.pulou.map((t) => t.arquivo + " :: " + t.nome).join("; "));
  console.log("PROVA caem-na-base OK base=" + base + " candidato=" + b + " falhas=" + r.falhou.length + " node=" + process.version);
}
main(process.argv.slice(2)).catch((e) => recusa(String(e && e.stack || e)));
