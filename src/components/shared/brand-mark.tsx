import { BrandLogo, type BrandLogoSize } from "@/components/shared/brand-logo";

export interface BrandMarkProps {
  showWordmark?: boolean;
  size?: BrandLogoSize;
  href?: string;
  className?: string;
}

export function BrandMark({
  showWordmark = true,
  size = "md",
  href,
  className,
}: BrandMarkProps) {
  return (
    <BrandLogo
      variant={showWordmark ? "default" : "icon-only"}
      size={size}
      href={href}
      className={className}
    />
  );
}
