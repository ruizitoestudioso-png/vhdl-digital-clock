-- Bloque "Divide por 60" (Figuras 4 y 5 de la guia).
-- Es un contador modulo 60 cuyo acarreo (cout) entrega un pulso de un
-- ciclo de reloj cada vez que cuenta 60 pulsos de habilitacion "en".
-- Se reutiliza dos veces en el sistema:
--   1) en = pulso_1hz   -> salida = 1 pulso por minuto (60 s)
--   2) en = pulso_1_min -> salida = 1 pulso por hora   (60 min)
library ieee;
use ieee.std_logic_1164.all;

entity divisor_60 is
    port (
        clk        : in  std_logic;  -- reloj del sistema (50 MHz), comun a todo el diseno
        rst_n      : in  std_logic;
        en         : in  std_logic;  -- pulso de entrada a dividir (1 ciclo de clk de ancho)
        pulso_out  : out std_logic   -- 1 pulso cada 60 pulsos de "en"
    );
end entity divisor_60;

architecture rtl of divisor_60 is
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
begin
    u_mod60: contador_modulo_n
        generic map (ANCHO => 6, MODULO => 60)
        port map (
            clk => clk, rst_n => rst_n, en => en,
            carga => '0', dato_in => (others => '0'),
            q => open, cout => pulso_out
        );
end architecture rtl;
