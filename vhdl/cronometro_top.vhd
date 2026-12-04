-- Top level independiente del cronometro (item 2 de la practica),
-- usando la misma tarjeta DE2-70.
--   KEY(0) : marcha / paro
--   KEY(1) : reset a 00:00
--   HEX3..HEX2 : minutos     HEX1..HEX0 : segundos
library ieee;
use ieee.std_logic_1164.all;

entity cronometro_top is
    port (
        CLOCK_50 : in  std_logic;
        KEY      : in  std_logic_vector(1 downto 0);
        HEX0     : out std_logic_vector(6 downto 0);
        HEX1     : out std_logic_vector(6 downto 0);
        HEX2     : out std_logic_vector(6 downto 0);
        HEX3     : out std_logic_vector(6 downto 0)
    );
end entity cronometro_top;

architecture rtl of cronometro_top is
    component divisor_50 is
        port (clk_50mhz : in std_logic; rst_n : in std_logic; pulso_1hz : out std_logic);
    end component;

    component antirebote is
        generic (CICLOS_ESTABLES : integer := 1000000);
        port (clk, rst_n, boton_n : in std_logic; pulso : out std_logic);
    end component;

    component cronometro is
        port (
            clk, rst_n, pulso_1hz, key_marcha, key_reset : in std_logic;
            min_dec, min_uni, seg_dec, seg_uni : out std_logic_vector(3 downto 0)
        );
    end component;

    component bcd7seg is
        port (bcd : in std_logic_vector(3 downto 0); hex : out std_logic_vector(6 downto 0));
    end component;

    signal rst_n : std_logic := '1';
    signal pulso_1hz, pulso_marcha, pulso_reset : std_logic;
    signal min_dec, min_uni, seg_dec, seg_uni : std_logic_vector(3 downto 0);
begin
    u_div50: divisor_50 port map (clk_50mhz => CLOCK_50, rst_n => rst_n, pulso_1hz => pulso_1hz);

    u_march: antirebote port map (clk => CLOCK_50, rst_n => rst_n, boton_n => KEY(0), pulso => pulso_marcha);
    u_reset: antirebote port map (clk => CLOCK_50, rst_n => rst_n, boton_n => KEY(1), pulso => pulso_reset);

    u_crono: cronometro
        port map (
            clk => CLOCK_50, rst_n => rst_n, pulso_1hz => pulso_1hz,
            key_marcha => pulso_marcha, key_reset => pulso_reset,
            min_dec => min_dec, min_uni => min_uni,
            seg_dec => seg_dec, seg_uni => seg_uni
        );

    d0: bcd7seg port map (bcd => seg_uni, hex => HEX0);
    d1: bcd7seg port map (bcd => seg_dec, hex => HEX1);
    d2: bcd7seg port map (bcd => min_uni, hex => HEX2);
    d3: bcd7seg port map (bcd => min_dec, hex => HEX3);
end architecture rtl;
