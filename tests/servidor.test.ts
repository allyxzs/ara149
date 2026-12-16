// servidor.test.ts — API JSON em 127.0.0.1, porta efêmera.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor, PORTA_PADRAO } from "../src/servidor.ts";

let servidor: Server;
let base: string;

async function chamar(caminho: string, metodo = "GET", corpo?: unknown) {
  const r = await fetch(`${base}${caminho}`, {
    method: metodo,
    headers: { "content-type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  return { status: r.status, dados: (await r.json().catch(() => ({}))) as Record<string, any> };
}

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("porta padrão é 1490", () => {
  assert.equal(PORTA_PADRAO, 1490);
});

test("GET / serve o rótulo-herói sem CDN", async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /ARA 149/);
  assert.match(html, /Informação nutricional/);
  assert.match(html, /não é plano alimentar/);
  assert.doesNotMatch(html, /https?:\/\/(?!127\.0\.0\.1)/);
});

test("health, demo e mitos", async () => {
  const health = await chamar("/api/health");
  assert.equal(health.status, 200);
  assert.deepEqual(health.dados, { ok: true, agente: "ara149", porta: 1490 });
  const demo = await chamar("/api/demo");
  assert.equal(demo.dados.rotulo.pontos, 46);
  assert.equal(demo.dados.prato.pontos, 85);
  const mitos = await chamar("/api/mitos");
  assert.equal(mitos.dados.length, 6);
});

test("POST /api/analisar com prato e quiz; erro dá 400", async () => {
  const ok = await chamar("/api/analisar", "POST", {
    prato: { vegetais_pct: 50, proteina_pct: 25, graos_pct: 25, extras_pct: 0 },
    quiz: [false, false, false, false, true, false],
  });
  assert.equal(ok.status, 200);
  assert.equal(ok.dados.prato.pontos, 100);
  assert.equal(ok.dados.quiz.acertos, 6);
  const erro = await chamar("/api/analisar", "POST", {
    prato: { vegetais_pct: 1, proteina_pct: 1, graos_pct: 1, extras_pct: 1 },
  });
  assert.equal(erro.status, 400);
  const nada = await chamar("/nada");
  assert.equal(nada.status, 404);
});
