-- Sincronizador + anti-rebote + detector de flanco para los pulsadores
-- KEY de la DE2-70 (entran activos en bajo). Entrega un pulso de un
-- ciclo de reloj cada vez que el pulsador es presionado de forma estable.
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity antirebote is
    generic (
        CICLOS_ESTABLES : integer := 1000000  -- ~20 ms a 50 MHz
    );
    port (
        clk     : in  std_logic;
        rst_n   : in  std_logic;
        boton_n : in  std_logic;  -- entrada cruda del KEY (activo bajo)
        pulso   : out std_logic   -- 1 ciclo de clk cuando se detecta pulsacion estable
    );
end entity antirebote;

architecture rtl of antirebote is
    signal sinc1, sinc2, nivel, nivel_ant : std_logic := '1';
    signal contador : unsigned(19 downto 0) := (others => '0');
begin
    process (clk, rst_n)
    begin
        if rst_n = '0' then
            sinc1 <= '1'; sinc2 <= '1'; nivel <= '1'; nivel_ant <= '1';
            contador <= (others => '0');
        elsif rising_edge(clk) then
            sinc1 <= boton_n;
            sinc2 <= sinc1;

            if sinc2 /= nivel then
                contador <= contador + 1;
                if contador = to_unsigned(CICLOS_ESTABLES, contador'length) then
                    nivel    <= sinc2;
                    contador <= (others => '0');
                end if;
            else
                contador <= (others => '0');
            end if;

            nivel_ant <= nivel;
        end if;
    end process;

    -- pulso de un ciclo en el flanco de bajada de "nivel" (boton presionado)
    pulso <= '1' when (nivel_ant = '1' and nivel = '0') else '0';
end architecture rtl;
