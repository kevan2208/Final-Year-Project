import type { ReactNode } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function Navbar({
  links,
  action
}: {
  links?: Array<{ href: string; label: string }>;
  action?: ReactNode;
}) {
  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center">
          <BrandMark />
        </Link>
        <div className="flex items-center gap-6 text-[15px] text-black">
          {links?.map((link) => (
            <Link key={link.href} href={link.href} className="hover:underline">
              {link.label}
            </Link>
          ))}
          {action}
        </div>
      </div>
    </header>
  );
}
