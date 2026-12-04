-- Contador generico modulo N, usado como reemplazo funcional de la
-- megafuncion lpm_counter de Altera (parametrizable en ancho y modulo).
-- Genera un pulso de acarreo (cout) de un ciclo de reloj cuando la
-- cuenta llega a MODULO-1 y hay habilitacion (en = '1').
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity contador_modulo_n is
    generic (
        ANCHO   : integer := 4;
        MODULO  : integer := 10
    );
    port (
        clk     : in  std_logic;
        rst_n   : in  std_logic;                                  -- clear asincrono, activo bajo
        en      : in  std_logic;                                  -- habilitacion de conteo
        carga   : in  std_logic;                                  -- carga sincrona (ajuste manual)
        dato_in : in  std_logic_vector(ANCHO-1 downto 0);
        q       : out std_logic_vector(ANCHO-1 downto 0);
        cout    : out std_logic
    );
end entity contador_modulo_n;

architecture rtl of contador_modulo_n is
    signal cuenta : unsigned(ANCHO-1 downto 0);
begin
    process (clk, rst_n)
    begin
        if rst_n = '0' then
            cuenta <= (others => '0');
        elsif rising_edge(clk) then
            if carga = '1' then
                cuenta <= unsigned(dato_in);
            elsif en = '1' then
                if cuenta = to_unsigned(MODULO-1, ANCHO) then
                    cuenta <= (others => '0');
                else
                    cuenta <= cuenta + 1;
                end if;
            end if;
        end if;
    end process;

    q    <= std_logic_vector(cuenta);
    cout <= '1' when (cuenta = to_unsigned(MODULO-1, ANCHO) and en = '1') else '0';
end architecture rtl;
