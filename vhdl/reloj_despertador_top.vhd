-- Top level: Reloj digital + alarma + cronometro para la tarjeta DE2-70.
--
-- Mapeo de E/S utilizado:
--   CLOCK_50      : oscilador de 50 MHz de la tarjeta
--   KEY(0)        : ack / apagar alarma manualmente
--   KEY(1)        : cargar hora actual o alarma (segun modo_ajuste)
--   KEY(2)        : cronometro - marcha/paro (start-stop)
--   KEY(3)        : cronometro - reset (00:00)
--   SW(3..0)      : unidades de hora  a programar (BCD)
--   SW(5..4)      : decenas  de hora  a programar (0-2)
--   SW(9..6)      : unidades de minuto a programar (BCD)
--   SW(12..10)    : decenas  de minuto a programar (0-5)
--   SW(13)        : modo de ajuste (0 = hora actual, 1 = hora de alarma)
--   SW(17)        : selector de visualizacion (0 = hora actual, 1 = hora de alarma)
--   LEDR(0)       : indicador de alarma activa (a un buzzer/LED)
--   HEX5..HEX0    : hora  : minuto : segundo   (o alarma, segun SW(17))
library ieee;
use ieee.std_logic_1164.all;

entity reloj_despertador_top is
    port (
        CLOCK_50 : in  std_logic;
        KEY      : in  std_logic_vector(3 downto 0);
        SW       : in  std_logic_vector(17 downto 0);
        LEDR     : out std_logic_vector(0 downto 0);
        HEX0     : out std_logic_vector(6 downto 0);
        HEX1     : out std_logic_vector(6 downto 0);
        HEX2     : out std_logic_vector(6 downto 0);
        HEX3     : out std_logic_vector(6 downto 0);
        HEX4     : out std_logic_vector(6 downto 0);
        HEX5     : out std_logic_vector(6 downto 0)
    );
end entity reloj_despertador_top;

architecture rtl of reloj_despertador_top is

    component divisor_50 is
        port (clk_50mhz : in std_logic; rst_n : in std_logic; pulso_1hz : out std_logic);
    end component;

    component divisor_60 is
        port (clk : in std_logic; rst_n : in std_logic; en : in std_logic; pulso_out : out std_logic);
    end component;

    component acumulador_59 is
        port (
            clk, rst_n, en, carga : in std_logic;
            decenas_in, unidades_in : in std_logic_vector(3 downto 0);
            decenas, unidades : out std_logic_vector(3 downto 0);
            carry_out : out std_logic
        );
    end component;

    component acumulador_23 is
        port (
            clk, rst_n, en, carga : in std_logic;
            decenas_in, unidades_in : in std_logic_vector(3 downto 0);
            decenas, unidades : out std_logic_vector(3 downto 0)
        );
    end component;

    component alarma is
        port (
            clk, rst_n, pulso_1hz : in std_logic;
            hora_dec_act, hora_uni_act, min_dec_act, min_uni_act : in std_logic_vector(3 downto 0);
            sw_hora_dec, sw_hora_uni, sw_min_dec, sw_min_uni : in std_logic_vector(3 downto 0);
            modo_ajuste, key_cargar, key_ack : in std_logic;
            carga_hora_act, carga_min_act : out std_logic;
            alarma_hora_dec, alarma_hora_uni, alarma_min_dec, alarma_min_uni : out std_logic_vector(3 downto 0);
            alarma_activa : out std_logic
        );
    end component;

    component cronometro is
        port (
            clk, rst_n, pulso_1hz, key_marcha, key_reset : in std_logic;
            min_dec, min_uni, seg_dec, seg_uni : out std_logic_vector(3 downto 0)
        );
    end component;

    component antirebote is
        generic (CICLOS_ESTABLES : integer := 1000000);
        port (clk, rst_n, boton_n : in std_logic; pulso : out std_logic);
    end component;

    component bcd7seg is
        port (bcd : in std_logic_vector(3 downto 0); hex : out std_logic_vector(6 downto 0));
    end component;

    signal rst_n : std_logic := '1';

    signal pulso_1hz, pulso_1min, pulso_1hora : std_logic;

    signal seg_dec, seg_uni, min_dec, min_uni, hor_dec, hor_uni : std_logic_vector(3 downto 0);
    signal carry_seg, carry_min : std_logic;

    signal pulso_ack, pulso_cargar, pulso_marcha, pulso_reset_crono : std_logic;

    signal carga_hora_act, carga_min_act : std_logic;
    signal al_hora_dec, al_hora_uni, al_min_dec, al_min_uni : std_logic_vector(3 downto 0);
    signal alarma_activa : std_logic;

    signal cr_min_dec, cr_min_uni, cr_seg_dec, cr_seg_uni : std_logic_vector(3 downto 0);

    signal disp_hor_dec, disp_hor_uni, disp_min_dec, disp_min_uni, disp_seg_dec, disp_seg_uni : std_logic_vector(3 downto 0);

    signal sw_hora_dec, sw_hora_uni, sw_min_dec, sw_min_uni : std_logic_vector(3 downto 0);
begin
    -- switches de ajuste (dipswitches SW), en BCD
    sw_hora_uni <= SW(3 downto 0);
    sw_hora_dec <= "00" & SW(5 downto 4);
    sw_min_uni  <= SW(9 downto 6);
    sw_min_dec  <= "0" & SW(12 downto 10);

    -----------------------------------------------------------------
    -- Divisores de frecuencia
    -----------------------------------------------------------------
    u_div50: divisor_50
        port map (clk_50mhz => CLOCK_50, rst_n => rst_n, pulso_1hz => pulso_1hz);

    u_div60_min: divisor_60
        port map (clk => CLOCK_50, rst_n => rst_n, en => pulso_1hz, pulso_out => pulso_1min);

    u_div60_hor: divisor_60
        port map (clk => CLOCK_50, rst_n => rst_n, en => pulso_1min, pulso_out => pulso_1hora);

    -----------------------------------------------------------------
    -- Acumuladores de cuenta (hora actual)
    -----------------------------------------------------------------
    u_acum_seg: acumulador_59
        port map (
            clk => CLOCK_50, rst_n => rst_n, en => pulso_1hz, carga => '0',
            decenas_in => "0000", unidades_in => "0000",
            decenas => seg_dec, unidades => seg_uni, carry_out => carry_seg
        );

    u_acum_min: acumulador_59
        port map (
            clk => CLOCK_50, rst_n => rst_n, en => pulso_1min, carga => carga_min_act,
            decenas_in => sw_min_dec, unidades_in => sw_min_uni,
            decenas => min_dec, unidades => min_uni, carry_out => carry_min
        );

    u_acum_hor: acumulador_23
        port map (
            clk => CLOCK_50, rst_n => rst_n, en => pulso_1hora, carga => carga_hora_act,
            decenas_in => sw_hora_dec, unidades_in => sw_hora_uni,
            decenas => hor_dec, unidades => hor_uni
        );

    -----------------------------------------------------------------
    -- Pulsadores (anti-rebote)
    -----------------------------------------------------------------
    u_ack:   antirebote port map (clk => CLOCK_50, rst_n => rst_n, boton_n => KEY(0), pulso => pulso_ack);
    u_carga: antirebote port map (clk => CLOCK_50, rst_n => rst_n, boton_n => KEY(1), pulso => pulso_cargar);
    u_march: antirebote port map (clk => CLOCK_50, rst_n => rst_n, boton_n => KEY(2), pulso => pulso_marcha);
    u_reset: antirebote port map (clk => CLOCK_50, rst_n => rst_n, boton_n => KEY(3), pulso => pulso_reset_crono);

    -----------------------------------------------------------------
    -- Alarma
    -----------------------------------------------------------------
    u_alarma: alarma
        port map (
            clk => CLOCK_50, rst_n => rst_n, pulso_1hz => pulso_1hz,
            hora_dec_act => hor_dec, hora_uni_act => hor_uni,
            min_dec_act  => min_dec, min_uni_act  => min_uni,
            sw_hora_dec => sw_hora_dec, sw_hora_uni => sw_hora_uni,
            sw_min_dec  => sw_min_dec,  sw_min_uni  => sw_min_uni,
            modo_ajuste => SW(13), key_cargar => pulso_cargar, key_ack => pulso_ack,
            carga_hora_act => carga_hora_act, carga_min_act => carga_min_act,
            alarma_hora_dec => al_hora_dec, alarma_hora_uni => al_hora_uni,
            alarma_min_dec  => al_min_dec,  alarma_min_uni  => al_min_uni,
            alarma_activa => alarma_activa
        );

    LEDR(0) <= alarma_activa;

    -----------------------------------------------------------------
    -- Cronometro
    -----------------------------------------------------------------
    u_crono: cronometro
        port map (
            clk => CLOCK_50, rst_n => rst_n, pulso_1hz => pulso_1hz,
            key_marcha => pulso_marcha, key_reset => pulso_reset_crono,
            min_dec => cr_min_dec, min_uni => cr_min_uni,
            seg_dec => cr_seg_dec, seg_uni => cr_seg_uni
        );

    -----------------------------------------------------------------
    -- Selector de visualizacion: hora actual <-> hora de alarma
    -- (los HEX de segundos siempre muestran el cronometro? -> ver informe:
    --  se opto por mostrar hora/alarma en HEX5..HEX2 y reservar HEX1..HEX0
    --  para el cronometro no es posible simultaneo; en esta implementacion
    --  el selector SW(17) alterna reloj/alarma en todos los digitos)
    -----------------------------------------------------------------
    disp_hor_dec <= al_hora_dec when SW(17) = '1' else hor_dec;
    disp_hor_uni <= al_hora_uni when SW(17) = '1' else hor_uni;
    disp_min_dec <= al_min_dec  when SW(17) = '1' else min_dec;
    disp_min_uni <= al_min_uni  when SW(17) = '1' else min_uni;
    disp_seg_dec <= seg_dec;  -- la alarma no tiene segundos: se conservan los del reloj
    disp_seg_uni <= seg_uni;

    -----------------------------------------------------------------
    -- Decodificadores BCD -> 7 segmentos
    -----------------------------------------------------------------
    d0: bcd7seg port map (bcd => disp_seg_uni, hex => HEX0);
    d1: bcd7seg port map (bcd => disp_seg_dec, hex => HEX1);
    d2: bcd7seg port map (bcd => disp_min_uni, hex => HEX2);
    d3: bcd7seg port map (bcd => disp_min_dec, hex => HEX3);
    d4: bcd7seg port map (bcd => disp_hor_uni, hex => HEX4);
    d5: bcd7seg port map (bcd => disp_hor_dec, hex => HEX5);

end architecture rtl;
