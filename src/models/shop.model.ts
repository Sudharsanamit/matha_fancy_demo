/** MODEL — facts about the business. Change them here and the whole site follows. */
export const shop = {
  name: "Matha Fancy",
  tagline: "Elegance For Every You",
  whatsapp: "918098291067",
  phoneDisplay: "80982 91067",
  hours: { label: "9.30 AM – 10.00 PM", days: "Open all 7 days", opens: 9.5, closes: 22 },
  address: {
    line1: "1023, Brough Road",
    line2: "P S Park, Erode",
    region: "Tamil Nadu",
    mapsQuery: "Matha Fancy, 1023 Brough Road, P S Park, Erode",
  },
  social: {
    youtube: "https://youtube.com/@madhafancyerode",
    instagram: "https://www.instagram.com/madha_fancy",
    facebook: "https://www.facebook.com/share/1CtP55Gymi/",
  },
} as const;

export type Shop = typeof shop;
