/** Imagen de un proyecto conceptual en webp, con su proporción reservada. */
export function ConceptImage({ id, img, size, alt, sizes, className = '', priority = false }: {
  id: string; img: string; size: [number, number]; alt: string; sizes: string; className?: string; priority?: boolean;
}) {
  const src = (w: number) => `/conceptuales/${id}/${img}-${w}.webp`;
  return (
    <img
      src={src(1600)}
      srcSet={[800, 1600, 2400].map((w) => `${src(w)} ${w}w`).join(', ')}
      sizes={sizes}
      width={size[0]}
      height={size[1]}
      alt={alt}
      loading={priority ? undefined : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      className={className}
    />
  );
}
