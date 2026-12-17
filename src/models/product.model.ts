import type { CategoryId } from "./category.model";

/**
 * MODEL — the catalogue.
 *
 * `price` is only filled where the shop has published one (its YouTube posts).
 * Everything else is `null` and the site offers "Ask price on WhatsApp".
 * Photos are generated placeholders: swap the file in /public/products for a real one.
 */
export type Product = {
  slug: string;
  name: string;
  tamil: string;
  category: CategoryId;
  price: number | null;
  finish: string;
  details: string[];
  story: string;
  /** average colour, shown while the photo loads */
  tone: string;
};

export const products: readonly Product[] = [
  {
    slug: "kalyana-bridal-set", name: "Kalyana Bridal Set", tamil: "கல்யாண செட்", category: "bridal", price: null,
    finish: "Antique gold", details: ["Choker and long haram", "Jhumkas and nethi chutti", "Pair of bangles"],
    story: "Everything the muhurtham asks for, drawn by one hand so every motif agrees.", tone: "#e9d3c8",
  },
  {
    slug: "iru-haram-combo", name: "Iru Haram Combo", tamil: "இரு ஹாரம்", category: "haram", price: 2850,
    finish: "1 gram gold", details: ["Long haram", "Matching short necklace", "Coin and mango motifs"],
    story: "Two lengths of one design. Wear both for the wedding, one for the reception.", tone: "#ead5ca",
  },
  {
    slug: "thamarai-haram", name: "Thamarai Haram", tamil: "தாமரை ஹாரம்", category: "haram", price: null,
    finish: "Matte antique", details: ["Lotus link chain", "Kemp-set lotus pendant", "Adjustable back chain"],
    story: "A lotus for every link, opening fully at the pendant.", tone: "#ecd8ce",
  },
  {
    slug: "muthu-haram", name: "Muthu Haram", tamil: "முத்து ஹாரம்", category: "haram", price: null,
    finish: "Pearl and gold", details: ["Multi-strand pearls", "Peacock temple pendant", "Gold side motifs"],
    story: "Pearls carry the length so the gold can carry the detail.", tone: "#ecdcd3",
  },
  {
    slug: "maanga-attigai", name: "Maanga Attigai", tamil: "மாங்காய் அட்டிகை", category: "choker", price: 380,
    finish: "1 gram gold", details: ["Mango motif collar", "Red kemp stones", "Beaded edge"],
    story: "The mango collar every grandmother recognises, at a weight she never had.", tone: "#ead3c7",
  },
  {
    slug: "maragatham-victorian", name: "Maragatham Victorian", tamil: "மரகதம்", category: "choker", price: null,
    finish: "Victorian", details: ["Polki-style stones", "Emerald green drops", "Dual-tone finish"],
    story: "Cool metal, deep green. The one that silences a silk saree.", tone: "#e6d4ca",
  },
  {
    slug: "kovil-jhumka", name: "Kovil Jhumka", tamil: "கோவில் ஜிமிக்கி", category: "earrings", price: null,
    finish: "Temple gold", details: ["Carved bell dome", "Kemp stud top", "Pearl fringe"],
    story: "Shaped like the temple bell, and nearly as hard to ignore.", tone: "#e9d2c8",
  },
  {
    slug: "pazhaya-bangles", name: "Pazhaya Bangles", tamil: "பழைய வளையல்", category: "bangles", price: null,
    finish: "Antique gold", details: ["Set of six", "Floral filigree", "Ruby kemp accents"],
    story: "Six antique bangles that sound as good as they look.", tone: "#e5ccc0",
  },
  {
    slug: "kemp-kada", name: "Kemp Kada", tamil: "கெம்பு காப்பு", category: "bangles", price: null,
    finish: "Stone-set", details: ["Pair of kadas", "Red and clear stones", "Full-circle setting"],
    story: "Stones the whole way round, so there is no wrong side up.", tone: "#e6cec3",
  },
  {
    slug: "mayil-oddiyanam", name: "Mayil Oddiyanam", tamil: "மயில் ஒட்டியாணம்", category: "bridal", price: null,
    finish: "Temple gold", details: ["Flexible carved links", "Twin peacock plaque", "Kemp stones"],
    story: "The waist belt that finishes a bride, with two peacocks at the centre.", tone: "#ead5cb",
  },
  {
    slug: "pattampoochi-chain", name: "Pattampoochi Chain", tamil: "பட்டாம்பூச்சி", category: "everyday", price: 180,
    finish: "Fine chain", details: ["Filigree butterfly", "Pink and clear stones", "Everyday weight"],
    story: "The smallest thing we make. It lands on the collarbone and stays there.", tone: "#eedcd4",
  },
];
