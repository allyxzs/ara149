// grafico.ts — SVG determinístico: %VD por porção do rótulo da demo.
import { demo } from "./nutricao.ts";

export function graficoSvg(): string {
  const d = demo();
  const linhas = d.rotulo.linhas;
  const altura = 130 + 44 * linhas.length;
  const cores = ["#a3e635", "#facc15", "#ff3b30", "#2dd4bf", "#fb923c", "#f87171", "#84cc16", "#38bdf8"];
  const partes = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${altura}" viewBox="0 0 760 ${altura}" font-family="Verdana, sans-serif">`,
    `<rect width="760" height="${altura}" fill="#0a1f0d"/>`,
    `<text x="40" y="46" font-size="23" fill="#f0ffe6">ARA 149 — Nutrição Essencial</text>`,
    `<text x="40" y="72" font-size="14" fill="#8fce7a">demo: ${d.rotulo.nome} · % do valor diário por porção de ${d.rotulo.porcao_g} g</text>`,
  ];
  let y = 104;
  linhas.forEach((linha, i) => {
    const largura = Math.round(linha.pct_vd_porcao * 16);
    partes.push(
      `<text x="40" y="${y + 16}" font-size="13" fill="#dff5d2">${linha.nutriente}</text>`,
      `<rect x="40" y="${y + 22}" width="${largura}" height="14" rx="7" fill="${cores[i % cores.length]}"/><text x="${52 + largura}" y="${y + 34}" font-size="14" fill="#bef264">${linha.pct_vd_porcao}% VD</text>`,
    );
    y += 44;
  });
  partes.push(
    `<text x="40" y="${altura - 16}" font-size="12" fill="#5d8a52">educacional, não substitui nutricionista · 127.0.0.1:1490</text>`,
    "</svg>",
  );
  return partes.join("\n") + "\n";
}
