import { categories, type CategoryId } from "@/models/category.model";
import { products, type Product } from "@/models/product.model";

/** CONTROLLER — shapes the catalogue into exactly what each view draws. */
export type PieceCard = Pick<Product, "slug" | "name" | "tamil" | "category" | "price" | "finish" | "tone"> & { image: string };

export const imageOf = (slug: string) => `/products/${slug}.webp`;

const toCard = ({ slug, name, tamil, category, price, finish, tone }: Product): PieceCard => ({ slug, name, tamil, category, price, finish, tone, image: imageOf(slug) });

const FEATURED = ["kalyana-bridal-set", "maragatham-victorian", "thamarai-haram", "kovil-jhumka", "muthu-haram", "pazhaya-bangles", "maanga-attigai"];
const FAMILY_COVER: Record<CategoryId, string> = {
  haram: "iru-haram-combo", choker: "maanga-attigai", earrings: "kovil-jhumka", bangles: "kemp-kada", bridal: "kalyana-bridal-set", everyday: "pattampoochi-chain",
};

export function getFamilies() {
  return categories.map((c) => ({ ...c, cover: imageOf(FAMILY_COVER[c.id]), count: products.filter((p) => p.category === c.id).length }));
}
export type Family = ReturnType<typeof getFamilies>[number];

export const getFeatured = () => FEATURED.map((slug) => toCard(products.find((p) => p.slug === slug)!));

export const getCollection = () => ({ pieces: products.map(toCard), families: categories.map(({ id, name, tamil }) => ({ id, name, tamil })) });

export const getSlugs = () => products.map((p) => p.slug);

export function getPiece(slug: string) {
  const product = products.find((p) => p.slug === slug);
  if (!product) return null;
  const family = categories.find((c) => c.id === product.category)!;
  // same family first, then whatever follows in the catalogue
  const others = products.filter((p) => p.slug !== slug);
  const related = [...others.filter((p) => p.category === product.category), ...others.filter((p) => p.category !== product.category)].slice(0, 3).map(toCard);
  return { ...product, image: imageOf(slug), family: { id: family.id, name: family.name }, related };
}
export type PieceView = NonNullable<ReturnType<typeof getPiece>>;
