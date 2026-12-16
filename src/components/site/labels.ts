import type { Property } from "@/lib/properties";
import { ui } from "@/lib/i18n";

export function statusLabel(p: Property) {
  return p.status === "available" ? ui.available : p.status === "soon" ? ui.soon : ui.rented;
}

export function kindLabel(p: Property) {
  return p.kind === "house" ? ui.type_house : p.kind === "mobile" ? ui.type_mobile : ui.type_trailer;
}
