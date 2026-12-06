import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SphereSwarmCanvas } from './ui/sphere-swarm-canvas';

const serviceToFormOptionIndex: Record<string, number> = {
  'brand-identity': 0,
  'video-editing': 1,
  'graphic-pieces': 2,
  'art-direction': 3,
};

interface ServicesProps {
  onSelectService?: (optionIndex: number) => void;
}

export default function Services({ onSelectService }: ServicesProps) {
  const { content, language } = useLanguage();
  const [activeShapeIndex, setActiveShapeIndex] = useState(0);

  const handleServiceSelect = (serviceId: string, index: number) => {
    setActiveShapeIndex(index);
    const optionIndex = serviceToFormOptionIndex[serviceId] ?? Math.min(index, 3);
    if (onSelectService) {
      onSelectService(optionIndex);
    } else {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="services"
      className="section-padding border-t border-white/[0.08] relative overflow-hidden"
    >
      {/* Full-Section Unobstructed Interactive 3D Particle Swarm Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <SphereSwarmCanvas activeShapeIndex={activeShapeIndex} />
      </div>

      <div className="editorial-container relative z-10">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-16">
          <div className="lg:col-span-5">
            <h2 className="text-3xl sm:text-5xl font-display font-semibold text-[#F4F4F0]">
              {content.services.sectionTitle}
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-white/75 text-base sm:text-lg font-light leading-relaxed max-w-[58ch]">
              {content.services.sectionSubtitle}
            </p>
          </div>
        </div>

        {/* Open Architectural Service Index Floating Directly Over the 3D Swarm (Zero Boxes) */}
        <div className="border-t border-white/[0.14]">
          {content.services.list.map((service, index) => {
            const isActive = activeShapeIndex === index;
            const cleanTitle = service.title.replace(/^\d+\.\s*/, '');

            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                onMouseEnter={() => setActiveShapeIndex(index)}
                onFocus={() => setActiveShapeIndex(index)}
                className={`group relative py-10 sm:py-12 border-b transition-colors duration-300 ${
                  isActive ? 'border-[#F4F4F0]/45' : 'border-white/[0.12]'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
                  {/* Column 1: Sculptural Index Numeral */}
                  <div className="lg:col-span-2 flex items-center gap-4">
                    <span
                      className={`text-2xl sm:text-3xl font-mono tabular-nums tracking-tight transition-colors duration-300 ${
                        isActive ? 'text-[#F4F4F0]' : 'text-white/30 group-hover:text-white/60'
                      }`}
                    >
                      0{index + 1}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-px flex-1 lg:max-w-[40px] transition-all duration-300 ${
                        isActive ? 'bg-[#F4F4F0] w-10' : 'bg-white/15 w-5'
                      }`}
                    />
                  </div>

                  {/* Column 2: Service Title & Editorial Narrative */}
                  <div className="lg:col-span-5">
                    <h3
                      className={`text-2xl sm:text-3xl font-display font-semibold mb-3.5 transition-colors duration-200 ${
                        isActive ? 'text-white' : 'text-[#F4F4F0]/85 group-hover:text-white'
                      }`}
                    >
                      {cleanTitle}
                    </h3>
                    <p className="text-white/75 font-light leading-relaxed text-[15px] sm:text-base max-w-[46ch]">
                      {service.description}
                    </p>
                  </div>

                  {/* Column 3: Open Deliverables + Direct Service CTA */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-6 lg:pl-6">
                    <ul className="space-y-2.5">
                      {service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-3 text-sm text-white/85 font-light leading-relaxed"
                        >
                          <span
                            aria-hidden="true"
                            className={`w-3 h-px shrink-0 mt-2.5 transition-colors duration-200 ${
                              isActive ? 'bg-[#F4F4F0]' : 'bg-white/30 group-hover:bg-[#F4F4F0]'
                            }`}
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div>
                      <button
                        type="button"
                        onClick={() => handleServiceSelect(service.id, index)}
                        className={`inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-xs ${
                          isActive
                            ? 'text-[#F4F4F0]'
                            : 'text-white/65 hover:text-[#F4F4F0]'
                        }`}
                      >
                        <span>
                          {language === 'es' ? 'Consultar este servicio' : 'Inquire About This Service'}
                        </span>
                        <ArrowRight
                          size={14}
                          className="group-hover:translate-x-1 transition-transform"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
