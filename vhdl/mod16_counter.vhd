-- Contador modulo 16 con 4 flip-flops D (Figura 1a de la guia)
-- clear_n y preset_n son activos en bajo
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity mod16_counter is
    port (
        clk       : in  std_logic;
        clear_n   : in  std_logic;
        preset_n  : in  std_logic;
        qout      : out std_logic_vector(3 downto 0)
    );
end entity mod16_counter;

architecture rtl of mod16_counter is
    signal count : unsigned(3 downto 0);
begin
    process (clk, clear_n, preset_n)
    begin
        if clear_n = '0' then
            count <= (others => '0');
        elsif preset_n = '0' then
            count <= (others => '1');
        elsif rising_edge(clk) then
            count <= count + 1;
        end if;
    end process;

    qout <= std_logic_vector(count);
end architecture rtl;
