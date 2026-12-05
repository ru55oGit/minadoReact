// "Uno por día", mismo criterio que enroscaloReact: un set fijo de
// puzzles que rota por fecha calendario (ancla + módulo), NO al azar en
// cada visita — todos los que entren el mismo día, en el mismo idioma,
// ven la misma pista. A diferencia de enroscalo (que arma un rosco de 7
// días distinto por semana), acá hay UN solo puzzle por día, así que el
// ciclo es directamente sobre la lista completa, sin la capa extra de
// "set semanal".
export type SupportedLanguage = "es" | "en" | "pt";

export interface DailyPuzzle {
  clueWords: string[];
  answer: string;
}

// Set normal, cíclico. Los sets en/pt no son traducciones literales del
// de es — son equivalentes propios en cada idioma (mismo criterio: 4
// pistas cortas que son hints hacia una palabra final relacionada). Sin
// tildes/cedillas en ningún idioma — simplifica el teclado y la
// validación (una sola capa, no hace falta un teclado especial por
// idioma como en enroscaloReact).
//
// 124 puzzles por idioma (4 meses de 31, arrancando el 1/1 — repite el
// ciclo cuando se agota, como enroscaloReact). Los 3 arrays de abajo
// (ES_PUZZLES/EN_PUZZLES_BY_CONCEPT/PT_PUZZLES) están en el MISMO orden
// de concepto (la entrada `i` de los tres es el mismo concepto en los 3
// idiomas) — pero el array de inglés que usa el juego se arma INVERTIDO
// más abajo (pedido real: "no quiero que en inglés coincidan con las de
// castellano... que en castellano vaya de 1 a x y en inglés vaya de x a
// 1" — así, el día que en es muestra el concepto más viejo del ciclo, en
// en muestra el más nuevo, y viceversa). Con 124 conceptos (número par)
// esto además garantiza que es/en NUNCA coincidan en el mismo día de
// TODO el ciclo (si fuera impar habría un único día de coincidencia en
// el medio — tampoco sería grave, como anticipó el pedido). pt sigue el
// mismo orden que es sin invertir — la pareja que no debía coincidir era
// es/en, no pt.
const ES_PUZZLES: DailyPuzzle[] = [
  // Mes 1 (31 — set original, sin cambios).
  { clueWords: ["FRUTA", "ROJA", "EDEN", "EVA"], answer: "MANZANA" },
  { clueWords: ["NOCHE", "CIELO", "FASE", "PLATA"], answer: "LUNA" },
  { clueWords: ["ITALIA", "QUESO", "MASA", "HORNO"], answer: "PIZZA" },
  { clueWords: ["ARENA", "SOL", "MAR", "VERANO"], answer: "PLAYA" },
  { clueWords: ["FELINO", "MAULLA", "BIGOTE", "AGIL"], answer: "GATO" },
  { clueWords: ["GRANO", "NEGRO", "TAZA", "AROMA"], answer: "CAFE" },
  { clueWords: ["BRILLA", "NOCTURNA", "LEJANA", "DESEO"], answer: "ESTRELLA" },
  { clueWords: ["LADRA", "FIEL", "HUESO", "CORRE"], answer: "PERRO" },
  { clueWords: ["NUBE", "GOTA", "MOJA", "CHARCO"], answer: "LLUVIA" },
  { clueWords: ["PAGINA", "LEER", "CUENTO", "TAPA"], answer: "LIBRO" },
  { clueWords: ["CIMA", "NIEVE", "ALTA", "ROCA"], answer: "MONTAÑA" },
  { clueWords: ["PROFUNDO", "OLA", "SALADO", "BALLENA"], answer: "OCEANO" },
  { clueWords: ["CUERDA", "ACORDE", "PUA", "MUSICO"], answer: "GUITARRA" },
  { clueWords: ["FRIO", "ABRIGO", "HELADO", "BUFANDA"], answer: "INVIERNO" },
  { clueWords: ["ARENA", "SECO", "CAMELLO", "DUNA"], answer: "DESIERTO" },
  { clueWords: ["MIEL", "PICA", "COLMENA", "VUELA"], answer: "ABEJA" },
  { clueWords: ["LENTA", "CAPARAZON", "REPTIL", "ISLA"], answer: "TORTUGA" },
  { clueWords: ["LAVA", "ERUPCION", "CENIZA", "MAGMA"], answer: "VOLCAN" },
  { clueWords: ["COLOR", "CIELO", "PUENTE", "PRISMA"], answer: "ARCOIRIS" },
  { clueWords: ["HORA", "MINUTO", "AGUJA", "DESPERTAR"], answer: "RELOJ" },
  { clueWords: ["REFLEJO", "VIDRIO", "IMAGEN", "CRISTAL"], answer: "ESPEJO" },
  { clueWords: ["FLOR", "PLANTA", "VERDE", "RIEGO"], answer: "JARDIN" },
  { clueWords: ["REY", "TORRE", "MURALLA", "REINO"], answer: "CASTILLO" },
  { clueWords: ["VIA", "VAGON", "ESTACION", "RIEL"], answer: "TREN" },
  { clueWords: ["VUELA", "PILOTO", "ALA", "AEROPUERTO"], answer: "AVION" },
  { clueWords: ["HIELO", "ANTARTIDA", "NADA", "PLUMAS"], answer: "PINGUINO" },
  { clueWords: ["FOSIL", "ANTIGUO", "GIGANTE", "EXTINTO"], answer: "DINOSAURIO" },
  { clueWords: ["METAL", "MAQUINA", "BOTON", "FUTURO"], answer: "ROBOT" },
  { clueWords: ["ROJO", "VERDE", "CALLE", "LUZ"], answer: "SEMAFORO" },
  { clueWords: ["GOTA", "MANGO", "TELA", "ABRIR"], answer: "PARAGUAS" },
  { clueWords: ["SALTA", "BOLSA", "AUSTRALIA", "CRIA"], answer: "CANGURO" },
  // Meses 2-4 (93 nuevos).
  { clueWords: ["TROMPA", "GRIS", "ENORME", "MARFIL"], answer: "ELEFANTE" },
  { clueWords: ["MELENA", "SABANA", "RUGE", "REY"], answer: "LEON" },
  { clueWords: ["RAYAS", "SELVA", "FEROZ", "NARANJA"], answer: "TIGRE" },
  { clueWords: ["CUELLO", "MANCHAS", "ALTA", "SABANA"], answer: "JIRAFA" },
  { clueWords: ["COLA", "RAMA", "BANANA", "TREPA"], answer: "MONO" },
  { clueWords: ["GALOPA", "CRIN", "HERRADURA", "JINETE"], answer: "CABALLO" },
  { clueWords: ["LECHE", "ESTABLO", "MUGE", "GRANJA"], answer: "VACA" },
  { clueWords: ["LANA", "BALIDO", "REBAÑO", "PASTOR"], answer: "OVEJA" },
  { clueWords: ["GRANJA", "BARRO", "GRUÑE", "ROSADO"], answer: "CERDO" },
  { clueWords: ["HUEVO", "PLUMAS", "CORRAL", "PICO"], answer: "GALLINA" },
  { clueWords: ["ESTANQUE", "PLUMAS", "NADA", "PICO"], answer: "PATO" },
  { clueWords: ["ALETA", "DIENTES", "OCEANO", "PELIGRO"], answer: "TIBURON" },
  { clueWords: ["TENTACULO", "TINTA", "OCHO", "MAR"], answer: "PULPO" },
  { clueWords: ["PINZA", "ARENA", "CAMINA", "CAPARAZON"], answer: "CANGREJO" },
  { clueWords: ["ALAS", "ORUGA", "COLOR", "VUELA"], answer: "MARIPOSA" },
  { clueWords: ["TELA", "OCHO", "PATAS", "TEJE"], answer: "ARAÑA" },
  { clueWords: ["HORMIGUERO", "FUERTE", "FILA", "TRABAJA"], answer: "HORMIGA" },
  { clueWords: ["QUESO", "COLA", "PEQUEÑO", "ESCONDE"], answer: "RATON" },
  { clueWords: ["OREJAS", "ZANAHORIA", "SALTA", "MADRIGUERA"], answer: "CONEJO" },
  { clueWords: ["ASTUTO", "COLA", "BOSQUE", "NARANJA"], answer: "ZORRO" },
  { clueWords: ["CASCARA", "GALLINA", "FRITO", "AMARILLO"], answer: "HUEVO" },
  { clueWords: ["VACA", "BLANCA", "VASO", "DESAYUNO"], answer: "LECHE" },
  { clueWords: ["CALIENTE", "CUCHARA", "PLATO", "VERDURA"], answer: "SOPA" },
  { clueWords: ["LECHUGA", "TOMATE", "FRESCA", "VERDE"], answer: "ENSALADA" },
  { clueWords: ["DULCE", "CACAO", "MARRON", "DERRITE"], answer: "CHOCOLATE" },
  { clueWords: ["VELAS", "CUMPLEAÑOS", "DULCE", "REBANADA"], answer: "TORTA" },
  { clueWords: ["VERANO", "SEMILLAS", "VERDE", "JUGOSA"], answer: "SANDIA" },
  { clueWords: ["AMARILLA", "CASCARA", "MONO", "CURVA"], answer: "BANANA" },
  { clueWords: ["CITRICO", "JUGO", "REDONDA", "VITAMINA"], answer: "NARANJA" },
  { clueWords: ["ACIDO", "AMARILLO", "JUGO", "CITRICO"], answer: "LIMON" },
  { clueWords: ["RACIMO", "VINO", "MORADA", "VID"], answer: "UVA" },
  { clueWords: ["NARANJA", "CONEJO", "RAIZ", "CRUJIENTE"], answer: "ZANAHORIA" },
  { clueWords: ["CORRIENTE", "PUENTE", "AGUA", "ORILLA"], answer: "RIO" },
  { clueWords: ["QUIETO", "ORILLA", "PESCA", "REFLEJO"], answer: "LAGO" },
  { clueWords: ["ARBOLES", "VERDE", "SENDERO", "SOMBRA"], answer: "BOSQUE" },
  { clueWords: ["SOPLA", "HOJAS", "COMETA", "FRESCO"], answer: "VIENTO" },
  { clueWords: ["RAYO", "TORMENTA", "RUIDO", "NUBE"], answer: "TRUENO" },
  { clueWords: ["BLANCA", "FRIO", "COPO", "INVIERNO"], answer: "NIEVE" },
  { clueWords: ["MAR", "PALMERA", "ARENA", "BARCO"], answer: "ISLA" },
  { clueWords: ["MONTAÑA", "VERDE", "RIO", "ANCHO"], answer: "VALLE" },
  { clueWords: ["OSCURA", "MURCIELAGO", "ROCA", "ECO"], answer: "CUEVA" },
  { clueWords: ["AGUA", "CAE", "RIO", "ESPUMA"], answer: "CASCADA" },
  { clueWords: ["FLORES", "BROTE", "TIBIO", "ABEJA"], answer: "PRIMAVERA" },
  { clueWords: ["HOJAS", "CAEN", "NARANJA", "FRESCO"], answer: "OTOÑO" },
  { clueWords: ["SENTARSE", "PATAS", "MESA", "MADERA"], answer: "SILLA" },
  { clueWords: ["COMER", "PATAS", "MANTEL", "SILLA"], answer: "MESA" },
  { clueWords: ["DORMIR", "ALMOHADA", "SABANA", "DESCANSO"], answer: "CAMA" },
  { clueWords: ["ABRE", "CIERRA", "BISAGRA", "ENTRADA"], answer: "PUERTA" },
  { clueWords: ["VIDRIO", "CORTINA", "LUZ", "MARCO"], answer: "VENTANA" },
  { clueWords: ["CERRADURA", "METAL", "ABRE", "BOLSILLO"], answer: "LLAVE" },
  { clueWords: ["LUZ", "MESA", "BOMBILLA", "SOMBRA"], answer: "LAMPARA" },
  { clueWords: ["LLAMA", "PANTALLA", "TIMBRE", "BOLSILLO"], answer: "TELEFONO" },
  { clueWords: ["TECLADO", "PANTALLA", "RATON", "PROGRAMA"], answer: "COMPUTADORA" },
  { clueWords: ["FOTO", "LENTE", "FLASH", "RECUERDO"], answer: "CAMARA" },
  { clueWords: ["ESCUELA", "CORREA", "LIBROS", "ESPALDA"], answer: "MOCHILA" },
  { clueWords: ["CORTA", "PAPEL", "FILO", "MANGO"], answer: "TIJERA" },
  { clueWords: ["MINA", "GOMA", "DIBUJO", "MADERA"], answer: "LAPIZ" },
  { clueWords: ["HOJAS", "ESCUELA", "TAPA", "ESPIRAL"], answer: "CUADERNO" },
  { clueWords: ["RUEDA", "MOTOR", "VOLANTE", "RUTA"], answer: "AUTO" },
  { clueWords: ["PEDAL", "RUEDA", "CASCO", "CADENA"], answer: "BICICLETA" },
  { clueWords: ["PASAJEROS", "PARADA", "RUTA", "ASIENTO"], answer: "AUTOBUS" },
  { clueWords: ["VELA", "PUERTO", "AGUA", "TIMON"], answer: "BARCO" },
  { clueWords: ["PROFUNDO", "PERISCOPIO", "MAR", "SUMERGE"], answer: "SUBMARINO" },
  { clueWords: ["HELICE", "VUELA", "RESCATE", "RUIDOSO"], answer: "HELICOPTERO" },
  { clueWords: ["CASCO", "VELOZ", "MANUBRIO", "RUIDOSA"], answer: "MOTO" },
  { clueWords: ["CARGA", "GRANDE", "RUTA", "REMOLQUE"], answer: "CAMION" },
  { clueWords: ["LATE", "SANGRE", "AMOR", "PECHO"], answer: "CORAZON" },
  { clueWords: ["ZAPATO", "CAMINA", "DEDOS", "SUELA"], answer: "PIE" },
  { clueWords: ["BLANCO", "MUERDE", "CEPILLO", "SONRISA"], answer: "DIENTE" },
  { clueWords: ["MIRA", "PARPADO", "COLOR", "VE"], answer: "OJO" },
  { clueWords: ["HOSPITAL", "RECETA", "BATA", "CURA"], answer: "MEDICO" },
  { clueWords: ["ENFERMERA", "CAMILLA", "URGENCIA", "CURA"], answer: "HOSPITAL" },
  { clueWords: ["CALOR", "AMANECER", "RAYO", "VERANO"], answer: "SOL" },
  { clueWords: ["DESPEGA", "COMBUSTIBLE", "ESPACIO", "LLAMA"], answer: "COHETE" },
  { clueWords: ["ORBITA", "REDONDO", "SISTEMA", "LUNA"], answer: "PLANETA" },
  { clueWords: ["COLA", "HIELO", "ESPACIO", "BRILLA"], answer: "COMETA" },
  { clueWords: ["LENTE", "ESTRELLA", "OBSERVA", "CIELO"], answer: "TELESCOPIO" },
  { clueWords: ["TECLAS", "MUSICA", "NEGRAS", "BLANCAS"], answer: "PIANO" },
  { clueWords: ["GOLPEA", "RITMO", "BAQUETA", "SONIDO"], answer: "TAMBOR" },
  { clueWords: ["ARCO", "CUERDA", "MUSICA", "MADERA"], answer: "VIOLIN" },
  { clueWords: ["PINCEL", "COLOR", "LIENZO", "ARTISTA"], answer: "PINTURA" },
  { clueWords: ["MUSICA", "RITMO", "PAREJA", "FIESTA"], answer: "BAILE" },
  { clueWords: ["BALON", "CANCHA", "GOL", "EQUIPO"], answer: "FUTBOL" },
  { clueWords: ["CANASTA", "CANCHA", "REBOTE", "EQUIPO"], answer: "BALONCESTO" },
  { clueWords: ["RAQUETA", "RED", "PELOTA", "CANCHA"], answer: "TENIS" },
  { clueWords: ["PISCINA", "BRAZADA", "AGUA", "NADADOR"], answer: "NATACION" },
  { clueWords: ["TABLERO", "REY", "PEON", "ESTRATEGIA"], answer: "AJEDREZ" },
  { clueWords: ["PIEZAS", "ARMAR", "IMAGEN", "PACIENCIA"], answer: "ROMPECABEZAS" },
  { clueWords: ["MAESTRA", "PUPITRE", "TAREA", "RECREO"], answer: "ESCUELA" },
  { clueWords: ["RIO", "CRUZA", "ARCO", "CONECTA"], answer: "PUENTE" },
  { clueWords: ["COSTA", "LUZ", "BARCO", "TORRE"], answer: "FARO" },
  { clueWords: ["ALTA", "ESCALERA", "VISTA", "PIEDRA"], answer: "TORRE" },
  { clueWords: ["PUESTO", "VENDEDOR", "FRUTA", "PRECIO"], answer: "MERCADO" },
];

// Mismo orden de CONCEPTO que ES_PUZZLES de arriba y PT_PUZZLES de abajo
// (la entrada `i` traduce ES_PUZZLES[i]) — el orden en que REALMENTE se
// juega en inglés sale de invertir este array entero (ver DAILY_PUZZLES
// más abajo), no del orden en que está escrito acá.
const EN_PUZZLES_BY_CONCEPT: DailyPuzzle[] = [
  { clueWords: ["FRUIT", "RED", "EDEN", "EVE"], answer: "APPLE" },
  { clueWords: ["NIGHT", "SKY", "PHASE", "SILVER"], answer: "MOON" },
  { clueWords: ["ITALY", "CHEESE", "DOUGH", "OVEN"], answer: "PIZZA" },
  { clueWords: ["SAND", "SUN", "SEA", "SUMMER"], answer: "BEACH" },
  { clueWords: ["FELINE", "MEOWS", "WHISKER", "AGILE"], answer: "CAT" },
  { clueWords: ["BEAN", "BLACK", "MUG", "AROMA"], answer: "COFFEE" },
  { clueWords: ["SHINE", "DISTANT", "WISH", "SPARKLE"], answer: "STAR" },
  { clueWords: ["BARKS", "LOYAL", "BONE", "RUNS"], answer: "DOG" },
  { clueWords: ["CLOUD", "DROP", "PUDDLE", "WET"], answer: "RAIN" },
  { clueWords: ["PAGE", "READ", "STORY", "COVER"], answer: "BOOK" },
  { clueWords: ["PEAK", "SNOW", "HIGH", "ROCK"], answer: "MOUNTAIN" },
  { clueWords: ["DEEP", "WAVE", "SALTY", "WHALE"], answer: "OCEAN" },
  { clueWords: ["STRING", "CHORD", "PICK", "MUSIC"], answer: "GUITAR" },
  { clueWords: ["COLD", "COAT", "FROST", "SCARF"], answer: "WINTER" },
  { clueWords: ["SAND", "DRY", "CAMEL", "DUNE"], answer: "DESERT" },
  { clueWords: ["HONEY", "STING", "HIVE", "BUZZ"], answer: "BEE" },
  { clueWords: ["SLOW", "SHELL", "REPTILE", "POND"], answer: "TURTLE" },
  { clueWords: ["LAVA", "ERUPT", "ASH", "MAGMA"], answer: "VOLCANO" },
  { clueWords: ["COLOR", "SKY", "ARCH", "PRISM"], answer: "RAINBOW" },
  { clueWords: ["HOUR", "MINUTE", "HAND", "ALARM"], answer: "CLOCK" },
  { clueWords: ["REFLECT", "GLASS", "IMAGE", "WALL"], answer: "MIRROR" },
  { clueWords: ["FLOWER", "PLANT", "GREEN", "WATER"], answer: "GARDEN" },
  { clueWords: ["KING", "TOWER", "WALL", "REALM"], answer: "CASTLE" },
  { clueWords: ["TRACK", "CAR", "STATION", "RAIL"], answer: "TRAIN" },
  { clueWords: ["FLY", "SKY", "PILOT", "WING"], answer: "PLANE" },
  { clueWords: ["ICE", "COLD", "ANTARCTIC", "SWIM"], answer: "PENGUIN" },
  { clueWords: ["FOSSIL", "ANCIENT", "HUGE", "EXTINCT"], answer: "DINOSAUR" },
  { clueWords: ["METAL", "MACHINE", "BUTTON", "FUTURE"], answer: "ROBOT" },
  { clueWords: ["RED", "GREEN", "STREET", "LIGHT"], answer: "STOPLIGHT" },
  { clueWords: ["RAIN", "OPEN", "HANDLE", "CLOTH"], answer: "UMBRELLA" },
  { clueWords: ["JUMP", "POUCH", "AUSTRALIA", "BABY"], answer: "KANGAROO" },
  { clueWords: ["TRUNK", "GRAY", "HUGE", "IVORY"], answer: "ELEPHANT" },
  { clueWords: ["MANE", "SAVANNA", "ROARS", "KING"], answer: "LION" },
  { clueWords: ["STRIPES", "JUNGLE", "FIERCE", "ORANGE"], answer: "TIGER" },
  { clueWords: ["NECK", "SPOTS", "TALL", "SAVANNA"], answer: "GIRAFFE" },
  { clueWords: ["TAIL", "BRANCH", "BANANA", "CLIMBS"], answer: "MONKEY" },
  { clueWords: ["GALLOP", "MANE", "HORSESHOE", "RIDER"], answer: "HORSE" },
  { clueWords: ["MILK", "BARN", "MOOS", "FARM"], answer: "COW" },
  { clueWords: ["WOOL", "BLEATS", "FLOCK", "SHEPHERD"], answer: "SHEEP" },
  { clueWords: ["FARM", "MUD", "OINKS", "PINK"], answer: "PIG" },
  { clueWords: ["EGG", "FEATHERS", "COOP", "BEAK"], answer: "CHICKEN" },
  { clueWords: ["POND", "FEATHERS", "SWIMS", "BEAK"], answer: "DUCK" },
  { clueWords: ["FIN", "TEETH", "OCEAN", "DANGER"], answer: "SHARK" },
  { clueWords: ["TENTACLE", "INK", "EIGHT", "SEA"], answer: "OCTOPUS" },
  { clueWords: ["CLAW", "SAND", "WALKS", "SHELL"], answer: "CRAB" },
  { clueWords: ["WINGS", "CATERPILLAR", "COLOR", "FLIES"], answer: "BUTTERFLY" },
  { clueWords: ["WEB", "EIGHT", "LEGS", "WEAVES"], answer: "SPIDER" },
  { clueWords: ["ANTHILL", "STRONG", "LINE", "WORKS"], answer: "ANT" },
  { clueWords: ["CHEESE", "TAIL", "SMALL", "HIDES"], answer: "MOUSE" },
  { clueWords: ["EARS", "CARROT", "HOPS", "BURROW"], answer: "RABBIT" },
  { clueWords: ["CLEVER", "TAIL", "FOREST", "ORANGE"], answer: "FOX" },
  { clueWords: ["SHELL", "CHICKEN", "FRIED", "YELLOW"], answer: "EGG" },
  { clueWords: ["COW", "WHITE", "GLASS", "BREAKFAST"], answer: "MILK" },
  { clueWords: ["HOT", "SPOON", "BOWL", "VEGETABLE"], answer: "SOUP" },
  { clueWords: ["LETTUCE", "TOMATO", "FRESH", "GREEN"], answer: "SALAD" },
  { clueWords: ["SWEET", "COCOA", "BROWN", "MELTS"], answer: "CHOCOLATE" },
  { clueWords: ["CANDLES", "BIRTHDAY", "SWEET", "SLICE"], answer: "CAKE" },
  { clueWords: ["SUMMER", "SEEDS", "GREEN", "JUICY"], answer: "WATERMELON" },
  { clueWords: ["YELLOW", "PEEL", "MONKEY", "CURVED"], answer: "BANANA" },
  { clueWords: ["CITRUS", "JUICE", "ROUND", "VITAMIN"], answer: "ORANGE" },
  { clueWords: ["SOUR", "YELLOW", "JUICE", "CITRUS"], answer: "LEMON" },
  { clueWords: ["BUNCH", "WINE", "PURPLE", "VINE"], answer: "GRAPE" },
  { clueWords: ["ORANGE", "RABBIT", "ROOT", "CRUNCHY"], answer: "CARROT" },
  { clueWords: ["CURRENT", "BRIDGE", "WATER", "BANK"], answer: "RIVER" },
  { clueWords: ["STILL", "SHORE", "FISHING", "REFLECTION"], answer: "LAKE" },
  { clueWords: ["TREES", "GREEN", "TRAIL", "SHADE"], answer: "FOREST" },
  { clueWords: ["BLOWS", "LEAVES", "KITE", "BREEZE"], answer: "WIND" },
  { clueWords: ["LIGHTNING", "STORM", "NOISE", "CLOUD"], answer: "THUNDER" },
  { clueWords: ["WHITE", "COLD", "FLAKE", "WINTER"], answer: "SNOW" },
  { clueWords: ["SEA", "PALM", "SAND", "BOAT"], answer: "ISLAND" },
  { clueWords: ["MOUNTAIN", "GREEN", "RIVER", "WIDE"], answer: "VALLEY" },
  { clueWords: ["DARK", "BAT", "ROCK", "ECHO"], answer: "CAVE" },
  { clueWords: ["WATER", "FALLS", "RIVER", "FOAM"], answer: "WATERFALL" },
  { clueWords: ["FLOWERS", "BLOOM", "MILD", "BEE"], answer: "SPRING" },
  { clueWords: ["LEAVES", "FALL", "ORANGE", "COOL"], answer: "AUTUMN" },
  { clueWords: ["SIT", "LEGS", "TABLE", "WOOD"], answer: "CHAIR" },
  { clueWords: ["EAT", "LEGS", "CLOTH", "CHAIR"], answer: "TABLE" },
  { clueWords: ["SLEEP", "PILLOW", "SHEET", "REST"], answer: "BED" },
  { clueWords: ["OPENS", "CLOSES", "HINGE", "ENTRANCE"], answer: "DOOR" },
  { clueWords: ["GLASS", "CURTAIN", "LIGHT", "FRAME"], answer: "WINDOW" },
  { clueWords: ["LOCK", "METAL", "OPENS", "POCKET"], answer: "KEY" },
  { clueWords: ["LIGHT", "DESK", "BULB", "SHADE"], answer: "LAMP" },
  { clueWords: ["CALLS", "SCREEN", "RING", "POCKET"], answer: "PHONE" },
  { clueWords: ["KEYBOARD", "SCREEN", "MOUSE", "PROGRAM"], answer: "COMPUTER" },
  { clueWords: ["PHOTO", "LENS", "FLASH", "MEMORY"], answer: "CAMERA" },
  { clueWords: ["SCHOOL", "STRAP", "BOOKS", "SHOULDER"], answer: "BACKPACK" },
  { clueWords: ["CUTS", "PAPER", "BLADE", "HANDLE"], answer: "SCISSORS" },
  { clueWords: ["LEAD", "ERASER", "DRAWING", "WOOD"], answer: "PENCIL" },
  { clueWords: ["PAGES", "SCHOOL", "COVER", "SPIRAL"], answer: "NOTEBOOK" },
  { clueWords: ["WHEEL", "ENGINE", "STEERING", "ROAD"], answer: "CAR" },
  { clueWords: ["PEDAL", "WHEEL", "HELMET", "CHAIN"], answer: "BICYCLE" },
  { clueWords: ["PASSENGERS", "STOP", "ROUTE", "SEAT"], answer: "BUS" },
  { clueWords: ["SAIL", "PORT", "WATER", "RUDDER"], answer: "BOAT" },
  { clueWords: ["DEEP", "PERISCOPE", "SEA", "DIVES"], answer: "SUBMARINE" },
  { clueWords: ["ROTOR", "FLIES", "RESCUE", "LOUD"], answer: "HELICOPTER" },
  { clueWords: ["HELMET", "FAST", "HANDLEBAR", "LOUD"], answer: "MOTORCYCLE" },
  { clueWords: ["CARGO", "BIG", "ROAD", "TRAILER"], answer: "TRUCK" },
  { clueWords: ["BEATS", "BLOOD", "LOVE", "CHEST"], answer: "HEART" },
  { clueWords: ["SHOE", "WALKS", "TOES", "SOLE"], answer: "FOOT" },
  { clueWords: ["WHITE", "BITES", "BRUSH", "SMILE"], answer: "TOOTH" },
  { clueWords: ["LOOKS", "EYELID", "COLOR", "SEES"], answer: "EYE" },
  { clueWords: ["HOSPITAL", "PRESCRIPTION", "COAT", "CURE"], answer: "DOCTOR" },
  { clueWords: ["NURSE", "STRETCHER", "EMERGENCY", "CURE"], answer: "HOSPITAL" },
  { clueWords: ["HEAT", "SUNRISE", "RAY", "SUMMER"], answer: "SUN" },
  { clueWords: ["LAUNCH", "FUEL", "SPACE", "FLAME"], answer: "ROCKET" },
  { clueWords: ["ORBIT", "ROUND", "SYSTEM", "MOON"], answer: "PLANET" },
  { clueWords: ["TAIL", "ICE", "SPACE", "SHINES"], answer: "COMET" },
  { clueWords: ["LENS", "STAR", "OBSERVE", "SKY"], answer: "TELESCOPE" },
  { clueWords: ["KEYS", "MUSIC", "BLACK", "WHITE"], answer: "PIANO" },
  { clueWords: ["HITS", "RHYTHM", "STICK", "SOUND"], answer: "DRUM" },
  { clueWords: ["BOW", "STRING", "MUSIC", "WOOD"], answer: "VIOLIN" },
  { clueWords: ["BRUSH", "COLOR", "CANVAS", "ARTIST"], answer: "PAINTING" },
  { clueWords: ["MUSIC", "RHYTHM", "PARTNER", "PARTY"], answer: "DANCE" },
  { clueWords: ["BALL", "FIELD", "GOAL", "TEAM"], answer: "SOCCER" },
  { clueWords: ["HOOP", "COURT", "BOUNCE", "TEAM"], answer: "BASKETBALL" },
  { clueWords: ["RACKET", "NET", "BALL", "COURT"], answer: "TENNIS" },
  { clueWords: ["POOL", "STROKE", "WATER", "SWIMMER"], answer: "SWIMMING" },
  { clueWords: ["BOARD", "KING", "PAWN", "STRATEGY"], answer: "CHESS" },
  { clueWords: ["PIECES", "ASSEMBLE", "PICTURE", "PATIENCE"], answer: "PUZZLE" },
  { clueWords: ["TEACHER", "DESK", "HOMEWORK", "RECESS"], answer: "SCHOOL" },
  { clueWords: ["RIVER", "CROSS", "ARCH", "CONNECTS"], answer: "BRIDGE" },
  { clueWords: ["COAST", "LIGHT", "SHIP", "TOWER"], answer: "LIGHTHOUSE" },
  { clueWords: ["TALL", "STAIRS", "VIEW", "STONE"], answer: "TOWER" },
  { clueWords: ["STALL", "SELLER", "FRUIT", "PRICE"], answer: "MARKET" },
];

// Mismo criterio que arriba (orden de concepto, no de ciclo real).
const PT_PUZZLES: DailyPuzzle[] = [
  { clueWords: ["FRUTA", "VERMELHA", "PEQUENA", "DOCE"], answer: "CEREJA" },
  { clueWords: ["NOITE", "CEU", "FASE", "PRATA"], answer: "LUA" },
  { clueWords: ["ITALIA", "QUEIJO", "MASSA", "FORNO"], answer: "PIZZA" },
  { clueWords: ["AREIA", "SOL", "MAR", "VERAO"], answer: "PRAIA" },
  { clueWords: ["FELINO", "MIADO", "BIGODE", "AGIL"], answer: "GATO" },
  { clueWords: ["GRAO", "PRETO", "XICARA", "AROMA"], answer: "CAFE" },
  { clueWords: ["BRILHA", "NOTURNA", "DISTANTE", "DESEJO"], answer: "ESTRELA" },
  { clueWords: ["LATE", "FIEL", "OSSO", "CORRE"], answer: "CACHORRO" },
  { clueWords: ["NUVEM", "GOTA", "MOLHA", "POCA"], answer: "CHUVA" },
  { clueWords: ["PAGINA", "LER", "HISTORIA", "CAPA"], answer: "LIVRO" },
  { clueWords: ["TOPO", "NEVE", "ALTA", "PEDRA"], answer: "MONTANHA" },
  { clueWords: ["FUNDO", "ONDA", "SALGADO", "BALEIA"], answer: "OCEANO" },
  { clueWords: ["CORDA", "ACORDE", "PALHETA", "MUSICA"], answer: "VIOLAO" },
  { clueWords: ["FRIO", "CASACO", "GELO", "CACHECOL"], answer: "INVERNO" },
  { clueWords: ["AREIA", "SECO", "CAMELO", "DUNA"], answer: "DESERTO" },
  { clueWords: ["MEL", "FERROA", "COLMEIA", "VOA"], answer: "ABELHA" },
  { clueWords: ["LENTA", "CASCO", "REPTIL", "LAGOA"], answer: "TARTARUGA" },
  { clueWords: ["LAVA", "ERUPCAO", "CINZA", "MAGMA"], answer: "VULCAO" },
  { clueWords: ["COR", "CEU", "PONTE", "PRISMA"], answer: "ARCOIRIS" },
  { clueWords: ["HORA", "MINUTO", "PONTEIRO", "DESPERTADOR"], answer: "RELOGIO" },
  { clueWords: ["REFLEXO", "VIDRO", "IMAGEM", "PAREDE"], answer: "ESPELHO" },
  { clueWords: ["FLOR", "PLANTA", "VERDE", "REGA"], answer: "JARDIM" },
  { clueWords: ["REI", "TORRE", "MURALHA", "REINO"], answer: "CASTELO" },
  { clueWords: ["TRILHO", "VAGAO", "ESTACAO", "FERRO"], answer: "TREM" },
  { clueWords: ["VOA", "PILOTO", "ASA", "AEROPORTO"], answer: "AVIAO" },
  { clueWords: ["GELO", "ANTARTIDA", "NADA", "PENAS"], answer: "PINGUIM" },
  { clueWords: ["FOSSIL", "ANTIGO", "GIGANTE", "EXTINTO"], answer: "DINOSSAURO" },
  { clueWords: ["METAL", "MAQUINA", "BOTAO", "FUTURO"], answer: "ROBO" },
  { clueWords: ["VERMELHO", "VERDE", "RUA", "LUZ"], answer: "SEMAFORO" },
  { clueWords: ["CHUVA", "ABRE", "CABO", "TECIDO"], answer: "GUARDACHUVA" },
  { clueWords: ["PULA", "BOLSA", "AUSTRALIA", "FILHOTE"], answer: "CANGURU" },
  { clueWords: ["TROMBA", "CINZA", "ENORME", "MARFIM"], answer: "ELEFANTE" },
  { clueWords: ["JUBA", "SAVANA", "RUGE", "REI"], answer: "LEAO" },
  { clueWords: ["LISTRAS", "SELVA", "FEROZ", "LARANJA"], answer: "TIGRE" },
  { clueWords: ["PESCOCO", "MANCHAS", "ALTA", "SAVANA"], answer: "GIRAFA" },
  { clueWords: ["RABO", "GALHO", "BANANA", "SOBE"], answer: "MACACO" },
  { clueWords: ["GALOPA", "CRINA", "FERRADURA", "CAVALEIRO"], answer: "CAVALO" },
  { clueWords: ["LEITE", "ESTABULO", "MUGE", "FAZENDA"], answer: "VACA" },
  { clueWords: ["MACIA", "BALIDO", "REBANHO", "PASTOR"], answer: "OVELHA" },
  { clueWords: ["FAZENDA", "LAMA", "GRUNHE", "ROSA"], answer: "PORCO" },
  { clueWords: ["OVO", "PENAS", "GALINHEIRO", "BICO"], answer: "GALINHA" },
  { clueWords: ["LAGO", "PENAS", "NADA", "BICO"], answer: "PATO" },
  { clueWords: ["NADADEIRA", "DENTES", "OCEANO", "PERIGO"], answer: "TUBARAO" },
  { clueWords: ["TENTACULO", "TINTA", "OITO", "MAR"], answer: "POLVO" },
  { clueWords: ["PINCA", "AREIA", "ANDA", "CASCO"], answer: "CARANGUEJO" },
  { clueWords: ["ASAS", "LAGARTA", "COR", "VOA"], answer: "BORBOLETA" },
  { clueWords: ["TEIA", "OITO", "PATAS", "TECE"], answer: "ARANHA" },
  { clueWords: ["FORMIGUEIRO", "FORTE", "FILA", "TRABALHA"], answer: "FORMIGA" },
  { clueWords: ["QUEIJO", "RABO", "PEQUENO", "ESCONDE"], answer: "RATO" },
  { clueWords: ["ORELHAS", "CENOURA", "PULA", "TOCA"], answer: "COELHO" },
  { clueWords: ["ESPERTA", "RABO", "FLORESTA", "LARANJA"], answer: "RAPOSA" },
  { clueWords: ["CASCA", "GALINHA", "FRITO", "AMARELO"], answer: "OVO" },
  { clueWords: ["VACA", "BRANCO", "COPO", "MANHA"], answer: "LEITE" },
  { clueWords: ["QUENTE", "COLHER", "PRATO", "LEGUME"], answer: "SOPA" },
  { clueWords: ["ALFACE", "TOMATE", "FRESCA", "VERDE"], answer: "SALADA" },
  { clueWords: ["DOCE", "CACAU", "MARROM", "DERRETE"], answer: "CHOCOLATE" },
  { clueWords: ["VELAS", "ANIVERSARIO", "DOCE", "FATIA"], answer: "BOLO" },
  { clueWords: ["VERAO", "SEMENTES", "VERDE", "SUCULENTA"], answer: "MELANCIA" },
  { clueWords: ["AMARELA", "CASCA", "MACACO", "CURVA"], answer: "BANANA" },
  { clueWords: ["CITRICO", "SUCO", "REDONDA", "VITAMINA"], answer: "LARANJA" },
  { clueWords: ["AZEDO", "AMARELO", "SUCO", "CITRICO"], answer: "LIMAO" },
  { clueWords: ["CACHO", "VINHO", "ROXA", "VIDEIRA"], answer: "UVA" },
  { clueWords: ["LARANJA", "COELHO", "RAIZ", "CROCANTE"], answer: "CENOURA" },
  { clueWords: ["CORRENTE", "PONTE", "AGUA", "MARGEM"], answer: "RIO" },
  { clueWords: ["QUIETO", "MARGEM", "PESCA", "REFLEXO"], answer: "LAGO" },
  { clueWords: ["ARVORES", "VERDE", "TRILHA", "SOMBRA"], answer: "FLORESTA" },
  { clueWords: ["SOPRA", "FOLHAS", "PIPA", "FRESCO"], answer: "VENTO" },
  { clueWords: ["RAIO", "TEMPESTADE", "BARULHO", "NUVEM"], answer: "TROVAO" },
  { clueWords: ["BRANCA", "FRIO", "FLOCO", "INVERNO"], answer: "NEVE" },
  { clueWords: ["MAR", "PALMEIRA", "AREIA", "BARCO"], answer: "ILHA" },
  { clueWords: ["MONTANHA", "VERDE", "RIO", "LARGO"], answer: "VALE" },
  { clueWords: ["ESCURA", "MORCEGO", "ROCHA", "ECO"], answer: "CAVERNA" },
  { clueWords: ["AGUA", "CAI", "RIO", "ESPUMA"], answer: "CACHOEIRA" },
  { clueWords: ["FLORES", "BROTO", "AMENO", "ABELHA"], answer: "PRIMAVERA" },
  { clueWords: ["FOLHAS", "CAEM", "LARANJA", "FRESCO"], answer: "OUTONO" },
  { clueWords: ["SENTAR", "PERNAS", "MESA", "MADEIRA"], answer: "CADEIRA" },
  { clueWords: ["COMER", "PERNAS", "TOALHA", "CADEIRA"], answer: "MESA" },
  { clueWords: ["DORMIR", "TRAVESSEIRO", "LENCOL", "DESCANSO"], answer: "CAMA" },
  { clueWords: ["ABRE", "FECHA", "DOBRADICA", "ENTRADA"], answer: "PORTA" },
  { clueWords: ["VIDRO", "CORTINA", "LUZ", "MOLDURA"], answer: "JANELA" },
  { clueWords: ["FECHADURA", "METAL", "ABRE", "BOLSO"], answer: "CHAVE" },
  { clueWords: ["LUZ", "MESA", "BULBO", "SOMBRA"], answer: "LAMPADA" },
  { clueWords: ["LIGA", "TELA", "TOQUE", "BOLSO"], answer: "TELEFONE" },
  { clueWords: ["TECLADO", "TELA", "MOUSE", "PROGRAMA"], answer: "COMPUTADOR" },
  { clueWords: ["FOTO", "LENTE", "FLASH", "LEMBRANCA"], answer: "CAMERA" },
  { clueWords: ["ESCOLA", "ALCA", "LIVROS", "COSTAS"], answer: "MOCHILA" },
  { clueWords: ["CORTA", "PAPEL", "LAMINA", "CABO"], answer: "TESOURA" },
  { clueWords: ["GRAFITE", "BORRACHA", "DESENHO", "MADEIRA"], answer: "LAPIS" },
  { clueWords: ["FOLHAS", "ESCOLA", "CAPA", "ESPIRAL"], answer: "CADERNO" },
  { clueWords: ["RODA", "MOTOR", "VOLANTE", "ESTRADA"], answer: "CARRO" },
  { clueWords: ["PEDAL", "RODA", "CAPACETE", "CORRENTE"], answer: "BICICLETA" },
  { clueWords: ["PASSAGEIROS", "PARADA", "ROTA", "ASSENTO"], answer: "ONIBUS" },
  { clueWords: ["VELA", "PORTO", "AGUA", "LEME"], answer: "BARCO" },
  { clueWords: ["PROFUNDO", "PERISCOPIO", "MAR", "MERGULHA"], answer: "SUBMARINO" },
  { clueWords: ["HELICE", "VOA", "RESGATE", "BARULHENTO"], answer: "HELICOPTERO" },
  { clueWords: ["CAPACETE", "VELOZ", "GUIDAO", "BARULHENTA"], answer: "MOTO" },
  { clueWords: ["CARGA", "GRANDE", "ESTRADA", "REBOQUE"], answer: "CAMINHAO" },
  { clueWords: ["BATE", "SANGUE", "AMOR", "PEITO"], answer: "CORACAO" },
  { clueWords: ["SAPATO", "CAMINHA", "DEDOS", "SOLA"], answer: "PE" },
  { clueWords: ["BRANCO", "MORDE", "ESCOVA", "SORRISO"], answer: "DENTE" },
  { clueWords: ["OLHA", "PALPEBRA", "COR", "VE"], answer: "OLHO" },
  { clueWords: ["HOSPITAL", "RECEITA", "JALECO", "CURA"], answer: "MEDICO" },
  { clueWords: ["ENFERMEIRA", "MACA", "URGENCIA", "CURA"], answer: "HOSPITAL" },
  { clueWords: ["CALOR", "AMANHECER", "RAIO", "VERAO"], answer: "SOL" },
  { clueWords: ["DECOLA", "COMBUSTIVEL", "ESPACO", "CHAMA"], answer: "FOGUETE" },
  { clueWords: ["ORBITA", "REDONDO", "SISTEMA", "LUA"], answer: "PLANETA" },
  { clueWords: ["CAUDA", "GELO", "ESPACO", "BRILHA"], answer: "COMETA" },
  { clueWords: ["LENTE", "ESTRELA", "OBSERVA", "CEU"], answer: "TELESCOPIO" },
  { clueWords: ["TECLAS", "MUSICA", "PRETAS", "BRANCAS"], answer: "PIANO" },
  { clueWords: ["BATE", "RITMO", "BAQUETA", "SOM"], answer: "TAMBOR" },
  { clueWords: ["ARCO", "CORDA", "MUSICA", "MADEIRA"], answer: "VIOLINO" },
  { clueWords: ["PINCEL", "COR", "TELA", "ARTISTA"], answer: "PINTURA" },
  { clueWords: ["MUSICA", "RITMO", "PAR", "FESTA"], answer: "DANCA" },
  { clueWords: ["BOLA", "CAMPO", "GOL", "TIME"], answer: "FUTEBOL" },
  { clueWords: ["CESTA", "QUADRA", "QUIQUE", "TIME"], answer: "BASQUETE" },
  { clueWords: ["RAQUETE", "REDE", "BOLA", "QUADRA"], answer: "TENIS" },
  { clueWords: ["PISCINA", "BRACADA", "AGUA", "NADADOR"], answer: "NATACAO" },
  { clueWords: ["TABULEIRO", "REI", "PEAO", "ESTRATEGIA"], answer: "XADREZ" },
  { clueWords: ["PECAS", "MONTAR", "IMAGEM", "PACIENCIA"], answer: "QUEBRACABECA" },
  { clueWords: ["PROFESSORA", "CARTEIRA", "TAREFA", "RECREIO"], answer: "ESCOLA" },
  { clueWords: ["RIO", "ATRAVESSA", "ARCO", "CONECTA"], answer: "PONTE" },
  { clueWords: ["COSTA", "LUZ", "BARCO", "TORRE"], answer: "FAROL" },
  { clueWords: ["ALTA", "ESCADA", "VISTA", "PEDRA"], answer: "TORRE" },
  { clueWords: ["BANCA", "VENDEDOR", "FRUTA", "PRECO"], answer: "MERCADO" },
];

const DAILY_PUZZLES: Record<SupportedLanguage, DailyPuzzle[]> = {
  es: ES_PUZZLES,
  en: [...EN_PUZZLES_BY_CONCEPT].reverse(),
  pt: PT_PUZZLES,
};

// Set bonus: mismo formato, para cuando el jugador ya se enganchó con el
// de todos los días — rota con su propio ciclo independiente, sobre una
// lista más chica.
const BONUS_PUZZLES: Record<SupportedLanguage, DailyPuzzle[]> = {
  es: [
    { clueWords: ["PIRATA", "TESORO", "ISLA", "MAPA"], answer: "COFRE" },
    { clueWords: ["MAGIA", "HECHIZO", "VARITA", "POCION"], answer: "BRUJA" },
    { clueWords: ["ESPACIO", "COHETE", "PLANETA", "ORBITA"], answer: "ASTRONAUTA" },
  ],
  en: [
    { clueWords: ["PIRATE", "TREASURE", "ISLAND", "MAP"], answer: "CHEST" },
    { clueWords: ["MAGIC", "SPELL", "WAND", "POTION"], answer: "WITCH" },
    { clueWords: ["SPACE", "ROCKET", "PLANET", "ORBIT"], answer: "ASTRONAUT" },
  ],
  pt: [
    { clueWords: ["PIRATA", "TESOURO", "ILHA", "MAPA"], answer: "BAU" },
    { clueWords: ["MAGIA", "FEITICO", "VARINHA", "POCAO"], answer: "BRUXA" },
    { clueWords: ["ESPACO", "FOGUETE", "PLANETA", "ORBITA"], answer: "ASTRONAUTA" },
  ],
};

// Ancla fija (día 1 del set normal) + módulo sobre la cantidad de
// puzzles — mismo patrón que CYCLE_BASE_DATE de enroscaloReact, pero sin
// la capa de "semana": acá el día calendario mapea directo a un índice
// de la lista. Misma ancla para los 3 idiomas, así un mismo día siempre
// cae en el mismo ÍNDICE (puzzle "equivalente") sin importar el idioma.
const ANCHOR_DATE = "2025-01-01";
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function daysSinceAnchor(referenceDate: Date): number {
  const anchor = new Date(`${ANCHOR_DATE}T00:00:00`);
  const ref = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  return Math.floor((ref.getTime() - anchor.getTime()) / MS_PER_DAY);
}

// Módulo "a la matemática" (siempre positivo), para que fechas anteriores
// al ancla también den un índice válido en vez de uno negativo.
function cyclicIndex(value: number, length: number): number {
  return ((value % length) + length) % length;
}

export function getTodayPuzzle(referenceDate: Date = new Date(), language: SupportedLanguage = "es"): DailyPuzzle {
  const list = DAILY_PUZZLES[language];
  return list[cyclicIndex(daysSinceAnchor(referenceDate), list.length)];
}

// Número de puzzle estilo Wordle ("Minados #N") para el texto de
// compartir — mismo criterio que getGameNumber de enroscaloReact. No
// depende del idioma (cuenta días, no puzzles).
export function getGameNumber(referenceDate: Date = new Date()): number {
  return daysSinceAnchor(referenceDate) + 1;
}

export function getBonusPuzzle(index: number, language: SupportedLanguage = "es"): DailyPuzzle {
  const list = BONUS_PUZZLES[language];
  return list[cyclicIndex(index, list.length)];
}

// Qué bonus toca "hoy" si el jugador entra sin pedir uno en particular.
export function getTodayBonusPuzzle(referenceDate: Date = new Date(), language: SupportedLanguage = "es"): DailyPuzzle {
  return getBonusPuzzle(daysSinceAnchor(referenceDate), language);
}

// --- Semana + calendario en la Home (portado de enroscaloReact: mismos
// WEEK_DAYS/getCurrentDayKey/isDayAvailable, mismo esquema de ruta
// /game?day=<key>|bonus) ---

export type DayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

// Solo las claves (el orden importa) — las etiquetas visibles ("Lunes"/
// "Monday"/"Segunda") viven en translations.ts, por idioma.
export const WEEK_DAY_KEYS: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function getCurrentDayKey(referenceDate: Date = new Date()): DayKey {
  return WEEK_DAY_KEYS[referenceDate.getDay()];
}

export function isDayKey(value: string | null): value is DayKey {
  return WEEK_DAY_KEYS.includes(value as DayKey);
}

// Un día de la semana ACTUAL es "disponible" si no es futuro respecto de
// hoy — no se puede jugar por adelantado (mismo criterio que
// enroscaloReact), pero sí revisar los días ya pasados de esta semana.
export function isDayAvailable(dayKey: DayKey, referenceDate: Date = new Date()): boolean {
  const targetIndex = WEEK_DAY_KEYS.indexOf(dayKey);
  return targetIndex >= 0 && targetIndex <= referenceDate.getDay();
}

// Fecha real (de ESTA semana) que le corresponde a un día de la semana —
// p.ej. si hoy es jueves, "lun" cae 3 días atrás y "sat" 2 días adelante.
export function dateForDayKeyThisWeek(dayKey: DayKey, referenceDate: Date = new Date()): Date {
  const targetIndex = WEEK_DAY_KEYS.indexOf(dayKey);
  const diff = targetIndex - referenceDate.getDay();
  return new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate() + diff);
}

export function getPuzzleForDayKey(
  dayKey: DayKey,
  referenceDate: Date = new Date(),
  language: SupportedLanguage = "es",
): DailyPuzzle {
  return getTodayPuzzle(dateForDayKeyThisWeek(dayKey, referenceDate), language);
}

// Clave estable por fecha calendario real (no por día de la semana — así
// un mismo "lunes" de semanas distintas no comparte progreso guardado,
// cada ocurrencia de "uno por día" es su propio día).
export function dateKeyForDayKey(dayKey: DayKey, referenceDate: Date = new Date()): string {
  const date = dateForDayKeyThisWeek(dayKey, referenceDate);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
