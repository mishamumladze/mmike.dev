import type { Shot } from "@/lib/data";

export function Screenshot({ shot, alt, sizes, eager }: { shot: Shot; alt: string; sizes: string; eager?: boolean }) {
  return (
    <img
      src={`/shots/${shot.file}.webp`}
      srcSet={`/shots/${shot.file}-640.webp 640w, /shots/${shot.file}.webp ${shot.width}w`}
      sizes={sizes}
      width={shot.width}
      height={shot.height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="h-auto w-full rounded-lg border border-line bg-raised"
    />
  );
}
