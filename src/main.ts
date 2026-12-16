// main.ts — CLI do ARA 149 Nutrição Essencial.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { graficoSvg } from "./grafico.ts";
import { analisarCaso, demo, ErroNutricao, MITOS, VERSAO } from "./nutricao.ts";
import type { CasoEntrada } from "./nutricao.ts";
import { servir } from "./servidor.ts";

const AJUDA = `ARA 149 Nutrição Essencial — rótulos, grupos alimentares e mitos comuns.

Uso: ara149 <comando> [opções]

Comandos:
  demo                          demonstração offline (rótulo fictício fixo)
  mitos                         lista as afirmações do quiz (JSON)
  analisar ARQUIVO.json         rótulo + prato + quiz de um caso
  grafico [ARQUIVO]             gera assets/grafico.svg (ou o caminho dado)
  serve [--porta N]             interface web em 127.0.0.1:1490
  --version / --help

Conteúdo educacional: não substitui nutricionista. Nada sai da máquina.
`;

function main(argv: string[]): number {
  const comando = argv[0] ?? "--help";
  const resto = argv.slice(1);
  try {
    switch (comando) {
      case "help":
      case "-h":
      case "--help":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "version":
        console.log(`ara149 ${VERSAO}`);
        return 0;
      case "demo":
        console.log(JSON.stringify(demo(), null, 2));
        return 0;
      case "mitos":
        console.log(JSON.stringify(MITOS.map((m) => m.afirmacao), null, 2));
        return 0;
      case "analisar": {
        if (!resto[0]) throw new ErroNutricao("informe o arquivo .json do caso");
        const caso = JSON.parse(readFileSync(resto[0], "utf8")) as CasoEntrada;
        console.log(JSON.stringify(analisarCaso(caso), null, 2));
        return 0;
      }
      case "grafico": {
        const destino = resto[0] ?? "assets/grafico.svg";
        mkdirSync(dirname(destino) || ".", { recursive: true });
        writeFileSync(destino, graficoSvg());
        console.log(`gráfico em ${destino}`);
        return 0;
      }
      case "serve": {
        const i = resto.indexOf("--porta");
        const porta = i >= 0 ? Number(resto[i + 1]) : 1490;
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
        return 2;
    }
  } catch (e) {
    console.error(`erro: ${e instanceof Error ? e.message : e}`);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
