import Link from "next/link";
import type { PieceView } from "@/controllers/catalogue.controller";
import { PieceCardView } from "@/views/collection/PieceCardView";
import { RevealText } from "@/views/motion/RevealText";
import { PiecePhoto } from "@/views/ui/PiecePhoto";
import { Price } from "@/views/ui/Price";
import { Loupe } from "./Loupe";
import { ProductActions } from "./ProductActions";

export function ProductView({ piece }: { piece: PieceView }) {
  const { slug, name, tamil, price, image, story, details, finish, family, related } = piece;
  return (
    <div data-tone="light" className="gutter bg-porcelain pb-28 pt-24 text-ink lap:pb-40 lap:pt-32">
      <div className="grid items-start gap-10 lap:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lap:gap-[6vw]">
        <div data-product-photo className="lap:sticky lap:top-24 lap:mx-auto lap:w-full lap:max-w-[calc((100svh-8rem)*0.8)]">
          <Loupe src={image}><PiecePhoto piece={piece} eager sizes="(min-width: 900px) 46vw, 92vw" /></Loupe>
        </div>
        <div className="lap:flex lap:min-h-[calc(100svh-10rem)] lap:flex-col lap:justify-center">
          <Link href={`/collections#${family.id}`} className="thread self-start">{family.name}</Link>
          <p lang="ta" className="mt-8 font-tamil text-2xl text-[#8a2f45]">{tamil}</p>
          <RevealText as="h1" className="mt-2 text-title">{name}</RevealText>
          <p className="mt-6 max-w-[40ch] text-lede">{story}</p>
          <p className="mt-8 text-3xl font-light"><Price value={price} /></p>
          <dl className="mt-8 max-w-[34rem]">
            <div className="grid grid-cols-[7rem_1fr] gap-4 border-t border-ink/20 py-4"><dt className="field-label">Finish</dt><dd>{finish}</dd></div>
            <div className="grid grid-cols-[7rem_1fr] gap-4 border-y border-ink/20 py-4"><dt className="field-label">Details</dt><dd><ul>{details.map((d) => <li key={d}>{d}</li>)}</ul></dd></div>
          </dl>
          <ProductActions piece={{ slug, name, price, image }} />
        </div>
      </div>
      <section aria-labelledby="more" className="mt-28 lap:mt-44">
        <RevealText id="more" className="text-title">More to look at</RevealText>
        <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lap:grid-cols-3 lap:gap-x-10">
          {related.map((r) => <li key={r.slug} className="sm:last:hidden lap:last:block"><PieceCardView piece={r} sizes="(min-width: 900px) 30vw, (min-width: 640px) 45vw, 92vw" /></li>)}
        </ul>
      </section>
    </div>
  );
}
