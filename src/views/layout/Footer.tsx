import Image from "next/image";
import Link from "next/link";
import { generalEnquiry, mapsLink } from "@/controllers/enquiry.controller";
import { shop } from "@/models/shop.model";

export function Footer() {
  return (
    <footer data-tone="dark" className="gutter relative bg-wine pb-10 pt-20 lap:pt-28">
      <div className="grid gap-14 lap:grid-cols-[1.1fr_1fr_1fr_1fr]">
        <div>
          <Image src="/brand/crest.webp" alt={shop.name} width={900} height={708} sizes="240px" className="w-52 lap:w-60" />
          <p className="mt-5 font-display text-2xl italic text-gild">{shop.tagline}</p>
        </div>
        <div>
          <h2 className="text-2xl">The shop</h2>
          <address className="mt-4 not-italic text-mist">{shop.address.line1}<br />{shop.address.line2}<br />{shop.address.region}</address>
          <a href={mapsLink()} target="_blank" rel="noopener noreferrer" className="thread mt-4 inline-block">Get directions</a>
        </div>
        <div>
          <h2 className="text-2xl">Hours</h2>
          <p className="mt-4 text-mist">{shop.hours.days}<br />{shop.hours.label}</p>
          <a href={generalEnquiry()} target="_blank" rel="noopener noreferrer" className="thread mt-4 inline-block">WhatsApp {shop.phoneDisplay}</a>
        </div>
        <div>
          <h2 className="text-2xl">Follow</h2>
          <ul className="mt-4 space-y-2">
            {([["YouTube", shop.social.youtube], ["Instagram", shop.social.instagram], ["Facebook", shop.social.facebook]] as const).map(([label, href]) => (
              <li key={label}><a href={href} target="_blank" rel="noopener noreferrer" className="thread">{label}</a></li>
            ))}
            <li><Link href="/collections" className="thread">Collections</Link></li>
          </ul>
        </div>
      </div>
      <p className="mt-20 max-w-[75ch] text-[0.9375rem] text-mist">Design preview. The photographs and film here are computer-generated stand-ins for the shop&rsquo;s own pieces.</p>
    </footer>
  );
}
