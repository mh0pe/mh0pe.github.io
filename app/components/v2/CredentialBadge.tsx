const badgeWidths = [80, 128, 256];

const badgeSlots = {
  home: { fallback: 128, sizes: "(max-width: 380px) 80px, (max-width: 760px) 112px, 128px" },
  // Round the painted frame inward by 0.4px so 128w covers a 64px slot at 2×.
  catalog: { fallback: 80, sizes: "(max-width: 25rem) calc(4.125rem - 2px), calc(5.125rem - 2px)" },
} as const;

export function CredentialBadge({ id, slot }: { readonly id: string; readonly slot: keyof typeof badgeSlots }) {
  const { fallback, sizes } = badgeSlots[slot];
  const badgeUrl = (width: number) => `/credentials/${id}-${width}.webp`;
  return (
    // The static export serves real, locally generated image sizes without an optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={badgeUrl(fallback)}
      srcSet={badgeWidths.map(width => `${badgeUrl(width)} ${width}w`).join(", ")}
      sizes={sizes}
      alt=""
      width={fallback}
      height={fallback}
      loading="lazy"
      decoding="async"
    />
  );
}
