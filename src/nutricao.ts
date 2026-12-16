// nutricao.ts — núcleo do ARA 149 Nutrição Essencial.
// Rótulos, grupos alimentares e mitos comuns, em linguagem simples.
// Conteúdo educacional: não é plano alimentar nem substitui
// nutricionista. Valores diários de referência (VD) e limites da
// lupa frontal seguem as regras gerais brasileiras de rotulagem.

export const VERSAO = "1.0.0";
export const PORTA_PADRAO = 1490;
export const RESSALVA =
  "Conteúdo educacional: não é plano alimentar nem substitui " +
  "nutricionista. Em caso de condição de saúde, procure orientação " +
  "profissional.";

export class ErroNutricao extends Error {}

export interface Nutrientes {
  energia_kcal: number;
  carboidratos_g: number;
  acucares_adicionados_g: number;
  proteinas_g: number;
  gorduras_totais_g: number;
  gorduras_saturadas_g: number;
  fibra_g: number;
  sodio_mg: number;
}

export interface RotuloEntrada {
  nome: string;
  tipo: "solido" | "liquido";
  porcao_g: number; // gramas (sólido) ou ml (líquido) por porção
  nutrientes_por_porcao: Nutrientes;
}

// Valores diários de referência usuais no rótulo brasileiro.
export const VD: Record<keyof Nutrientes, number> = {
  energia_kcal: 2000,
  carboidratos_g: 300,
  acucares_adicionados_g: 50,
  proteinas_g: 75,
  gorduras_totais_g: 55,
  gorduras_saturadas_g: 22,
  fibra_g: 25,
  sodio_mg: 2000,
};

const ROTULOS_NUTRIENTES: Record<keyof Nutrientes, string> = {
  energia_kcal: "Energia (kcal)",
  carboidratos_g: "Carboidratos (g)",
  acucares_adicionados_g: "Açúcares adicionados (g)",
  proteinas_g: "Proteínas (g)",
  gorduras_totais_g: "Gorduras totais (g)",
  gorduras_saturadas_g: "Gorduras saturadas (g)",
  fibra_g: "Fibra alimentar (g)",
  sodio_mg: "Sódio (mg)",
};

// Limites da lupa frontal por 100 g (sólido) / 100 ml (líquido).
const LUPA = {
  solido: { acucares_adicionados_g: 15, gorduras_saturadas_g: 6, sodio_mg: 600 },
  liquido: { acucares_adicionados_g: 7.5, gorduras_saturadas_g: 3, sodio_mg: 300 },
} as const;

const arred = (x: number, casas = 1): number =>
  Math.round(x * 10 ** casas) / 10 ** casas;

function numero(valor: unknown, campo: string): number {
  if (typeof valor !== "number" || !Number.isFinite(valor) || valor < 0) {
    throw new ErroNutricao(`campo ${campo} precisa ser número ≥ 0`);
  }
  return valor;
}

export interface LinhaRotulo {
  nutriente: string;
  por_porcao: number;
  por_100: number;
  pct_vd_porcao: number;
  leitura: "baixo" | "moderado" | "alto";
}

export interface AnaliseRotulo {
  nome: string;
  tipo: string;
  porcao_g: number;
  linhas: LinhaRotulo[];
  lupa_frontal: string[];
  pontos: number; // 0–100, leitura educacional simplificada
  veredito: string;
  dicas: string[];
}

export function analisarRotulo(entrada: RotuloEntrada): AnaliseRotulo {
  if (!entrada || typeof entrada.nome !== "string" || !entrada.nome.trim()) {
    throw new ErroNutricao("informe o nome do alimento (fictício ou real)");
  }
  if (entrada.tipo !== "solido" && entrada.tipo !== "liquido") {
    throw new ErroNutricao('tipo deve ser "solido" ou "liquido"');
  }
  const porcao = numero(entrada.porcao_g, "porcao_g");
  if (porcao === 0) throw new ErroNutricao("porcao_g precisa ser maior que zero");
  const nutrientes = entrada.nutrientes_por_porcao ?? ({} as Nutrientes);

  const linhas: LinhaRotulo[] = (
    Object.keys(VD) as (keyof Nutrientes)[]
  ).map((chave) => {
    const porPorcao = numero(nutrientes[chave], chave);
    const pctVd = arred((porPorcao / VD[chave]) * 100);
    return {
      nutriente: ROTULOS_NUTRIENTES[chave],
      por_porcao: porPorcao,
      por_100: arred((porPorcao / porcao) * 100),
      pct_vd_porcao: pctVd,
      leitura: pctVd >= 20 ? "alto" : pctVd >= 5 ? "moderado" : "baixo",
    };
  });

  const por100 = (chave: keyof Nutrientes): number =>
    (numero(nutrientes[chave], chave) / porcao) * 100;
  const limites = LUPA[entrada.tipo];
  const lupa: string[] = [];
  if (por100("acucares_adicionados_g") >= limites.acucares_adicionados_g) {
    lupa.push("alto em açúcar adicionado");
  }
  if (por100("gorduras_saturadas_g") >= limites.gorduras_saturadas_g) {
    lupa.push("alto em gordura saturada");
  }
  if (por100("sodio_mg") >= limites.sodio_mg) {
    lupa.push("alto em sódio");
  }

  // Pontuação educacional simplificada e transparente.
  let pontos = 100 - lupa.length * 18;
  const fibraPct = (numero(nutrientes.fibra_g, "fibra_g") / VD.fibra_g) * 100;
  if (fibraPct >= 10) pontos += 8;
  else if (fibraPct < 2) pontos -= 6;
  const proteinaPct =
    (numero(nutrientes.proteinas_g, "proteinas_g") / VD.proteinas_g) * 100;
  if (proteinaPct >= 10) pontos += 6;
  pontos = Math.max(0, Math.min(100, Math.round(pontos)));

  const dicas: string[] = [
    "Compare produtos pela coluna “por 100 g/ml”, não só pela porção: porções pequenas escondem concentrações altas.",
    "Ingredientes vêm em ordem decrescente: açúcar ou gordura logo no início é sinal de alerta.",
  ];
  if (lupa.length > 0) {
    dicas.push(
      `A lupa frontal acenderia: ${lupa.join(", ")}. Vale como consumo ocasional, não como base da rotina.`,
    );
  }
  if (fibraPct < 5) {
    dicas.push("Pouca fibra por porção: combine com frutas, feijões ou grãos integrais ao longo do dia.");
  }

  return {
    nome: entrada.nome,
    tipo: entrada.tipo,
    porcao_g: porcao,
    linhas,
    lupa_frontal: lupa,
    pontos,
    veredito:
      pontos >= 75
        ? "rótulo amigável para o dia a dia"
        : pontos >= 50
          ? "ok com moderação e olho na porção"
          : "consumo ocasional: concentra açúcar, gordura ou sódio",
    dicas,
  };
}

// ---------- prato equilibrado ----------

export interface PratoEntrada {
  vegetais_pct: number;
  proteina_pct: number;
  graos_pct: number;
  extras_pct: number; // frituras, molhos gordurosos, doces
}

export const PRATO_IDEAL: PratoEntrada = {
  vegetais_pct: 50,
  proteina_pct: 25,
  graos_pct: 25,
  extras_pct: 0,
};

export function montarPrato(prato: PratoEntrada) {
  const partes: [string, number, number][] = [
    ["vegetais e frutas", numero(prato.vegetais_pct, "vegetais_pct"), 50],
    ["proteína (feijões, ovos, carnes, laticínios)", numero(prato.proteina_pct, "proteina_pct"), 25],
    ["grãos e tubérculos (arroz, batata, massas, pães)", numero(prato.graos_pct, "graos_pct"), 25],
    ["extras (frituras, molhos, doces)", numero(prato.extras_pct, "extras_pct"), 0],
  ];
  const soma = partes.reduce((s, [, v]) => s + v, 0);
  if (Math.abs(soma - 100) > 0.5) {
    throw new ErroNutricao(`as partes do prato somam ${arred(soma)}%, precisam somar 100%`);
  }
  const desvio = partes.reduce((s, [, v, ideal]) => s + Math.abs(v - ideal), 0);
  const pontos = Math.max(0, Math.round(100 - desvio / 2));
  const dicas = partes
    .filter(([, v, ideal]) => Math.abs(v - ideal) >= 10)
    .map(([nome, v, ideal]) =>
      v < ideal
        ? `Aumente ${nome}: hoje ${v}% do prato, referência ${ideal}%.`
        : `Reduza ${nome}: hoje ${v}% do prato, referência ${ideal}%.`,
    );
  if (dicas.length === 0) dicas.push("Prato bem perto da referência 50/25/25. Varie as cores ao longo da semana.");
  return {
    pontos,
    referencia: "metade vegetais/frutas, um quarto proteína, um quarto grãos/tubérculos",
    partes: partes.map(([nome, valor, ideal]) => ({ nome, pct: valor, ideal_pct: ideal })),
    dicas,
  };
}

// ---------- mitos comuns ----------

export interface Mito {
  afirmacao: string;
  eh_verdade: boolean;
  explicacao: string;
}

export const MITOS: Mito[] = [
  {
    afirmacao: "Comer carboidrato à noite engorda mais que de dia.",
    eh_verdade: false,
    explicacao: "O que pesa é o total do dia e o padrão da rotina, não o relógio. Arroz e feijão no jantar cabem numa alimentação equilibrada.",
  },
  {
    afirmacao: "Alimento “integral” no nome é sempre rico em fibra.",
    eh_verdade: false,
    explicacao: "Confira a fibra no rótulo: alguns “integrais” têm pouca fibra. Compare a linha de fibra por 100 g.",
  },
  {
    afirmacao: "Fruta tem açúcar, então deve ser evitada como doce.",
    eh_verdade: false,
    explicacao: "A fruta inteira traz fibra, água e micronutrientes junto; é bem diferente de açúcar adicionado em ultraprocessados.",
  },
  {
    afirmacao: "Beber água junto da refeição “dilui” a digestão e faz mal.",
    eh_verdade: false,
    explicacao: "Um copo de água na refeição é normal para a maioria das pessoas; o desconforto costuma vir do excesso de volume, não da água.",
  },
  {
    afirmacao: "A lista de ingredientes vem em ordem decrescente de quantidade.",
    eh_verdade: true,
    explicacao: "Verdade: o primeiro ingrediente é o que mais tem no produto. Açúcar no topo é sinal de alerta.",
  },
  {
    afirmacao: "Produtos “zero açúcar” são automaticamente saudáveis.",
    eh_verdade: false,
    explicacao: "Podem continuar altos em gordura saturada, sódio e aditivos. Leia o rótulo inteiro, não só a chamada da frente.",
  },
];

export function avaliarQuiz(respostas: boolean[]) {
  if (!Array.isArray(respostas) || respostas.length !== MITOS.length) {
    throw new ErroNutricao(`responda ${MITOS.length} afirmações (true = verdade, false = mito)`);
  }
  const detalhes = MITOS.map((mito, i) => ({
    afirmacao: mito.afirmacao,
    sua_resposta: respostas[i] ? "verdade" : "mito",
    correta: respostas[i] === mito.eh_verdade,
    explicacao: mito.explicacao,
  }));
  const acertos = detalhes.filter((d) => d.correta).length;
  return { acertos, total: MITOS.length, detalhes };
}

// ---------- caso completo e demo ----------

export interface CasoEntrada {
  rotulo: RotuloEntrada;
  prato: PratoEntrada;
  quiz: boolean[];
}

export function analisarCaso(caso: CasoEntrada) {
  if (!caso || typeof caso !== "object") {
    throw new ErroNutricao("a entrada precisa ser um objeto JSON");
  }
  return {
    agente: "ara149",
    rotulo: analisarRotulo(caso.rotulo),
    prato: montarPrato(caso.prato),
    quiz: avaliarQuiz(caso.quiz),
    ressalva: RESSALVA,
  };
}

export const CASO_DEMO: CasoEntrada = {
  rotulo: {
    nome: "Biscoito recheado fictício",
    tipo: "solido",
    porcao_g: 30,
    nutrientes_por_porcao: {
      energia_kcal: 140,
      carboidratos_g: 21,
      acucares_adicionados_g: 12,
      proteinas_g: 1.5,
      gorduras_totais_g: 6,
      gorduras_saturadas_g: 3,
      fibra_g: 0.5,
      sodio_mg: 180,
    },
  },
  prato: { vegetais_pct: 40, proteina_pct: 30, graos_pct: 20, extras_pct: 10 },
  quiz: [false, false, true, false, true, false],
};

export function demo() {
  return { ...analisarCaso(CASO_DEMO), simulacao_local: true };
}
