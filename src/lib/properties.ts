/**
 * Propiedades de Leydi's Home.
 * EDITAR AQUÍ: nombres, estado, cuartos/baños, precio y fotos de cada casa.
 * Los planos interiores son aproximados (sirven para el recorrido 3D) hasta tener las medidas reales.
 */
import type { Layout, Room } from "./layout";
import type { T } from "./i18n";

export type Kind = "house" | "mobile" | "trailer";
export type Status = "available" | "rented" | "soon";

export type Property = {
  slug: string;
  name: T;
  kind: Kind;
  status: Status;
  beds: number;
  baths: number;
  /** Renta mensual en USD. null = "Precio a consultar". */
  price: number | null;
  blurb: T;
  /** Colores de fachada y techo para el modelo 3D. */
  siding: string;
  roof: string;
  trim: string;
  /** Posición en el terreno (metros) y giro (radianes). La fachada mira hacia +z local tras el giro. */
  pos: [number, number];
  rot: number;
  layout: Layout;
  /** Fotos reales (mejoradas) en /public/media/fotos. */
  photos: { src: string; room?: string; alt?: T }[];
  /** Clip de video real (sin extensión): /media/video/<video>.mp4 y -720.mp4 + .jpg */
  video?: string;
  /** Variante visual del modelo 3D. */
  look?: "eagle" | "fifth";
  /** Recorrido real por dentro (fotos reales, en orden de paso). */
  interior?: Scene[];
};

/** Un cuarto del recorrido real. hot: puntos (fracción 0–1 de la foto) para caminar a otro cuarto. */
export type Scene = { id: string; room: T; src: string; thumb: string; hot: { x: number; y: number; to: string; label: T }[] };
const S = (dir: string, id: string, es: string, en: string, hot: Scene["hot"]): Scene => ({
  id,
  room: { es, en },
  src: `/media/${dir}/${id}.webp`,
  thumb: `/media/${dir}/${id}-sm.webp`,
  hot,
});
const H = (x: number, y: number, to: string, es: string, en: string) => ({ x, y, to, label: { es, en } });

const eagleInside: Scene[] = [
  { id: "llegada", room: { es: "Llegada", en: "Arrival" }, src: "/media/fotos/trailer-3.webp", thumb: "/media/fotos/trailer-3-sm.webp", hot: [H(0.47, 0.42, "sala", "Entrar", "Step inside")] },
  S("eagle", "sala", "Sala y chimenea", "Living room & fireplace", [H(0.72, 0.55, "habitacion", "Habitación", "Bedroom"), H(0.93, 0.66, "sala-2", "Sala", "Lounge"), H(0.16, 0.86, "cocina", "Cocina", "Kitchen")]),
  S("eagle", "sala-2", "Sala de estar", "Lounge & dining", [H(0.06, 0.45, "bano", "Baño", "Bathroom"), H(0.55, 0.86, "cocina", "Cocina", "Kitchen")]),
  S("eagle", "cocina", "Cocina", "Kitchen", [H(0.94, 0.62, "sala", "Sala", "Living room")]),
  S("eagle", "bano", "Baño", "Bathroom", [H(0.95, 0.45, "habitacion", "Habitación", "Bedroom"), H(0.5, 0.88, "bano-2", "Inodoro", "Toilet")]),
  S("eagle", "bano-2", "Baño · inodoro", "Bathroom · toilet", [H(0.62, 0.5, "bano", "Ducha", "Shower")]),
  S("eagle", "habitacion", "Habitación principal", "Main bedroom", [H(0.92, 0.45, "habitacion-2", "Clóset", "Closet")]),
  S("eagle", "habitacion-2", "Clóset con espejo", "Mirrored closet", [H(0.9, 0.58, "habitacion-3", "Cómoda", "Dresser"), H(0.14, 0.5, "bano-2", "Baño", "Bathroom")]),
  S("eagle", "habitacion-3", "Cómoda y TV", "Dresser & TV", [H(0.08, 0.45, "sala", "Sala", "Living room")]),
];

const R = (id: string, es: string, en: string, kind: Room["kind"], x: number, z: number, w: number, d: number): Room => ({
  id,
  name: { es, en },
  kind,
  x,
  z,
  w,
  d,
});

const house3: Layout = {
  rooms: [
    R("sala", "Sala", "Living room", "living", 0, 0, 6, 5),
    R("cocina", "Cocina", "Kitchen", "kitchen", 6, 0, 8, 5),
    R("pasillo", "Pasillo", "Hallway", "hall", 0, 5, 14, 1.5),
    R("principal", "Habitación principal", "Main bedroom", "bed", 0, 6.5, 4, 4.5),
    R("bano1", "Baño principal", "Main bathroom", "bath", 4, 6.5, 2, 4.5),
    R("bano2", "Baño", "Bathroom", "bath", 6, 6.5, 2, 4.5),
    R("hab2", "Habitación 2", "Bedroom 2", "bed", 8, 6.5, 3, 4.5),
    R("hab3", "Habitación 3", "Bedroom 3", "bed", 11, 6.5, 3, 4.5),
  ],
  doors: [
    ["sala", "cocina"],
    ["sala", "pasillo"],
    ["cocina", "pasillo"],
    ["pasillo", "principal"],
    ["principal", "bano1"],
    ["pasillo", "bano2"],
    ["pasillo", "hab2"],
    ["pasillo", "hab3"],
  ],
  entry: { room: "sala", side: "n" },
};

const house2: Layout = {
  rooms: [
    R("sala", "Sala", "Living room", "living", 0, 0, 6, 5),
    R("cocina", "Cocina", "Kitchen", "kitchen", 6, 0, 5, 5),
    R("pasillo", "Pasillo", "Hallway", "hall", 0, 5, 11, 1.5),
    R("principal", "Habitación principal", "Main bedroom", "bed", 0, 6.5, 4.5, 4),
    R("bano", "Baño", "Bathroom", "bath", 4.5, 6.5, 2, 4),
    R("hab2", "Habitación 2", "Bedroom 2", "bed", 6.5, 6.5, 4.5, 4),
  ],
  doors: [
    ["sala", "cocina"],
    ["sala", "pasillo"],
    ["pasillo", "principal"],
    ["pasillo", "bano"],
    ["pasillo", "hab2"],
  ],
  entry: { room: "sala", side: "n" },
};

/** Single-wide: 4.5 m de ancho (x) por 21 m de largo (z). */
const mobile2: Layout = {
  rooms: [
    R("principal", "Habitación principal", "Main bedroom", "bed", 0, 0, 4.5, 4),
    R("bano1", "Baño principal", "Main bathroom", "bath", 0, 4, 2, 2.5),
    R("pasillo1", "Pasillo", "Hallway", "hall", 2, 4, 2.5, 2.5),
    R("sala", "Sala", "Living room", "living", 0, 6.5, 4.5, 5),
    R("cocina", "Cocina", "Kitchen", "kitchen", 0, 11.5, 4.5, 3.5),
    R("bano2", "Baño", "Bathroom", "bath", 0, 15, 2, 2),
    R("pasillo2", "Pasillo", "Hallway", "hall", 2, 15, 2.5, 2),
    R("hab2", "Habitación 2", "Bedroom 2", "bed", 0, 17, 4.5, 4),
  ],
  doors: [
    ["principal", "bano1"],
    ["principal", "pasillo1"],
    ["pasillo1", "sala"],
    ["sala", "cocina"],
    ["cocina", "pasillo2"],
    ["pasillo2", "bano2"],
    ["pasillo2", "hab2"],
  ],
  entry: { room: "sala", side: "e" },
};

/** Trailer: 2.5 m × 9 m. */
const trailer1: Layout = {
  rooms: [
    R("dormitorio", "Dormitorio", "Bedroom", "bed", 0, 0, 2.5, 2.5),
    R("bano", "Baño", "Bathroom", "bath", 0, 2.5, 1.5, 1.5),
    R("pasillo", "Pasillo", "Hallway", "hall", 1.5, 2.5, 1, 1.5),
    R("sala", "Sala y cocina", "Living & kitchen", "living", 0, 4, 2.5, 5),
  ],
  doors: [
    ["dormitorio", "pasillo"],
    ["pasillo", "bano"],
    ["pasillo", "sala"],
  ],
  entry: { room: "sala", side: "e" },
};

const F = (n: string, es: string, en: string) => ({ src: `/media/fotos/${n}.webp`, alt: { es, en } });

/**
 * Terreno: el sur (+z) es la entrada por el camino de grava; al norte (-z) y al este (+x) está la cerca blanca.
 * EDITAR: nombres, estado, cuartos/baños y precio según la realidad.
 */
export const properties: Property[] = [
  {
    slug: "mobile-home",
    name: { es: "Mobile Home", en: "Mobile Home" },
    kind: "mobile",
    status: "available",
    beds: 2,
    baths: 2,
    price: null,
    blurb: {
      es: "Mobile home gris con contraventanas negras, escalera de madera y patio con mesa al aire libre, frente al terreno abierto.",
      en: "Gray mobile home with black shutters, wooden steps and an outdoor table, facing the open lawn.",
    },
    siding: "#c9ccce",
    roof: "#7c8086",
    trim: "#15181c",
    pos: [-4, -1],
    rot: -Math.PI / 2,
    layout: mobile2,
    photos: [F("mobile-frente", "Fachada del mobile home", "Mobile home front"), F("mobile-lateral", "Vista lateral con escalera", "Side view with steps")],
    video: "mobile",
  },
  {
    slug: "trailer-eagle",
    name: { es: "RV Eagle", en: "Eagle RV" },
    kind: "trailer",
    status: "available",
    beds: 1,
    baths: 1,
    price: null,
    blurb: {
      es: "RV Jayco Eagle moderno, blanco y negro, sobre su propia base de grava junto al mobile home.",
      en: "Modern black-and-white Jayco Eagle RV on its own gravel pad next to the mobile home.",
    },
    siding: "#f4f4f2",
    roof: "#e6e6e4",
    trim: "#15171a",
    pos: [17, 1],
    rot: -Math.PI / 2,
    layout: trailer1,
    photos: [
      F("trailer-1", "RV Eagle de frente", "Eagle RV front"),
      F("trailer-2", "RV Eagle con escalera", "Eagle RV with steps"),
      F("trailer-3", "RV Eagle de lado", "Eagle RV side"),
      { src: "/media/eagle/sala-2.webp", alt: { es: "Sala con sillones reclinables y comedor", en: "Lounge with recliners and dining table" } },
      { src: "/media/eagle/cocina.webp", alt: { es: "Cocina con estufa y refrigerador", en: "Kitchen with range and fridge" } },
      { src: "/media/eagle/habitacion.webp", alt: { es: "Habitación principal", en: "Main bedroom" } },
      { src: "/media/eagle/bano.webp", alt: { es: "Baño con ducha", en: "Bathroom with shower" } },
    ],
    video: "trailer",
    interior: eagleInside,
    look: "eagle",
  },
  {
    slug: "casa-beige",
    name: { es: "Casa Beige", en: "Beige Home" },
    kind: "house",
    status: "available",
    beds: 2,
    baths: 1,
    price: null,
    blurb: { es: "Al fondo del terreno, junto a la cerca, con espacio de estacionamiento.", en: "At the back of the lot by the fence, with parking space." },
    siding: "#d9ccb0",
    roof: "#8b8478",
    trim: "#f3efe6",
    pos: [22, -22],
    rot: Math.PI,
    layout: house2,
    photos: [F("fondo", "Casa beige al fondo con RVs", "Beige home at the back with RVs")],
  },
  {
    slug: "trailer-2",
    name: { es: "RV 5th Wheel", en: "5th Wheel RV" },
    kind: "trailer",
    status: "available",
    beds: 1,
    baths: 1,
    price: null,
    blurb: { es: "Fifth wheel amplio en la esquina tranquila del terreno.", en: "Roomy fifth wheel in the quiet corner of the lot." },
    siding: "#f2f0ec",
    roof: "#e2e0dc",
    trim: "#6f5a4a",
    pos: [6, -21],
    rot: -Math.PI / 2,
    layout: trailer1,
    photos: [F("terreno-2", "RVs al fondo del terreno", "RVs at the back of the lot")],
    look: "fifth",
  },
  {
    slug: "casa-2",
    name: { es: "Casa 2", en: "Home 2" },
    kind: "house",
    status: "soon",
    beds: 3,
    baths: 2,
    price: null,
    blurb: { es: "Pronto con fotos y recorrido completo.", en: "Photos and full tour coming soon." },
    siding: "#eeeae2",
    roof: "#5d6168",
    trim: "#ffffff",
    pos: [-24, -21],
    rot: Math.PI,
    layout: house3,
    photos: [],
  },
];

/** Fotos generales del terreno. */
export const grounds = [
  F("terreno-2", "El terreno con el roble y el camino de grava", "The lawn with the oak and gravel drive"),
  F("terreno-1", "Vista abierta del terreno", "Open view of the lot"),
  F("terreno-3", "Cerca blanca al fondo", "White fence at the back"),
  F("mobile-frente", "Mobile home", "Mobile home"),
  F("trailer-1", "RV Eagle", "Eagle RV"),
  F("fondo", "Esquina del fondo", "Back corner"),
];

export const bySlug = (slug: string) => properties.find((p) => p.slug === slug);
export const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
