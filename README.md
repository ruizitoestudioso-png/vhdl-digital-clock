# Digital Alarm Clock & Stopwatch in VHDL

Lab 2 for **Digital Systems II**, Electronics Engineering, Universidad del Valle. Designed for an Intel/Altera FPGA (Quartus).

## Modules (`vhdl/`)
| File | Purpose |
|---|---|
| `divisor_50.vhd`, `divisor_60.vhd` | Clock dividers (50 MHz → 1 Hz) |
| `contador_modulo_n.vhd`, `mod16_counter.vhd` | Generic mod-N counter |
| `acumulador_59.vhd`, `acumulador_23.vhd` | Minutes/seconds and hours counters |
| `bcd7seg.vhd` | BCD → 7-segment decoder |
| `antirebote.vhd` | Push-button debouncer |
| `alarma.vhd` | Alarm comparator |
| `reloj_despertador_top.vhd` | Top level: alarm clock |
| `cronometro.vhd`, `cronometro_top.vhd` | Stopwatch |

Block diagrams and simulations are in `figuras/`.

![Clock blocks](figuras/fig02_bloques_reloj.png)
