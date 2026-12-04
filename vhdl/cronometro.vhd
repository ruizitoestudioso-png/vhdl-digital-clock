-- Cronometro digital (MM:SS) construido reutilizando el mismo bloque
-- acumulador_59 usado en el reloj para segundos y minutos.
-- key_marcha  : pulsador que alterna entre correr / pausar (start-stop)
-- key_reset   : pulsador que pone el cronometro en 00:00 (solo detenido)
library ieee;
use ieee.std_logic_1164.all;

entity cronometro is
    port (
        clk         : in  std_logic;
        rst_n       : in  std_logic;
        pulso_1hz   : in  std_logic;
        key_marcha  : in  std_logic;  -- pulso de un ciclo (ya sincronizado/anti-rebote)
        key_reset   : in  std_logic;

        min_dec     : out std_logic_vector(3 downto 0);
        min_uni     : out std_logic_vector(3 downto 0);
        seg_dec     : out std_logic_vector(3 downto 0);
        seg_uni     : out std_logic_vector(3 downto 0)
    );
end entity cronometro;

architecture rtl of cronometro is
    component acumulador_59 is
        port (
            clk        : in  std_logic;
            rst_n      : in  std_logic;
            en         : in  std_logic;
            carga      : in  std_logic;
            decenas_in : in  std_logic_vector(3 downto 0);
            unidades_in: in  std_logic_vector(3 downto 0);
            decenas    : out std_logic_vector(3 downto 0);
            unidades   : out std_logic_vector(3 downto 0);
            carry_out  : out std_logic
        );
    end component;

    signal corriendo   : std_logic := '0';
    signal en_seg       : std_logic;
    signal carry_seg     : std_logic;
    signal reset_carga  : std_logic;
begin
    process (clk, rst_n)
    begin
        if rst_n = '0' then
            corriendo <= '0';
        elsif rising_edge(clk) then
            if key_reset = '1' then
                corriendo <= '0';
            elsif key_marcha = '1' then
                corriendo <= not corriendo;
            end if;
        end if;
    end process;

    en_seg      <= pulso_1hz and corriendo;
    reset_carga <= key_reset;

    u_segundos: acumulador_59
        port map (
            clk => clk, rst_n => rst_n, en => en_seg,
            carga => reset_carga, decenas_in => "0000", unidades_in => "0000",
            decenas => seg_dec, unidades => seg_uni, carry_out => carry_seg
        );

    u_minutos: acumulador_59
        port map (
            clk => clk, rst_n => rst_n, en => carry_seg,
            carga => reset_carga, decenas_in => "0000", unidades_in => "0000",
            decenas => min_dec, unidades => min_uni, carry_out => open
        );
end architecture rtl;
