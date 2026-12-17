import { shop } from "@/models/shop.model";

/** CONTROLLER — turns what a visitor picked into a ready-to-send WhatsApp message. */
export function whatsappLink(message: string) {
  return `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const generalEnquiry = () => whatsappLink(`Hello ${shop.name}, I would like to know more about your jewellery.`);

export const pieceEnquiry = (name: string) =>
  whatsappLink(`Hello ${shop.name}, I am interested in the ${name}. Is it available, and what is the price?`);

export const trayEnquiry = (names: string[]) =>
  whatsappLink(`Hello ${shop.name}, please share price and availability for:\n${names.map((name, i) => `${i + 1}. ${name}`).join("\n")}`);

export const mapsLink = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address.mapsQuery)}`;
