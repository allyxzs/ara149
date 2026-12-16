// nutricao.test.ts — rótulo, prato, quiz e demo com valores conferidos.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analisarRotulo,
  avaliarQuiz,
  CASO_DEMO,
  demo,
  ErroNutricao,
  montarPrato,
} from "../src/nutricao.ts";
import { graficoSvg } from "../src/grafico.ts";

test("demo: três lupas, 46 pontos, prato 85, quiz 5/6", () => {
  const d = demo();
  assert.equal(d.simulacao_local, true);
  assert.deepEqual(d.rotulo.lupa_frontal, [
    "alto em açúcar adicionado",
    "alto em gordura saturada",
    "alto em sódio",
  ]);
  assert.equal(d.rotulo.pontos, 46);
  assert.match(d.rotulo.veredito, /consumo ocasional/);
  const acucar = d.rotulo.linhas.find((l) => l.nutriente.startsWith("Açúcares"));
  assert.equal(acucar?.por_100, 40);
  assert.equal(acucar?.pct_vd_porcao, 24);
  assert.equal(acucar?.leitura, "alto");
  assert.equal(d.prato.pontos, 85);
  assert.equal(d.quiz.acertos, 5);
  assert.equal(d.quiz.total, 6);
  assert.match(d.ressalva, /não é plano alimentar/);
  assert.deepEqual(demo(), demo());
});

test("rótulo amigável sem lupa ganha pontos de fibra e proteína", () => {
  const r = analisarRotulo({
    nome: "Feijão cozido fictício",
    tipo: "solido",
    porcao_g: 100,
    nutrientes_por_porcao: {
      energia_kcal: 90, carboidratos_g: 14, acucares_adicionados_g: 0,
      proteinas_g: 6, gorduras_totais_g: 0.5, gorduras_saturadas_g: 0.1,
      fibra_g: 8, sodio_mg: 5,
    },
  });
  assert.deepEqual(r.lupa_frontal, []);
  assert.equal(r.pontos, 100); // 100 + 8 fibra + 6 proteína, teto 100
  assert.match(r.veredito, /amigável/);
});

test("lupa de líquido usa limites menores", () => {
  const r = analisarRotulo({
    nome: "Refrigerante fictício",
    tipo: "liquido",
    porcao_g: 350,
    nutrientes_por_porcao: {
      energia_kcal: 150, carboidratos_g: 37, acucares_adicionados_g: 37,
      proteinas_g: 0, gorduras_totais_g: 0, gorduras_saturadas_g: 0,
      fibra_g: 0, sodio_mg: 20,
    },
  });
  // 37 g / 350 ml ≈ 10,6 g por 100 ml ≥ 7,5 → lupa de açúcar
  assert.deepEqual(r.lupa_frontal, ["alto em açúcar adicionado"]);
});

test("validações do rótulo, prato e quiz", () => {
  assert.throws(
    () => analisarRotulo({ ...CASO_DEMO.rotulo, porcao_g: 0 }),
    ErroNutricao,
  );
  assert.throws(
    () => montarPrato({ vegetais_pct: 10, proteina_pct: 10, graos_pct: 10, extras_pct: 10 }),
    /somam 40%/,
  );
  assert.throws(() => avaliarQuiz([true]), /6 afirmações/);
});

test("prato ideal marca 100 e prato só de extras marca baixo", () => {
  assert.equal(
    montarPrato({ vegetais_pct: 50, proteina_pct: 25, graos_pct: 25, extras_pct: 0 }).pontos,
    100,
  );
  const ruim = montarPrato({ vegetais_pct: 0, proteina_pct: 0, graos_pct: 0, extras_pct: 100 });
  assert.equal(ruim.pontos, 0);
  assert.ok(ruim.dicas.length >= 3);
});

test("gráfico determinístico com %VD da demo", () => {
  const g = graficoSvg();
  assert.equal(g, graficoSvg());
  assert.match(g, /24% VD/);
  assert.match(g, /não substitui nutricionista/);
});
