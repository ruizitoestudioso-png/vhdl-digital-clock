-- Bloque "Divide por 50" (Figura 3 de la guia).
-- Etapa 1: divide el reloj de 50 MHz de la DE2-70 entre 1.000.000 para
--          obtener una onda cuadrada de 50 Hz (no se detalla en la guia,
--          pero es necesaria para partir del oscilador real de la tarjeta).
-- Etapa 2: divide la señal de 50 Hz entre 50 para obtener 1 pulso por
--          segundo (1 Hz), tal como lo pide la practica.
library ieee;
use ieee.std_logic_1164.all;

entity divisor_50 is
    port (
        clk_50mhz  : in  std_logic;
        rst_n      : in  std_logic;
        pulso_1hz  : out std_logic   -- 1 pulso de un ciclo de reloj, cada segundo
    );
end entity divisor_50;

architecture rtl of divisor_50 is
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

    signal pulso_50hz : std_logic;
    signal q1, q2      : std_logic_vector(19 downto 0);
begin
    -- Etapa 1: 50 MHz -> 50 Hz (modulo 1.000.000)
    etapa1: contador_modulo_n
        generic map (ANCHO => 20, MODULO => 1000000)
        port map (
            clk => clk_50mhz, rst_n => rst_n, en => '1',
            carga => '0', dato_in => (others => '0'),
            q => q1, cout => pulso_50hz
        );

    -- Etapa 2: "Divide por 50" -> 50 Hz -> 1 Hz
    etapa2: contador_modulo_n
        generic map (ANCHO => 6, MODULO => 50)
        port map (
            clk => clk_50mhz, rst_n => rst_n, en => pulso_50hz,
            carga => '0', dato_in => (others => '0'),
            q => open, cout => pulso_1hz
        );
end architecture rtl;
