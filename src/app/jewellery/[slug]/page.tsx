import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPiece, getSlugs } from "@/controllers/catalogue.controller";
import { Page } from "@/views/layout/Page";
import { ProductView } from "@/views/product/ProductView";

export const generateStaticParams = () => getSlugs().map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/jewellery/[slug]">): Promise<Metadata> {
  const piece = getPiece((await params).slug);
  return piece ? { title: piece.name, description: `${piece.story} ${piece.finish}, at Matha Fancy in Erode.`, openGraph: { images: [piece.image] } } : {};
}

export default async function PiecePage({ params }: PageProps<"/jewellery/[slug]">) {
  const piece = getPiece((await params).slug);
  if (!piece) notFound();
  return <Page><ProductView piece={piece} /></Page>;
}
