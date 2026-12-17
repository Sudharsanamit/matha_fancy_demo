"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { shop } from "@/models/shop.model";
import { TrayButton } from "./Tray";

const links = [{ href: "/collections", label: "Collections" }, { href: "/visit", label: "Visit" }];

export function Header() {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // Hide on the way down, return on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      if (ref.current) ref.current.dataset.hidden = String(y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Take the tone of whichever section sits under the bar.
  useEffect(() => {
    if (ref.current) ref.current.dataset.hidden = "false";
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting && ref.current) ref.current.dataset.tone = (entry.target as HTMLElement).dataset.tone;
      }),
      { rootMargin: "-4% 0px -95% 0px" },
    );
    document.querySelectorAll("[data-tone]:not(header)").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <header ref={ref} data-tone="dark" className="site-header gutter fixed inset-x-0 top-0 z-50 flex items-center justify-between py-4 lap:py-6" style={{ viewTransitionName: "site-header" }}>
      <Link href="/" aria-label={`${shop.name}, home`} className="block w-32 sm:w-36 lap:w-44">
        <Image src="/brand/wordmark.webp" alt="" width={900} height={231} priority={false} loading="eager" sizes="176px" />
      </Link>
      <nav aria-label="Main" className="flex items-center gap-5 sm:gap-9">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="group relative py-2 text-[0.9375rem] font-medium sm:text-base">
            {label}
            <span className="absolute inset-x-0 bottom-1 h-px origin-right scale-x-0 bg-current transition-transform duration-500 ease-silk group-hover:origin-left group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
          </Link>
        ))}
        <TrayButton />
      </nav>
    </header>
  );
}
