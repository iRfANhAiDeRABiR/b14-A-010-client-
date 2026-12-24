import Link from "next/link";

import { cn } from "@/lib/utils";
import type { FooterLinkGroup } from "@/types";

export interface FooterLinksProps {
  group: FooterLinkGroup;
  className?: string;
}

export function FooterLinks({ group, className }: FooterLinksProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <h2 className="text-xs font-semibold tracking-wider text-footer-foreground uppercase">
        {group.title}
      </h2>

      <ul className="space-y-2.5">
        {group.links.map((link) => (
          <li key={`${group.title}-${link.label}`}>
            <Link
              href={link.href}
              className="inline-flex min-h-7 items-center text-sm text-footer-muted transition-colors duration-150 outline-none hover:text-footer-accent focus-visible:rounded-sm focus-visible:text-footer-accent focus-visible:ring-2 focus-visible:ring-footer-accent/50"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
