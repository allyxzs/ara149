#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) com PIL.

Cena: dashboard verde escuro com vidro, rótulo nutricional-herói
(branco, inclinado) com lupas e prato colorido cujas fatias giram
no GIF. Valores reais da demo (rótulo 46 pontos, 3 lupas).
"""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(__file__), "..")
L, A = 820, 460
FUNDO = (10, 31, 13)
VIDRO = (18, 52, 28)
LIMA = (163, 230, 53)
TEXTO = (240, 255, 230)
SUAVE = (143, 206, 122)


def fonte(tamanho, negrito=False):
    nome = "DejaVuSans-Bold.ttf" if negrito else "DejaVuSans.ttf"
    for pasta in ("/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/"):
        caminho = pasta + nome
        if os.path.exists(caminho):
            return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()


def cena(fase):
    img = Image.new("RGB", (L, A), FUNDO)
    dr = ImageDraw.Draw(img, "RGBA")
    dr.ellipse([520, -220, 980, 180], fill=(20, 83, 45, 170))
    dr.text((34, 24), "ARA 149 · Nutrição Essencial", font=fonte(29, True),
            fill=TEXTO)
    dr.text((34, 62), "rótulos, grupos alimentares e mitos comuns",
            font=fonte(16), fill=SUAVE)
    # rótulo-herói branco
    rot = Image.new("RGBA", (330, 300), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rot)
    rd.rounded_rectangle([4, 4, 326, 296], 16, fill=(247, 247, 242, 255))
    rd.text((22, 18), "Biscoito recheado fictício", font=fonte(17, True),
            fill=(28, 28, 28))
    rd.rectangle([22, 48, 308, 58], fill=(28, 28, 28))
    linhas = [("Açúcares adicionados", "12 g · 24% VD"),
              ("Gorduras saturadas", "3 g · 14% VD"),
              ("Sódio", "180 mg · 9% VD"),
              ("Fibra alimentar", "0,5 g · 2% VD"),
              ("Proteínas", "1,5 g · 2% VD")]
    y = 72
    for nome, valor in linhas:
        rd.text((22, y), nome, font=fonte(14), fill=(28, 28, 28))
        rd.text((196, y), valor, font=fonte(14, True), fill=(28, 28, 28))
        rd.line([(22, y + 24), (308, y + 24)], fill=(187, 187, 187), width=1)
        y += 34
    for i, lupa in enumerate(["alto em açúcar", "alto em gordura sat.",
                              "alto em sódio"]):
        ly = 244 + (i // 2) * 26
        lx = 22 + (i % 2) * 150
        rd.rounded_rectangle([lx, ly, lx + 142, ly + 20], 10, fill=(28, 28, 28))
        rd.text((lx + 10, ly + 3), lupa, font=fonte(11, True),
                fill=(255, 255, 255))
    img.paste(rot.rotate(1.2, expand=True, resample=Image.BICUBIC),
              (28, 96), rot.rotate(1.2, expand=True, resample=Image.BICUBIC))
    # prato à direita com fatias girando
    dr.rounded_rectangle([400, 98, 786, 404], 22, fill=VIDRO + (220,),
                         outline=LIMA + (120,), width=2)
    cx, cy, r = 593, 216, 92
    giro = fase * 360
    fatias = [(40, (101, 163, 13)), (30, (245, 158, 11)),
              (20, (234, 179, 8)), (10, (239, 68, 68))]
    inicio = -90 + giro
    for pct, cor in fatias:
        fim = inicio + pct * 3.6
        dr.pieslice([cx - r, cy - r, cx + r, cy + r], inicio, fim, fill=cor)
        inicio = fim
    dr.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(255, 255, 255, 90),
               width=8)
    dr.text((512, 326), "prato da demo: 85/100", font=fonte(18, True),
            fill=LIMA)
    dr.text((478, 354), "40% vegetais · 30% proteína · 20% grãos",
            font=fonte(14), fill=SUAVE)
    dr.text((34, 424), "educacional, não substitui nutricionista · "
            "127.0.0.1:1490", font=fonte(14), fill=(250, 204, 21))
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(0).save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(i / 12) for i in range(12)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=140, loop=0)
    print("print.png e demo.gif gerados (820x460, 12 quadros)")


if __name__ == "__main__":
    main()
