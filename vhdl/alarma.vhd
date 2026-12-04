-- Modulo de alarma del reloj despertador.
-- - Compara la hora actual (proveniente de los acumuladores) con una
--   hora de alarma programada por dipswitches.
-- - Genera la senal de carga (carga_hora / carga_min) que permite
--   ajustar la hora actual O la hora de la alarma, segun "modo_ajuste".
-- - La alarma se desactiva sola al cabo de 60 s (60 pulsos de 1 Hz) o
--   al presionar el pulsador de reconocimiento (ack).
library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

entity alarma is
    port (
        clk           : in  std_logic;
        rst_n         : in  std_logic;
        pulso_1hz     : in  std_logic;

        -- hora actual proveniente de los acumuladores (para comparar)
        hora_dec_act  : in  std_logic_vector(3 downto 0);
        hora_uni_act  : in  std_logic_vector(3 downto 0);
        min_dec_act   : in  std_logic_vector(3 downto 0);
        min_uni_act   : in  std_logic_vector(3 downto 0);

        -- dipswitches para programar hora actual / hora de alarma
        sw_hora_dec   : in  std_logic_vector(3 downto 0);
        sw_hora_uni   : in  std_logic_vector(3 downto 0);
        sw_min_dec    : in  std_logic_vector(3 downto 0);
        sw_min_uni    : in  std_logic_vector(3 downto 0);

        modo_ajuste   : in  std_logic;  -- '0' = ajustar hora actual, '1' = ajustar alarma
        key_cargar    : in  std_logic;  -- pulsador (activo alto tras sincronizacion) de carga
        key_ack       : in  std_logic;  -- pulsador de apagado manual de la alarma

        -- salidas hacia los acumuladores de hora actual
        carga_hora_act: out std_logic;
        carga_min_act : out std_logic;

        -- hora de alarma programada (para mostrarla en los displays)
        alarma_hora_dec : out std_logic_vector(3 downto 0);
        alarma_hora_uni : out std_logic_vector(3 downto 0);
        alarma_min_dec  : out std_logic_vector(3 downto 0);
        alarma_min_uni  : out std_logic_vector(3 downto 0);

        alarma_activa : out std_logic   -- controla el buzzer / LED
    );
end entity alarma;

architecture rtl of alarma is
    signal reg_hora_dec, reg_hora_uni : std_logic_vector(3 downto 0) := "0000";
    signal reg_min_dec,  reg_min_uni  : std_logic_vector(3 downto 0) := "0000";
    signal match       : std_logic;
    signal activa      : std_logic := '0';
    signal contador_seg: unsigned(5 downto 0) := (others => '0');
begin
    -- Registro de la hora de alarma: se carga con los dipswitches cuando
    -- modo_ajuste = '1' y se presiona key_cargar.
    process (clk, rst_n)
    begin
        if rst_n = '0' then
            reg_hora_dec <= "0000";
            reg_hora_uni <= "0000";
            reg_min_dec  <= "0000";
            reg_min_uni  <= "0000";
        elsif rising_edge(clk) then
            if modo_ajuste = '1' and key_cargar = '1' then
                reg_hora_dec <= sw_hora_dec;
                reg_hora_uni <= sw_hora_uni;
                reg_min_dec  <= sw_min_dec;
                reg_min_uni  <= sw_min_uni;
            end if;
        end if;
    end process;

    -- Señales de carga hacia los acumuladores de hora actual: solo
    -- activas cuando modo_ajuste = '0'.
    carga_hora_act <= key_cargar and not modo_ajuste;
    carga_min_act  <= key_cargar and not modo_ajuste;

    alarma_hora_dec <= reg_hora_dec;
    alarma_hora_uni <= reg_hora_uni;
    alarma_min_dec  <= reg_min_dec;
    alarma_min_uni  <= reg_min_uni;

    match <= '1' when (hora_dec_act = reg_hora_dec and hora_uni_act = reg_hora_uni and
                        min_dec_act  = reg_min_dec  and min_uni_act  = reg_min_uni)
             else '0';

    -- Logica de activacion / desactivacion (por 1 minuto o por pulsador ack)
    process (clk, rst_n)
    begin
        if rst_n = '0' then
            activa       <= '0';
            contador_seg <= (others => '0');
        elsif rising_edge(clk) then
            if key_ack = '1' then
                activa       <= '0';
                contador_seg <= (others => '0');
            elsif match = '1' and activa = '0' then
                activa       <= '1';
                contador_seg <= (others => '0');
            elsif activa = '1' and pulso_1hz = '1' then
                if contador_seg = to_unsigned(59, contador_seg'length) then
                    activa       <= '0';
                    contador_seg <= (others => '0');
                else
                    contador_seg <= contador_seg + 1;
                end if;
            end if;
        end if;
    end process;

    alarma_activa <= activa;
end architecture rtl;
