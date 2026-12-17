import { getFamilies, getFeatured } from "@/controllers/catalogue.controller";
import { chapters } from "@/models/film.model";
import { Families } from "@/views/home/Families";
import { Film } from "@/views/home/Film";
import { Hero } from "@/views/home/Hero";
import { Invitation } from "@/views/home/Invitation";
import { Showcase } from "@/views/home/Showcase";
import { Turntable } from "@/views/home/Turntable";
import { Weight } from "@/views/home/Weight";
import { Page } from "@/views/layout/Page";

export default function HomePage() {
  return (
    <Page>
      <Hero />
      <Film chapters={chapters} />
      <Weight />
      <Showcase pieces={getFeatured()} />
      <Turntable />
      <Families families={getFamilies()} />
      <Invitation />
    </Page>
  );
}
