import Link from "next/link";

export default function NotFound() {
  return (
    <section data-tone="dark" className="gutter flex min-h-svh flex-col justify-center bg-night">
      <h1 className="max-w-[12ch] text-hero">This piece has left the tray</h1>
      <p className="mt-6 max-w-[40ch] text-lede text-mist">The page you asked for is not here. The rest of the collection is.</p>
      <Link href="/collections" className="btn btn-gold facet mt-10 self-start">See the collection</Link>
    </section>
  );
}
