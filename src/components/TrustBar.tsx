import { useLanguage } from '../context/LanguageContext';

export default function TrustBar() {
  const { content } = useLanguage();
  const brands = content.trustBrands;

  return (
    <section className="py-10 border-y border-white/[0.08] overflow-hidden">
      <div className="editorial-container mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p className="text-xs font-mono tracking-wider uppercase text-white/50">
          {content.trustSectionHeadline}
        </p>
      </div>

      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="animate-marquee">
          {[0, 1].map((trackIndex) => (
            <div
              key={trackIndex}
              aria-hidden={trackIndex === 1}
              className="flex items-center shrink-0"
            >
              {brands.map((brand, i) => (
                <div key={`${trackIndex}-${i}`} className="flex items-center shrink-0">
                  <span className="px-8 sm:px-12 text-lg sm:text-xl md:text-2xl font-display font-medium tracking-[-0.025em] text-white/60 hover:text-[#F4F4F0] transition-colors duration-200 whitespace-nowrap select-none">
                    {brand}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-px bg-white/15 shrink-0 select-none"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
