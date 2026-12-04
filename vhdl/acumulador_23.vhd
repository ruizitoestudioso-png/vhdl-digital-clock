-- Acumulador de cuenta 0-23, usado para las horas (Figura 7).
-- Contador modulo 10 (unidades) + contador modulo 3 (decenas), mas la
-- logica combinacional necesaria para forzar el reinicio 23 -> 00
-- (cuando decenas = 2 y unidades = 3, en vez de seguir hasta 29).
library ieee;
use ieee.std_logic_1164.all;

entity acumulador_23 is
    port (
        clk        : in  std_logic;
        rst_n      : in  std_logic;
        en         : in  std_logic;  -- 1 pulso por hora
        carga      : in  std_logic;  -- ajuste manual (dipswitches)
        decenas_in : in  std_logic_vector(3 downto 0);
        unidades_in: in  std_logic_vector(3 downto 0);
        decenas    : out std_logic_vector(3 downto 0);
        unidades   : out std_logic_vector(3 downto 0)
    );
end entity acumulador_23;

architecture rtl of acumulador_23 is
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

    signal q_decenas, q_unidades : std_logic_vector(3 downto 0);
    signal cout_unidades          : std_logic;
    signal fin_23                 : std_logic;  -- logica combinacional: detecta la hora 23
    signal carga_unidades         : std_logic;
    signal carga_decenas          : std_logic;
    signal dato_unidades          : std_logic_vector(3 downto 0);
    signal dato_decenas           : std_logic_vector(3 downto 0);
begin
    -- Logica combinacional que detecta 23 (decenas=2, unidades=3) para
    -- forzar el salto directo a 00 en el siguiente pulso de habilitacion.
    fin_23 <= '1' when (q_decenas = "0010" and q_unidades = "0011" and en = '1') else '0';

    carga_unidades <= carga or fin_23;
    carga_decenas  <= carga or fin_23;

    -- Si el reinicio a 00 esta activo, se fuerza "0000"; de lo contrario
    -- se toma el valor de los dipswitches para el ajuste manual.
    dato_unidades <= "0000" when fin_23 = '1' else unidades_in;
    dato_decenas  <= "0000" when fin_23 = '1' else decenas_in;

    u_unidades: contador_modulo_n
        generic map (ANCHO => 4, MODULO => 10)
        port map (
            clk => clk, rst_n => rst_n, en => en, carga => carga_unidades,
            dato_in => dato_unidades,
            q => q_unidades, cout => cout_unidades
        );

    u_decenas: contador_modulo_n
        generic map (ANCHO => 4, MODULO => 3)
        port map (
            clk => clk, rst_n => rst_n, en => cout_unidades, carga => carga_decenas,
            dato_in => dato_decenas, q => q_decenas, cout => open
        );

    decenas  <= q_decenas;
    unidades <= q_unidades;
end architecture rtl;
