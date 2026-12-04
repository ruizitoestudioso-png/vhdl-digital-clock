-- Acumulador de cuenta 0-59, usado para segundos y minutos (Figura 6).
-- Se compone de un contador modulo 10 (unidades) y uno modulo 6 (decenas).
-- El acarreo de unidades habilita a decenas; el acarreo de decenas
-- (cuando pasa de 5 a 0) es el "carry_out" hacia la siguiente etapa.
-- Incluye entrada de carga sincrona para el ajuste manual de la hora
-- (dipswitches) requerido por el sistema de alarma.
library ieee;
use ieee.std_logic_1164.all;

entity acumulador_59 is
    port (
        clk        : in  std_logic;  -- reloj del sistema (50 MHz)
        rst_n      : in  std_logic;
        en         : in  std_logic;  -- pulso de entrada (1 Hz o 1 pulso/min)
        carga      : in  std_logic;  -- ajuste manual (dipswitches)
        decenas_in : in  std_logic_vector(3 downto 0);
        unidades_in: in  std_logic_vector(3 downto 0);
        decenas    : out std_logic_vector(3 downto 0);
        unidades   : out std_logic_vector(3 downto 0);
        carry_out  : out std_logic
    );
end entity acumulador_59;

architecture rtl of acumulador_59 is
    component contador_modulo_n is
        generic (ANCHO : integer; MODULO : integer);
        port (
            clk     : in  std_logic;
            rst_n   : in  std_logic;
            en      : in  std_logic;
            carga   : in  std_logic;
            dato_in : in  std_logic_vector(ANCHO-1 downto 0);
            q       : out std_logic_vector(ANCHO-1 downto 0);
            cout    : out std_logic
        );
    end component;

    signal cout_unidades : std_logic;
begin
    u_unidades: contador_modulo_n
        generic map (ANCHO => 4, MODULO => 10)
        port map (
            clk => clk, rst_n => rst_n, en => en, carga => carga,
            dato_in => unidades_in, q => unidades, cout => cout_unidades
        );

    u_decenas: contador_modulo_n
        generic map (ANCHO => 4, MODULO => 6)
        port map (
            clk => clk, rst_n => rst_n, en => cout_unidades, carga => carga,
            dato_in => decenas_in, q => decenas, cout => carry_out
        );
end architecture rtl;
