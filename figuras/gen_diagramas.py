import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.lines import Line2D
import numpy as np
import os

OUT = os.path.dirname(os.path.abspath(__file__))

def box(ax, x, y, w, h, text, fc="#eaf2ff", ec="#1f4e8c", fs=9):
    r = patches.FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02",
                                linewidth=1.4, edgecolor=ec, facecolor=fc)
    ax.add_patch(r)
    ax.text(x + w/2, y + h/2, text, ha="center", va="center", fontsize=fs, wrap=True)

def arrow(ax, x1, y1, x2, y2, text=None, ty=0.15):
    ax.annotate("", xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle="-|>", lw=1.4, color="#1f4e8c"))
    if text:
        ax.text((x1+x2)/2, (y1+y2)/2 + ty, text, ha="center", va="bottom", fontsize=8, color="#333")

# ---------------------------------------------------------------
# Figura 2: Diagrama de bloques del reloj digital
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(11, 5.6))
ax.set_xlim(0, 11); ax.set_ylim(-0.3, 5.2); ax.axis("off")

box(ax, 0.3, 3.6, 1.8, 1.0, "Reloj\n50 MHz\n(DE2-70)")
box(ax, 2.6, 3.6, 1.9, 1.0, "Divisor\n'Divide por 50'\n(50 Hz -> 1 Hz)")
box(ax, 5.1, 3.6, 1.9, 1.0, "Divisor\n'Divide por 60'\n(segundos->minutos)")
box(ax, 7.6, 3.6, 1.9, 1.0, "Divisor\n'Divide por 60'\n(minutos->horas)")

box(ax, 2.6, 1.2, 1.9, 1.0, "Acumulador\nde cuenta\n0-59 (segundos)")
box(ax, 5.1, 1.2, 1.9, 1.0, "Acumulador\nde cuenta\n0-59 (minutos)")
box(ax, 7.6, 1.2, 1.9, 1.0, "Acumulador\nde cuenta\n0-23 (horas)")

box(ax, 2.6, 0.0, 1.9, 0.7, "BCD->7 seg\n(74LS47)\n+ display", fc="#fff2d6", ec="#8a5a00")
box(ax, 5.1, 0.0, 1.9, 0.7, "BCD->7 seg\n(74LS47)\n+ display", fc="#fff2d6", ec="#8a5a00")
box(ax, 7.6, 0.0, 1.9, 0.7, "BCD->7 seg\n(74LS47)\n+ display", fc="#fff2d6", ec="#8a5a00")

arrow(ax, 2.1, 4.1, 2.6, 4.1, "50 Hz")
arrow(ax, 4.5, 4.1, 5.1, 4.1, "1 pulso/seg")
arrow(ax, 7.0, 4.1, 7.6, 4.1, "1 pulso/min")

arrow(ax, 3.55, 3.6, 3.55, 2.2)
arrow(ax, 6.05, 3.6, 6.05, 2.2)
arrow(ax, 8.55, 3.6, 8.55, 2.2)

arrow(ax, 3.55, 1.2, 3.55, 0.7)
arrow(ax, 6.05, 1.2, 6.05, 0.7)
arrow(ax, 8.55, 1.2, 8.55, 0.7)

ax.set_title("Figura 2. Diagrama de bloques del reloj digital", fontsize=10)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig02_bloques_reloj.png"), dpi=200)
plt.close(fig)

# ---------------------------------------------------------------
# Figura 1a: Contador modulo 16 con FF-D (esquematico simplificado)
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(9, 3))
ax.set_xlim(0, 9); ax.set_ylim(0, 3); ax.axis("off")
labels = ["FF-D\nQ0", "FF-D\nQ1", "FF-D\nQ2", "FF-D\nQ3"]
xs = [0.8, 2.9, 5.0, 7.1]
for x, lab in zip(xs, labels):
    box(ax, x, 1.0, 1.5, 1.0, lab)
ax.text(0.2, 2.3, "clk", fontsize=9)
for x in xs:
    arrow(ax, x-0.35, 1.5, x, 1.5)
for i in range(len(xs)-1):
    arrow(ax, xs[i]+1.5, 1.8, xs[i+1], 1.8, "Q toggles at\nhalf the rate")
ax.text(4.4, 0.3, "Preset_n / Clear_n activos en bajo (no se muestran las lineas por claridad)", fontsize=8, ha="center")
ax.set_title("Figura 1(a). Contador modulo 16 con flip-flops D", fontsize=10)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig01a_contador_mod16.png"), dpi=200)
plt.close(fig)

# ---------------------------------------------------------------
# Figura 1b: Simulacion del contador modulo 16 (division de frecuencia)
# ---------------------------------------------------------------
fig, axs = plt.subplots(5, 1, figsize=(9, 6), sharex=True)
t = np.arange(0, 32, 1)
clk = (t % 2 == 0).astype(int)

def wave_from_bit(bitpos):
    period = 2 ** (bitpos + 1)
    return ((t // (period // 2)) % 2)

sigs = [clk, wave_from_bit(0), wave_from_bit(1), wave_from_bit(2), wave_from_bit(3)]
names = ["clk", "Q0", "Q1", "Q2", "Q3"]
for ax_i, sig, name in zip(axs, sigs, names):
    ax_i.step(t, sig, where="post", color="#1f4e8c", linewidth=1.6)
    ax_i.set_ylim(-0.3, 1.3)
    ax_i.set_yticks([0, 1])
    ax_i.set_ylabel(name, rotation=0, labelpad=20, fontsize=10, va="center")
    ax_i.grid(True, alpha=0.3)
axs[-1].set_xlabel("tiempo (ciclos de clk)")
fig.suptitle("Figura 1(b). Simulacion del contador modulo 16: division de frecuencia en cada Q", fontsize=10)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig01b_sim_mod16.png"), dpi=200)
plt.close(fig)

# ---------------------------------------------------------------
# Figura 3: Bloque "Divide por 50"
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(9, 2.6))
ax.set_xlim(0, 9); ax.set_ylim(0, 2.6); ax.axis("off")
box(ax, 0.3, 0.8, 2.2, 1.0, "Contador\nmodulo 1.000.000\n(50 MHz -> 50 Hz)")
box(ax, 3.3, 0.8, 2.2, 1.0, "Contador\nmodulo 50\n(50 Hz -> 1 Hz)")
arrow(ax, 2.5, 1.3, 3.3, 1.3, "50 Hz")
arrow(ax, 5.5, 1.3, 6.3, 1.3, "1 Hz\n(pulso_1hz)")
ax.text(0.3, 2.1, "CLOCK_50", fontsize=9)
arrow(ax, 0.3, 2.0, 0.6, 1.8)
ax.set_title('Figura 3. Contador "Divide por 50"', fontsize=10)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig03_divide_por_50.png"), dpi=200)
plt.close(fig)

# ---------------------------------------------------------------
# Figura 4 y 5: señal de reloj de minutos y de horas (forma de onda)
# ---------------------------------------------------------------
def gen_fig_pulso(nombre, periodo_entrada, n_pulsos, titulo, archivo):
    fig, axs = plt.subplots(2, 1, figsize=(9, 3), sharex=True)
    total = periodo_entrada * n_pulsos + periodo_entrada
    t = np.arange(0, total)
    entrada = ((t // (periodo_entrada//2)) % 2)
    salida = (t // (periodo_entrada * (n_pulsos//1))) % 2
    # senal de salida: un pulso ancho cada 'n_pulsos' ciclos de entrada (representativo)
    salida = np.zeros_like(t)
    for i in range(len(t)):
        ciclo = t[i] // periodo_entrada
        salida[i] = 1 if (ciclo % n_pulsos) >= (n_pulsos - 1) else 0
    axs[0].step(t, entrada, where="post", color="#1f4e8c")
    axs[0].set_ylabel(nombre, rotation=0, labelpad=30, fontsize=9, va="center")
    axs[0].set_yticks([0,1]); axs[0].grid(alpha=0.3)
    axs[1].step(t, salida, where="post", color="#8a5a00")
    axs[1].set_ylabel("acarreo\n(bit MSB\nnegado)", rotation=0, labelpad=30, fontsize=8, va="center")
    axs[1].set_yticks([0,1]); axs[1].grid(alpha=0.3)
    axs[1].set_xlabel("tiempo")
    fig.suptitle(titulo, fontsize=10)
    fig.tight_layout()
    fig.savefig(os.path.join(OUT, archivo), dpi=200)
    plt.close(fig)

gen_fig_pulso("pulso_1hz", 4, 6, "Figura 4. Señal de reloj de los minutos (1 pulso cada 60 s de 'pulso_1hz')", "fig04_reloj_minutos.png")
gen_fig_pulso("pulso_1min", 4, 6, "Figura 5. Señal de reloj de las horas (1 pulso cada 60 pulsos de 'pulso_1min')", "fig05_reloj_horas.png")

# ---------------------------------------------------------------
# Figura 6: Acumulador de cuenta 0-59
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(9, 3))
ax.set_xlim(0, 9); ax.set_ylim(0, 3); ax.axis("off")
box(ax, 0.3, 0.9, 2.3, 1.2, "Contador\nmodulo 6\n(decenas)")
box(ax, 3.3, 0.9, 2.3, 1.2, "Contador\nmodulo 10\n(unidades)")
arrow(ax, 5.6, 1.9, 6.4, 1.9, "cout (cada 10)")
ax.annotate("", xy=(2.6, 1.5), xytext=(6.4,1.9),
            arrowprops=dict(arrowstyle="-|>", lw=1.2, color="#1f4e8c",
                             connectionstyle="arc3,rad=0.3"))
ax.text(4.4, 2.35, "cout unidades -> enable decenas", fontsize=8, ha="center")
arrow(ax, 3.0, 1.5, 3.3, 1.5, "en\n(reloj negado)")
ax.text(0.3, 2.3, "en\n(pulso_1hz o\npulso_1min)", fontsize=8)
arrow(ax, 0.3, 2.15, 0.9, 2.1)
ax.set_title("Figura 6. Circuito acumulador de cuentas de 0 a 59", fontsize=10)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig06_acumulador_59.png"), dpi=200)
plt.close(fig)

# ---------------------------------------------------------------
# Figura 7: Acumulador de cuenta 0-23
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(9.5, 3.4))
ax.set_xlim(0, 9.5); ax.set_ylim(0, 3.4); ax.axis("off")
box(ax, 0.3, 1.1, 2.3, 1.2, "Contador\nmodulo 3\n(decenas)")
box(ax, 3.3, 1.1, 2.3, 1.2, "Contador\nmodulo 10\n(unidades)")
box(ax, 6.4, 1.1, 2.6, 1.2, "Logica combinacional\ndetecta '23' y fuerza\ncarga = 0 -> 00")
arrow(ax, 5.6, 2.1, 6.4, 2.1, "dec=2,uni=3")
ax.annotate("", xy=(2.6, 1.7), xytext=(6.4,1.7),
            arrowprops=dict(arrowstyle="-|>", lw=1.2, color="#8a5a00",
                             connectionstyle="arc3,rad=-0.35"))
ax.annotate("", xy=(3.3, 1.9), xytext=(6.4,1.9),
            arrowprops=dict(arrowstyle="-|>", lw=1.2, color="#8a5a00",
                             connectionstyle="arc3,rad=-0.25"))
ax.text(4.7, 0.55, "carga fuerza decenas=0 y unidades=0 (23 -> 00)", fontsize=8, ha="center")
arrow(ax, 3.0, 1.7, 3.3, 1.7, "cout unidades")
ax.text(0.3, 2.5, "en (pulso_1hora)", fontsize=8)
arrow(ax, 0.3, 2.4, 0.9, 2.3)
ax.set_title("Figura 7. Circuito acumulador de cuentas de 0 a 23", fontsize=10)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig07_acumulador_23.png"), dpi=200)
plt.close(fig)

# ---------------------------------------------------------------
# Figura 8: Decodificador BCD a 7 segmentos (para segundos)
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(9, 2.8))
ax.set_xlim(0, 9); ax.set_ylim(0, 2.8); ax.axis("off")
box(ax, 0.3, 1.0, 2.0, 1.0, "Acumulador\nsegundos\n(decenas)")
box(ax, 0.3, -0.2, 2.0, 1.0, "Acumulador\nsegundos\n(unidades)")
box(ax, 3.2, 1.0, 2.2, 1.0, "BCD -> 7 seg\n(74LS47)\ndecenas")
box(ax, 3.2, -0.2, 2.2, 1.0, "BCD -> 7 seg\n(74LS47)\nunidades")
box(ax, 6.4, 1.0, 2.1, 1.0, "Display 7 seg\nanodo comun\n(decenas)")
box(ax, 6.4, -0.2, 2.1, 1.0, "Display 7 seg\nanodo comun\n(unidades)")
arrow(ax, 2.3, 1.5, 3.2, 1.5, "BCD[3:0]")
arrow(ax, 2.3, 0.3, 3.2, 0.3, "BCD[3:0]")
arrow(ax, 5.4, 1.5, 6.4, 1.5, "7 seg")
arrow(ax, 5.4, 0.3, 6.4, 0.3, "7 seg")
ax.set_title("Figura 8. Decodificadores BCD a 7 segmentos - caso de los segundos", fontsize=10)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "fig08_bcd7seg_segundos.png"), dpi=200)
plt.close(fig)

# ---------------------------------------------------------------
# Figura A1: Diagrama de bloques del sistema de alarma
# ---------------------------------------------------------------
fig, ax = plt.subplots(figsize=(11, 5.6))
ax.set_xlim(0, 11); ax.set_ylim(0, 5.6); ax.axis("off")

box(ax, 0.3, 4.0, 2.3, 1.0, "Acumuladores\nhora actual\n(hh:mm)")
box(ax, 3.1, 4.0, 2.3, 1.0, "Registro hora\nde alarma\n(SW + KEY carga)")
box(ax, 6.0, 4.0, 2.3, 1.0, "Comparador\ndigital\n(hh:mm == alarma?)")
box(ax, 8.6, 4.0, 2.1, 1.0, "FSM activacion\n/ temporizador\n60 s")

box(ax, 0.3, 2.2, 2.3, 1.0, "Dipswitches SW\n(hora/alarma BCD)")
box(ax, 3.1, 2.2, 2.3, 1.0, "Selector modo\nSW(13)\nhora actual / alarma")
box(ax, 6.0, 2.2, 2.3, 1.0, "Pulsador KEY(1)\n'cargar' (anti-rebote)")
box(ax, 8.6, 2.2, 2.1, 1.0, "Pulsador KEY(0)\n'ack' (apagar)")

box(ax, 3.1, 0.4, 2.3, 1.0, "Selector\nvisualizacion SW(17)")
box(ax, 6.0, 0.4, 2.3, 1.0, "Displays 7 seg\n(hora actual / alarma)")
box(ax, 8.6, 0.4, 2.1, 1.0, "Buzzer / LEDR(0)\n(alarma activa)", fc="#ffe1e1", ec="#8c1f1f")

arrow(ax, 2.6, 4.5, 3.1, 4.5)
arrow(ax, 5.4, 4.5, 6.0, 4.5)
arrow(ax, 8.3, 4.5, 8.6, 4.5)
arrow(ax, 9.65, 4.0, 9.65, 1.4, "alarma_activa")

arrow(ax, 1.45, 3.2, 1.45, 4.0)
arrow(ax, 4.25, 3.2, 4.25, 4.0)
arrow(ax, 7.15, 3.2, 7.15, 4.0)
arrow(ax, 9.65, 3.2, 9.65, 4.0)

arrow(ax, 4.25, 1.4, 4.25, 2.2)
arrow(ax, 4.25, 1.4, 6.0, 0.9)

ax.set_title("Diagrama de bloques del sistema de alarma (reloj despertador)", fontsize=10)
fig.tight_layout()
fig.savefig(os.path.join(OUT, "figA1_bloques_alarma.png"), dpi=200)
plt.close(fig)

print("Diagramas generados en:", OUT)
