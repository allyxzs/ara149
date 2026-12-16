// cli.test.ts — comandos pelo lançador bin/ara149.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(raiz, "bin", "ara149");

function rodar(...args: string[]): string {
  return execFileSync(bin, args, { cwd: raiz, encoding: "utf8" });
}

test("--version e demo", () => {
  assert.match(rodar("--version"), /ara149 1\.0\.0/);
  const d = JSON.parse(rodar("demo"));
  assert.equal(d.rotulo.pontos, 46);
  assert.equal(d.simulacao_local, true);
});

test("analisar o exemplo e listar mitos", () => {
  const d = JSON.parse(rodar("analisar", "exemplo/caso.json"));
  assert.equal(d.prato.pontos, 100);
  assert.equal(d.quiz.acertos, 6);
  assert.deepEqual(d.rotulo.lupa_frontal, []);
  assert.equal(JSON.parse(rodar("mitos")).length, 6);
});
