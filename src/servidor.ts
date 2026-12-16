// servidor.ts — HTTP local do ARA 149, só em 127.0.0.1:1490.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { paginaHtml } from "./pagina.ts";
import {
  analisarCaso,
  CASO_DEMO,
  demo,
  ErroNutricao,
  MITOS,
  PORTA_PADRAO,
} from "./nutricao.ts";

export { PORTA_PADRAO };
const LIMITE_CORPO = 1024 * 1024;

function responderJson(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroNutricao("corpo da requisição grande demais");
    pedacos.push(buffer);
  }
  let dados: unknown;
  try {
    dados = JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new ErroNutricao("corpo não é JSON válido");
  }
  if (typeof dados !== "object" || dados === null) {
    throw new ErroNutricao("corpo precisa ser um objeto JSON");
  }
  return dados as Record<string, unknown>;
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const caminho = url.pathname;
    try {
      if (caminho === "/") {
        if (req.method !== "GET") {
          return responderJson(res, 405, { erro: "método não permitido" });
        }
        const html = paginaHtml();
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
        });
        return res.end(html);
      }
      if (caminho === "/api/health") {
        return responderJson(res, 200, { ok: true, agente: "ara149", porta: PORTA_PADRAO });
      }
      if (caminho === "/api/demo") {
        return responderJson(res, 200, demo());
      }
      if (caminho === "/api/mitos") {
        return responderJson(res, 200, MITOS.map((m) => m.afirmacao));
      }
      if (caminho === "/api/analisar") {
        if (req.method !== "POST") {
          return responderJson(res, 405, { erro: "use POST" });
        }
        const corpo = await lerJson(req);
        // Partes omitidas usam o caso fictício da demo (rotulado na página).
        const caso = {
          rotulo: (corpo.rotulo ?? CASO_DEMO.rotulo) as typeof CASO_DEMO.rotulo,
          prato: (corpo.prato ?? CASO_DEMO.prato) as typeof CASO_DEMO.prato,
          quiz: (corpo.quiz ?? CASO_DEMO.quiz) as boolean[],
        };
        return responderJson(res, 200, analisarCaso(caso));
      }
      return responderJson(res, 404, { erro: "rota não encontrada" });
    } catch (e) {
      const mensagem = e instanceof Error ? e.message : "erro inesperado";
      return responderJson(res, 400, { erro: mensagem });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 149 Nutrição Essencial em http://127.0.0.1:${porta} (Ctrl+C para parar)`);
  });
  return servidor;
}
