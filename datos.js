// Contenido de naafi.mx. Este es el archivo que se edita al sacar algo nuevo.

// DISCOS: título | artista | ruta en Bandcamp (subdominio/album o track/nombre)
// El más nuevo va arriba. Su portada (400 x 400) se guarda en portadas/ con el número que sigue: 127.jpg, 128.jpg...
const DISCOS = `
Running / Supa Cheeks|OMAAR|omaarmusic/album/running-supa-cheeks
Tribal 2014|N.A.A.F.I|naafi/album/tribal-2014
Atrabancado|DNZA, Undrwght & Entrañas|dnza/album/atrabancado
Loss Index|Imaabs & Other Islands|imaabs/album/loss-index
Driving Force|WRACK|wrack90/album/driving-force
Cascabel|Marc Homer|marchomer/track/cascabel-2
Insurgencia|Nene Moné|nenemone/album/insurgencia
Se Picó|Cucarazha|cucarazha/track/se-pic
NXE 2|Endgame & Dj Narciso|endgamexo/album/nxe-2
Veneno|Haro|iamharo/album/veneno
PIRATA 7|N.A.A.F.I|naafi/album/pirata-7
Ravengue|Keynoise|keynoise/album/ravengue
SE LO WA METER|Three Corners|three33corners/track/se-lo-wa-meter
Sclera|Manuka Honey & T.NO|manuka-honey/track/sclera
Visions|BJF|djbjf/album/visions
Epic & Ella Quiere Party|DJMouse & Alan Rosales|alanrosales/album/epic-ella-quiere-party
Potpourri|Debit|yourdebit/album/potpourri
Kunuku|Candy Coup|candycoup/album/kunuku
TVNKVNTVN|Amantra, Genosidra|amantra1/album/tvnkvntvn
Tábano|LAO|laolaolao/track/t-bano
Soraya|Elika & Keynoise|elikair/album/soraya
Mechabatuca|Eisebelle|eisebelle/album/mechabatuca
Lotus Chasm & Tanaka|Sonia Calico & WRACK|wrack90/album/lotus-chasm-tanaka
Camomila|Lupone|lupone/track/camomila
VAI DJ + FORTY|Clementaum|clementaum/album/vai-dj-forty
TRIBAL 2025|N.A.A.F.I|naafi/album/tribal-2025
NAAFI.zip 2025|N.A.A.F.I|naafi/album/naafi-zip-2025
Rituales|Tufi|tufi/album/rituales
Abismo|Clap Freckles|clapfreckles/track/abismo
En El Fondo Hay asiento|Entrañas & Zunfo|entranas/track/en-el-fondo-hay-asiento
Ce Eh|jtamul|jtamulmusic/album/ce-eh
Na Pista|King Kami|kingkami01/track/na-pista
Hotwire|J. Córdova|jcordova/album/hotwire
Kaosmetrik|fransia 98|fransia98/album/kaosmetrik
Negdedunn - Mizik pou la Klib|Negdedunn|negdedunn/track/negdedunn-mizik-pou-la-klib
SUPE|WRACK|wrack90/album/supe
Laser Donker|DNZA|dnza/track/laser-donker
LUXURIA|FLOR2K & XXVENECO|flor2k/track/luxuria
Sin Afuera|Imaabs & Other Islands|imaabs/album/sin-afuera
Memory Index 3035|Microhm|microhm/track/memory-index-3035
Senssorial|Freebot|freebot/album/senssorial
CHAMA|TRA FO|tra-fo/album/chama
Gashadokuro|Candy Coup|candycoup/track/gashadokuro
Altar|Zutzut|zutzut/album/altar
CRIMINALA NEKIUCHEK|Goro|goro108/track/criminala-nekiuchek
Zozobra|Loe|loebeats/album/zozobra
Furia Bajío|Ruido con H|ruidoconh/track/furia-baj-o-2
BALKAN PRINCE CHRONICLES VOL. 2|Goro|goro108/album/balkan-prince-chronicles-vol-2
El Infierno|Dj Fucci & Jensen Interceptor|djfucci/album/el-infierno
Fragments|Blck Mamba|blckmamba/album/fragments
BADDDMANNN|WOST & Pedro Da Linha|wostmusic/track/badddmannn
Kings|OMAAR|omaarmusic/album/kings
Ceiba|juanny|dj-juanny/track/ceiba
Elixyr|Tatyana Jane|tatyanajane/album/elixyr
Tehuacán|El Chico Callado|elchicocallado/track/tehuac-n
Surge|MALO2K|malo2k/album/surge
BUZZBUZZ|WRACK|wrack90/track/buzzbuzz
Sinais Remixes|Bianca Oblivion & ONHELL|biancaoblivion/album/sinais-remixes
Sinais (The Glitch Mob Remix)|Bianca Oblivion & ONHELL|biancaoblivion/track/sinais-the-glitch-mob-remix
Chapultepec|LAO|laolaolao/album/chapultepec
Badda (Sinais VIP)|Bianca Oblivion|biancaoblivion/track/badda-sinais-vip
NAAFI.zip|N.A.A.F.I|naafi/album/naafi-zip
Santo Tambor|Nico|nicodf/track/santo-tambor
Sobrio|Isaac Soto|isaacsotomusic/album/sobrio
FRESEO|Dj Fucci|djfucci/track/freseo
Ñañaras|Loe|naafi/track/a-aras
PIRATA 666|V/A|naafi/album/pirata-666
Desgarradura|Abssys|abssys/album/desgarradura
Tinker|WRACK|wrack90/album/tinker
Sinais|Bianca Oblivion & ONHELL|biancaoblivion/track/sinais
Costa Brava|Imaabs & Merca Bae|imaabs/album/costa-brava
Milpa|Dj Fucci|djfucci/album/milpa
Formato Funky|OMAAR & Cid Rim|omaarmusic/track/formato-funky
Sendero|LAO|laolaolao/album/sendero-2
HA DA HE HE|Dj Babatr|djbabatr/track/ha-da-he-he
El fin de un mundo en común|Crisis|cr1s1s666/album/el-fin-de-un-mundo-en-com-n
Si|Nico|nicodf/album/si
Guacamaya|LAO & Dj Fucci|laolaolao/track/guacamaya
Pesadillas y caramelos|Moro la Flor|morolaflor/album/pesadillas-y-caramelos
Marcha|OMAAR|omaarmusic/album/marcha
MERDEKA|Animistic Beliefs|animisticbeliefs/album/merdeka
Vestigio|El Irreal Veintiuno|elirrealveintiuno/album/vestigio
PIRATA 5|V/A|naafi/album/pirata-5
Stamina|Bapari|bapari/album/stamina
Desire Path|Lila Tirando a Violeta|naafi/album/desire-path
Fauna|Dj Fucci|djfucci/album/fauna
SUCHITOTO|juanny|dj-juanny/album/suchitoto
A Time To Die|Angel-Ho|angelho/album/a-time-to-die
Descifrar|Imaabs|imaabs/album/descifrar-2
Industrial Princess|Manuka Honey|manuka-honey/album/industrial-princess
Drum Temple|OMAAR|omaarmusic/album/drum-temple
GET FREE|TYGAPAW|tygapaw/album/get-free
Fiebre|DNGDNGDNG / Dengue Dengue Dengue|denguedenguedengue/album/fiebre
Seguridad|Gaika|gaika/album/seguridad
Aguacero|Nick León|nicknoexit/album/aguacero
NAAFI X|V/A|naafi/album/naafi-x
Tierra del Fuego|TAYHANA|tayhana/album/tierra-del-fuego
Despertar 醒|WRACK|wrack90/album/despertar
SYSTEM|Debit|yourdebit/album/system
fake dói|LAO|laolaolao/track/fake-d-i
Turbio|Wasted Fates|wastedfates/album/turbio
Solo|LAO|laolaolao/track/solo
Time to Waste ft. Bclip|LAO|laolaolao/track/time-to-waste-ft-bclip
Vs|Defensa|naafi/album/vs
Testigo|Lechuga Zafiro|lechugazafiro/album/testigo
La Siniestra Extravagancia / Político Pobre|Espectro Caudillo|naafi/album/la-siniestra-extravagancia-pol-tico-pobre
Mundialero|Wasted Fates|wastedfates/album/mundialero
Animus|Debit|yourdebit/album/animus
TOTOTO RMXS|MC Bin Laden|naafi/album/tototo-rmxs
Progressive Tribes|OMAAR|omaarmusic/album/progressive-tribes
Tototo|MC Bin Laden|naafi/album/tototo
PIRATA 4|N.A.A.F.I|naafi/album/pirata-4-2
TRÅ|Füete Billete|naafi/album/tr
#Geminiss|Smurphy|naafi/album/geminiss
Catedral|LAO|laolaolao/album/catedral
Distancia|Imaabs|imaabs/album/distancia
Extravío|Imaabs|imaabs/album/extrav-o
GTR|OMAAR|omaarmusic/album/gtr
NO!|OMAAR|omaarmusic/album/no
La Devoración|Kali Mutsa & Imaabs|naafi/album/la-devoraci-n
NAAFI 2.0|V/A|naafi/album/naafi-20
Perfil|LAO|laolaolao/album/perfil
Placas|Zutzut|zutzut/album/placas
PIRATA 3|N.A.A.F.I|naafi/album/pirata-3
PIRATA 2|N.A.A.F.I|naafi/album/pirata-2
PIRATA|N.A.A.F.I|naafi/album/pirata
`;

// DESTACADOS: las láminas del carrusel, en orden. Fotos de 800 x 800.
const DESTACADOS = [
  { titulo: 'Running / Supa Cheeks', detalle: 'OMAAR', ruta: 'omaarmusic/album/running-supa-cheeks', foto: 'portadas/destacado.jpg' },
  { titulo: 'Atrabancado', detalle: 'DNZA, Undrwght & Entrañas', ruta: 'dnza/album/atrabancado', foto: 'portadas/d-atrabancado.jpg' },
  { titulo: 'Loss Index', detalle: 'Imaabs & Other Islands', ruta: 'imaabs/album/loss-index', foto: 'portadas/d-loss-index.jpg' },
  { titulo: 'Tribal 2014', detalle: '3 CD, $20 USD', ruta: 'naafi/album/tribal-2014', foto: 'tienda/d-tribal-2014.jpg' },
  { titulo: 'Loss Index', detalle: 'Imaabs & Other Islands. CD, $12 USD', ruta: 'imaabs/album/loss-index', foto: 'tienda/d-loss-index.jpg' },
];

// PRODUCTOS: título | tipo | precio en USD (vacío = agotado) | ruta en Bandcamp
// La foto es tienda/NN.jpg según su lugar en la lista, así que los productos nuevos van al final.
const PRODUCTOS = `
Tribal 2014|c3|20|naafi/album/tribal-2014
Imaabs & Other Islands, Loss Index|cd|12|imaabs/album/loss-index
DJ KEYCHAIN|ll||naafi/merch/dj-keychain
NAAFI RAFFLE|ri||naafi/merch/naafi-raffle-2
TRIBAL 2025|pl|35|naafi/merch/tribal-2025
NAAFI XV|pl|35|naafi/merch/naafi-xv
Raffle + NAAFI.zip|ri||naafi/merch/raffle-naafi-zip
HUAUTLA|pl||naafi/merch/huautla
★ LA NOCHE|pl||naafi/merch/la-noche
CAIFÁN|pl||naafi/merch/caif-n
NAAFI SUMMER RAFFLE 2023|ri||naafi/merch/naafi-summer-raffle-2023
ANGEL|pl|25|naafi/merch/angel
DOG|pl|25|naafi/merch/dog
NAAFI RAFFLE 2022|ri||naafi/merch/naafi-raffle-2022
NAAFI BPM TARGET HOODIE|su||naafi/merch/naafi-bpm-target-hoodie
NAAFI BPM TARGET|pl||naafi/merch/naafi-bpm-target
Animistic Beliefs, MERDEKA (2 × 12")|lp|35|animisticbeliefs/album/merdeka
NAAFI HOCICO|pl||naafi/merch/naafi-hocico
Lila Tirando a Violeta, Desire Path|oc||naafi/album/desire-path
Lila Tirando a Violeta, Desire Path|ca||naafi/album/desire-path
Imaabs, Descifrar|lp|25|imaabs/album/descifrar-2
Manuka Honey, Industrial Princess|pl||manuka-honey/merch/industrial-princess-limited-tshirt
OMAAR, Drum Temple|lp|25|omaarmusic/album/drum-temple
CD|pl|30|naafi/merch/cd
MAGIC|pl|30|naafi/merch/magic
NA*A*FI|pl||naafi/merch/na-a-fi
NAAFI PILL|pl||naafi/merch/naafi-pill
NAAFI SK8|pl||naafi/merch/naafi-sk8
NAAFI* CROP|pl||naafi/merch/naafi-crop
VINYL|pl|25|naafi/merch/vinyl
`;

// Tipos de producto: [español, inglés]
const TIPOS = {
  c3: ['3 CD', '3 CD'],
  cd: ['CD', 'CD'],
  lp: ['Vinilo', 'Vinyl'],
  pl: ['Playera', 'T-shirt'],
  su: ['Sudadera', 'Hoodie'],
  ca: ['Casete', 'Cassette'],
  ri: ['Rifa', 'Raffle'],
  ll: ['Llavero', 'Keychain'],
  oc: ['Ocarina', 'Ocarina'],
};
