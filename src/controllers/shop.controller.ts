import { shop } from "@/models/shop.model";

/** CONTROLLER — opening state in Erode time, wherever the visitor is. */
export function openingState(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const hour = read("hour") + read("minute") / 60;
  const open = hour >= shop.hours.opens && hour < shop.hours.closes;
  return { open, label: open ? "Open now, until 10.00 PM" : hour < shop.hours.opens ? "Opens today at 9.30 AM" : "Opens tomorrow at 9.30 AM" };
}

export function storeSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: shop.name,
    slogan: shop.tagline,
    telephone: `+${shop.whatsapp}`,
    address: { "@type": "PostalAddress", streetAddress: `${shop.address.line1}, P S Park`, addressLocality: "Erode", addressRegion: shop.address.region, addressCountry: "IN" },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "09:30",
      closes: "22:00",
    },
    sameAs: Object.values(shop.social),
  };
}
