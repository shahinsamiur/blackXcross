import Link from "next/link";
import Image from "next/image";

interface BrandLogoProps {
  href?: string;
  className?: string;
}

export default function BrandLogo({
  href = "/",
  className = "h-12 w-auto",
}: BrandLogoProps) {
  return (
    <Link href={href} aria-label="BLACK×CROSS home" className="block w-fit">
      <Image
        src="/image/logo2.png"
        alt="BLACK×CROSS"
        width={1000}
        height={800}
        className={`object-contain ${className}`}
      />
    </Link>
  );
}