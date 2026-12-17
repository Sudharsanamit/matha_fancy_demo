import type { Metadata } from "next";
import { getCollection } from "@/controllers/catalogue.controller";
import { CollectionBrowser } from "@/views/collection/CollectionBrowser";
import { Page } from "@/views/layout/Page";

export const metadata: Metadata = {
  title: "Collections",
  description: "Harams, chokers, jhumkas, bangles, bridal sets and everyday chains in 1 gram gold at Matha Fancy, Erode.",
};

export default function CollectionsPage() {
  return <Page><CollectionBrowser {...getCollection()} /></Page>;
}
