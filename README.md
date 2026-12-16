# ARA 149 — Nutrição Essencial

![Demonstração do ARA 149](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo: prato equilibrado em fatias coloridas">

**Rótulos, grupos alimentares e mitos comuns — aprenda a ler a
embalagem e montar o prato, sem sair da sua máquina.**

O ARA 149 é um guia educacional local em TypeScript (Node 22+, zero
dependências): ele lê um rótulo nutricional fictício ou real, calcula
% do valor diário por porção e por 100 g/ml, acende a lupa frontal
quando açúcar, gordura saturada ou sódio passam do limite, monta o
prato equilibrado 50/25/25 com sliders e testa você em 6 mitos comuns.

> 🥗 **Ressalva honesta:** conteúdo educacional, **não é plano
> alimentar nem substitui nutricionista**. Em caso de condição de
> saúde, procure orientação profissional.

## O que ele faz

- **Leitura de rótulo de verdade** — 8 nutrientes com valor por porção,
  por 100 g/ml, %VD e leitura baixo/moderado/alto.
- **Lupa frontal** — limites gerais brasileiros por 100 g (sólidos) e
  100 ml (líquidos) para açúcar adicionado, gordura saturada e sódio.
- **Pontuação transparente** — começa em 100, perde 18 por lupa, ganha
  com fibra e proteína; a fórmula está no código, sem caixa-preta.
- **Prato equilibrado** — metade vegetais/frutas, um quarto proteína,
  um quarto grãos/tubérculos; pontuação e dicas por parte do prato.
- **Quiz de mitos** — 6 afirmações clássicas com explicação.
- **100% local e offline** — sem contas, sem nuvem, sem telemetria.

## Demonstração (valores conferidos)

A demo usa um biscoito recheado fictício (porção de 30 g), um prato
40/30/20/10 e respostas de quiz com um erro proposital.

```console
$ ./bin/ara149 demo
```

Resultado: o rótulo acende as **3 lupas** (alto em açúcar adicionado,
gordura saturada e sódio — açúcar de 40 g por 100 g, **24% do VD** só
na porção) e marca **46/100** (“consumo ocasional”). O prato marca
**85/100** e o quiz, **5/6 acertos**.

![Interface: verde escuro com rótulo-herói e prato colorido](assets/print.png)

![Gráfico de %VD por porção da demo](assets/grafico.svg)

## Como rodar

Pré-requisito: Node 22+. Sem dependências externas.

```bash
./bin/ara149 demo                        # caso fictício offline
./bin/ara149 mitos                       # afirmações do quiz
./bin/ara149 analisar exemplo/caso.json  # rótulo + prato + quiz
./bin/ara149 grafico                     # regenera assets/grafico.svg
./bin/ara149 serve                       # http://127.0.0.1:1490
./bin/ara149 --version
```

O caso é JSON: `rotulo` (nome, tipo, porção e nutrientes por porção),
`prato` (percentuais que somam 100) e `quiz` (6 respostas
verdadeiro/falso).

## Interface web

`./bin/ara149 serve` sobe o dashboard em **http://127.0.0.1:1490**
(somente localhost): verde escuro com vidro e neon lima,
rótulo nutricional-herói branco e inclinado com lupas, prato colorido
que muda com os sliders e quiz de mitos interativo.

API JSON local:

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok": true, "agente": "ara149", "porta": 1490}` |
| `GET /api/demo` | a análise completa da demo (simulação local) |
| `GET /api/mitos` | as 6 afirmações do quiz |
| `POST /api/analisar` | caso em JSON (partes omitidas usam a demo) → rótulo, prato e quiz |

## Testes

```bash
make test    # node --test: rótulo, lupa, prato, quiz, CLI e servidor
make check   # testes + gráfico byte a byte + demo + exemplo
```

## Privacidade

Local e privado por construção: o caso é lido do seu disco ou montado
na página local, a interface escuta só em `127.0.0.1` e nenhum comando
usa rede. Sem contas, sem telemetria, sem nuvem.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
