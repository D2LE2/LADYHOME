"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";

export type Lang = "es" | "en";
export type T = { es: string; en: string };

const KEY = "leydis.lang";
const listeners = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  if (current) return current;
  try {
    const v = window.localStorage.getItem(KEY);
    current = v === "en" || v === "es" ? v : "es";
  } catch {
    current = "es";
  }
  return current;
}

const store = {
  subscribe: (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get: () => read(),
  server: (): Lang => "es",
};

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (x: T) => string } | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(store.subscribe, store.get, store.server);
  const setLang = useCallback((l: Lang) => {
    current = l;
    try {
      window.localStorage.setItem(KEY, l);
    } catch {}
    document.documentElement.lang = l;
    listeners.forEach((f) => f());
  }, []);
  const t = useCallback((x: T) => x[lang], [lang]);
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export function useLang() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLang fuera de LangProvider");
  return v;
}

/** Textos de interfaz. */
export const ui = {
  brand: { es: "Leydi's Home", en: "Leydi's Home" },
  forRent: { es: "En renta · Davenport, FL", en: "For rent · Davenport, FL" },
  heroTitle: { es: "Encuentra tu próximo hogar.", en: "Find your next home." },
  heroSub: {
    es: "Recorre la propiedad en 3D, elige la casa que te guste y entra a verla por dentro.",
    en: "Explore the property in 3D, pick the home you like and walk right inside.",
  },
  dragHint: { es: "Arrastra para girar · toca una casa", en: "Drag to rotate · tap a home" },
  available: { es: "Disponible", en: "Available" },
  rented: { es: "Rentada", en: "Rented" },
  soon: { es: "Pronto disponible", en: "Available soon" },
  beds: { es: "hab.", en: "bd" },
  baths: { es: "baños", en: "ba" },
  bath: { es: "baño", en: "ba" },
  price: { es: "Precio a consultar", en: "Price on request" },
  perMonth: { es: "/mes", en: "/mo" },
  enter: { es: "Entrar en 3D", en: "Walk inside in 3D" },
  details: { es: "Ver detalles", en: "View details" },
  requestVisit: { es: "Solicitar visita", en: "Request a visit" },
  close: { es: "Cerrar", en: "Close" },
  all: { es: "Todas", en: "All" },
  onlyAvailable: { es: "Disponibles", en: "Available" },
  homes: { es: "Las propiedades", en: "The homes" },
  homesSub: {
    es: "Casas, mobile homes y RVs en un mismo lugar, con un solo dueño que responde.",
    en: "Houses, mobile homes and RVs in one place, with one owner who answers.",
  },
  howTitle: { es: "Así de fácil", en: "That simple" },
  how1: { es: "Explora", en: "Explore" },
  how1d: { es: "Recorre el terreno y mira qué hogares están libres hoy.", en: "Tour the estate and see which homes are free today." },
  how2: { es: "Entra", en: "Step inside" },
  how2d: { es: "Camina por dentro, cuarto por cuarto, desde tu teléfono.", en: "Walk through it room by room, right from your phone." },
  how3: { es: "Visítala", en: "Visit" },
  how3d: { es: "Pide una visita y te contactamos para coordinar.", en: "Request a visit and we'll reach out to schedule it." },
  visitTitle: { es: "¿Te gustó alguna?", en: "Like one?" },
  visitSub: { es: "Déjanos tus datos y te contactamos para mostrártela.", en: "Leave your details and we'll contact you to show it." },
  name: { es: "Nombre", en: "Name" },
  phone: { es: "Teléfono", en: "Phone" },
  email: { es: "Email (opcional)", en: "Email (optional)" },
  home: { es: "Propiedad", en: "Home" },
  anyHome: { es: "Cualquiera disponible", en: "Any available" },
  moveIn: { es: "¿Para cuándo la necesitas?", en: "When do you need it?" },
  message: { es: "Mensaje (opcional)", en: "Message (optional)" },
  send: { es: "Enviar solicitud", en: "Send request" },
  sending: { es: "Enviando…", en: "Sending…" },
  sent: { es: "¡Recibido! Te contactaremos pronto.", en: "Got it! We'll contact you soon." },
  error: { es: "No se pudo enviar. Revisa los datos.", en: "Couldn't send. Please check your details." },
  back: { es: "Volver", en: "Back" },
  youAreIn: { es: "Estás en", en: "You're in" },
  goTo: { es: "Ir a", en: "Go to" },
  tourHintDesk: { es: "Arrastra para mirar · W A S D o flechas para caminar", en: "Drag to look · W A S D or arrows to walk" },
  tourHintTouch: { es: "Joystick para caminar · desliza para mirar", en: "Joystick to walk · swipe to look" },
  seePhoto: { es: "Ver foto real", en: "See real photo" },
  photos: { es: "Fotos", en: "Photos" },
  photosSoon: { es: "Fotos reales muy pronto.", en: "Real photos coming soon." },
  outside: { es: "Afuera", en: "Outside" },
  type_house: { es: "Casa", en: "House" },
  type_mobile: { es: "Mobile home", en: "Mobile home" },
  type_trailer: { es: "RV", en: "RV" },
  loading3d: { es: "Preparando el recorrido…", en: "Getting the tour ready…" },
  rights: { es: "Todos los derechos reservados.", en: "All rights reserved." },
  luxKicker: { es: "Residencias en renta · Davenport, Florida", en: "Residences for rent · Davenport, Florida" },
  luxSub: { es: "Un terreno privado, rodeado de robles y palmas.", en: "A private lot, framed by oaks and palms." },
  scrollStart: { es: "Desliza para recorrer", en: "Scroll to explore" },
  chap1: { es: "Un terreno privado en Davenport, Florida.", en: "A private estate in Davenport, Florida." },
  chap2: { es: "Robles centenarios, palmas y silencio.", en: "Century oaks, palms and quiet." },
  chap3: { es: "Tu llegada empieza en la calle.", en: "Your arrival starts at the street." },
  chapEnd: { es: "Elige tu hogar", en: "Choose your home" },
  resKicker: { es: "Las residencias", en: "The residences" },
  comingSoon: { es: "Próximamente", en: "Coming soon" },
  explore: { es: "Explorar", en: "Explore" },
  contactKicker: { es: "Visita privada", en: "Private viewing" },

  loading: { es: "Preparando la propiedad", en: "Preparing the property" },
  heroA: { es: "Tu próximo hogar", en: "Your next home" },
  heroB: { es: "te espera aquí.", en: "is waiting here." },
  heroSub2: {
    es: "Mobile homes, RVs y casas en un terreno amplio y tranquilo de Davenport, Florida. Recórrelo antes de visitarlo.",
    en: "Mobile homes, RVs and houses on a wide, quiet lot in Davenport, Florida. Walk it before you visit.",
  },
  ctaWalk: { es: "Recorrer la propiedad", en: "Walk the property" },
  ctaHomes: { es: "Ver disponibles", en: "See available" },
  scroll: { es: "Desliza", en: "Scroll" },
  walk1: { es: "Llegas por el camino de grava.", en: "You arrive on the gravel drive." },
  walk2: { es: "Robles, palmas y espacio para respirar.", en: "Oaks, palms and room to breathe." },
  walk3: { es: "Cada hogar con su espacio propio.", en: "Every home with its own space." },
  walkKicker: { es: "La llegada", en: "Arriving" },
  homesKicker: { es: "Elige tu hogar", en: "Choose your home" },
  homesTitle: { es: "Unidades en renta", en: "Units for rent" },
  viewInside: { es: "Ver por dentro", en: "See inside" },
  mapKicker: { es: "Plano interactivo", en: "Interactive map" },
  mapTitle: { es: "Explora el terreno en 360°", en: "Explore the lot in 360°" },
  mapSub: { es: "Gira, acércate y toca cualquier hogar para entrar.", en: "Rotate, zoom in and tap any home to step inside." },
  galleryKicker: { es: "La propiedad", en: "The property" },
  galleryTitle: { es: "Así se ve hoy", en: "How it looks today" },
  realPhotos: { es: "Fotos y videos reales del terreno.", en: "Real photos and videos of the lot." },
  approxTour: { es: "Recorrido ilustrativo · distribución aproximada", en: "Illustrative tour · approximate layout" },
  noPhotosYet: { es: "Fotos próximamente", en: "Photos coming soon" },
  panCap: { es: "Todo el terreno, a tu alrededor.", en: "The whole estate, all around you." },
  zoomCap: { es: "Así se vive aquí.", en: "This is how it feels to live here." },
  howKicker: { es: "Cómo funciona", en: "How it works" },
  availableNow: { es: "hogares disponibles hoy", en: "homes available today" },
  footerLine: { es: "Casas, mobile homes y RVs en renta en un terreno privado de Davenport, Florida.", en: "Houses, mobile homes and RVs for rent on a private estate in Davenport, Florida." },
  enterReal: { es: "Entrar · recorrido real", en: "Step inside · real tour" },
  realTourNote: { es: "Recorrido con fotos reales del interior · baja para recorrerlo", en: "Built from real interior photos · scroll to walk through" },
  pickHome: { es: "¿Cuál te interesa?", en: "Which one interests you?" },
  visitPerks: { es: "Visitas privadas · Respuesta el mismo día · Sin compromiso", en: "Private viewings · Same-day reply · No commitment" },
  realBadge: { es: "Imagen real", en: "Real footage" },
  seeAll: { es: "Ver todos los hogares", en: "See all homes" },
  viewHome: { es: "Ver este hogar", en: "View this home" },
  welcomeKicker: { es: "Ya estás dentro", en: "You're in" },
  welcomeA: { es: "Bienvenido a", en: "Welcome to" },
  welcomeSub: { es: "Pasa adelante. Te mostramos cada hogar.", en: "Come on in. Let us show you every home." },
  aerialAlt: { es: "Recorrido 3D ilustrado del terreno: vista aérea, vuelta de 360° y entrada por el portón", en: "Illustrated 3D tour of the estate: aerial view, 360° orbit and entry through the gate" },

} satisfies Record<string, T>;
