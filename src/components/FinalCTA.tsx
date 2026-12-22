import { motion } from 'motion/react';
import { ArrowRight, Mail, MessageSquare, AlertCircle, Loader2, CheckCircle2, ExternalLink } from 'lucide-react';
import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import CopyToClipboard from './CopyToClipboard';

interface FinalCTAProps {
  preselectedService?: { index: number; nonce: number } | null;
  /** Servicio marcado de entrada, en las páginas de un solo servicio */
  initialService?: number;
}

export default function FinalCTA({ preselectedService, initialService = -1 }: FinalCTAProps) {
  const { content, language } = useLanguage();
  const [deliveryState, setDeliveryState] = useState<'idle' | 'server' | 'fallback'>('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [highlightServiceGroup, setHighlightServiceGroup] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  // Sin nada marcado de serie: si viene marcado, la gente lo deja así y el dato no sirve
  const [projectTypeIndex, setProjectTypeIndex] = useState(initialService);
  const [budgetIndex, setBudgetIndex] = useState(-1);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot

  const projectTypeOptions = content.contact.form.projectTypeOptions;
  const budgetOptions = content.contact.form.budgetOptions;

  const unset = language === 'en' ? 'Not specified' : 'Sin indicar';
  const selectedProjectType = projectTypeOptions[projectTypeIndex] || unset;
  const selectedBudget = budgetOptions[budgetIndex] || unset;

  useEffect(() => {
    if (!preselectedService) return;
    const safeIdx = Math.max(0, Math.min(preselectedService.index, projectTypeOptions.length - 1));
    setProjectTypeIndex(safeIdx);
    setDeliveryState('idle');
    setHighlightServiceGroup(true);
    const timer = window.setTimeout(() => setHighlightServiceGroup(false), 1600);
    return () => window.clearTimeout(timer);
  }, [preselectedService, projectTypeOptions.length]);

  const formattedBriefText = useMemo(() => {
    if (language === 'en') {
      return `Name: ${name}\nEmail: ${email}\nProject Type: ${selectedProjectType}\nEstimated Budget: ${selectedBudget}\n\nProject Details:\n${message}`;
    }
    return `Nombre: ${name}\nCorreo: ${email}\nTipo de encargo: ${selectedProjectType}\nPresupuesto orientativo: ${selectedBudget}\n\nDetalles del encargo:\n${message}`;
  }, [language, name, email, selectedProjectType, selectedBudget, message]);

  const mailtoUrl = useMemo(() => {
    const subject = encodeURIComponent(
      language === 'en'
        ? `New project from ${name} (${selectedProjectType})`
        : `Nuevo proyecto de ${name} (${selectedProjectType})`
    );
    const body = encodeURIComponent(formattedBriefText);
    return `mailto:${content.global.email}?subject=${subject}&body=${body}`;
  }, [language, name, selectedProjectType, formattedBriefText, content.global.email]);

  const whatsappBriefUrl = useMemo(() => {
    const phone = content.global.whatsapp.replace(/\+/g, '').replace(/\s/g, '');
    const intro =
      language === 'en'
        ? `Hi Denis, I'd like to request an estimate:\n\n`
        : `Hola Denis, te escribo para pedir presupuesto:\n\n`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(intro + formattedBriefText)}`;
  }, [content.global.whatsapp, language, formattedBriefText]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          projectType: selectedProjectType,
          budget: selectedBudget,
          message,
          website,
          language,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        if (data.deliveryMode === 'fallback') {
          setDeliveryState('fallback');
        } else {
          setDeliveryState('server');
        }
      } else if (response.status >= 400 && response.status < 500 && data.error) {
        setErrorMessage(data.error);
      } else {
        setDeliveryState('fallback');
      }
    } catch {
      setDeliveryState('fallback');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setDeliveryState('idle');
    setErrorMessage(null);
  };

  if (deliveryState === 'server') {
    return (
      <section id="contact" className="section-padding border-t border-[var(--line)]">
        <div className="editorial-container">
          <div className="max-w-2xl mx-auto py-12 text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="w-12 h-12 rounded-full bg-premium-gold/15 flex items-center justify-center mx-auto text-premium-gold">
                <CheckCircle2 size={24} />
              </div>
              <h2 className="text-3xl md:text-4xl font-display font-semibold text-[var(--ink)]">
                {content.ui.thanks}
              </h2>
              <p className="text-base sm:text-lg text-[var(--muted)] font-light max-w-lg mx-auto leading-relaxed">
                {content.contact.successMessage}
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setName('');
                    setEmail('');
                    setMessage('');
                    resetForm();
                  }}
                  className="inline-flex items-center justify-center h-11 px-7 bg-[var(--ink)] text-white hover:bg-[var(--blue)] transition-colors rounded-full font-display font-semibold text-sm cursor-pointer"
                >
                  {content.ui.backToForm}
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    );
  }

  if (deliveryState === 'fallback') {
    return (
      <section id="contact" className="section-padding border-t border-[var(--line)]">
        <div className="editorial-container">
          <div className="max-w-2xl mx-auto py-12 text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="w-12 h-12 rounded-full bg-premium-gold/15 flex items-center justify-center mx-auto text-premium-gold">
                <Mail size={22} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[var(--ink)]">
                {language === 'es' ? 'Tu mensaje está listo' : 'Your message is ready'}
              </h2>
              <p className="text-base text-[var(--muted)] font-light max-w-xl mx-auto leading-relaxed">
                {language === 'es'
                  ? 'Para que me llegue al momento, envíalo desde tu correo o por WhatsApp. Ya va todo rellenado:'
                  : 'To reach me right away, send it from your email or WhatsApp. It\'s all filled in:'}
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 justify-center pt-2">
                <a
                  href={mailtoUrl}
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-[var(--ink)] text-white hover:bg-[var(--blue)] font-display font-semibold text-xs sm:text-sm transition-colors"
                >
                  <Mail size={16} />
                  <span>{language === 'es' ? 'Abrir el correo' : 'Open in email'}</span>
                  <ExternalLink size={14} />
                </a>

                <a
                  href={whatsappBriefUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-transparent border border-[var(--line)] hover:border-[var(--line)] text-[var(--ink)] font-display font-medium text-xs sm:text-sm transition-colors"
                >
                  <MessageSquare size={16} className="text-[var(--ink)]" />
                  <span>{language === 'es' ? 'Enviar por WhatsApp' : 'Send via WhatsApp'}</span>
                </a>
              </div>

              <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 border-t border-[var(--line)]">
                <div className="flex items-center gap-3 text-xs font-mono text-[var(--muted)]">
                  <span>{language === 'es' ? 'Copiar el resumen:' : 'Copy the summary:'}</span>
                  <CopyToClipboard text={formattedBriefText} />
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] hover:text-[var(--ink)] underline underline-offset-4 cursor-pointer"
                >
                  {content.ui.backToForm}
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="section-padding border-t border-[var(--line)]">
      <div className="editorial-container">
        {/* Open 12-Column Editorial Contact Layout (Zero Outer Box, Zero Inner Card Boxes) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left Column: Editorial Lead + Unboxed Direct Channels */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 flex flex-col justify-between text-left"
          >
            <div>
              <h2 className="text-3xl sm:text-5xl font-display font-semibold mb-6 leading-[1.04] text-[var(--ink)]">
                {content.contact.h2}
              </h2>
              <p className="text-base sm:text-lg text-[var(--muted)] mb-12 font-light leading-relaxed max-w-[42ch]">
                {content.contact.subtitle}
              </p>
            </div>

            <div className="border-t border-[var(--line)] divide-y divide-[var(--line)]">
              {/* Unboxed Direct Email Row */}
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <Mail size={17} className="text-premium-gold shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] mb-0.5">
                      {content.contact.directEmailLabel}
                    </div>
                    {/* Si no cabe, corta tras la arroba y no a mitad de palabra */}
                    <div className="text-sm sm:text-base font-medium text-[var(--ink)]">
                      {content.contact.directEmail.split('@')[0]}@<wbr />{content.contact.directEmail.split('@')[1]}
                    </div>
                  </div>
                </div>
                <div className="shrink-0">
                  <CopyToClipboard text={content.contact.directEmail} />
                </div>
              </div>

              {/* Unboxed Direct WhatsApp Row */}
              {content.global.whatsapp && (
                <a
                  href={`https://wa.me/${content.global.whatsapp.replace(/\+/g, '').replace(/\s/g, '')}?text=${encodeURIComponent(content.contact.whatsappMessageText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-5 flex items-center justify-between gap-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
                >
                  <div className="flex items-center gap-3.5">
                    <MessageSquare size={17} className="text-[var(--ink)] shrink-0" />
                    <span className="text-sm sm:text-base font-medium text-[var(--ink)] group-hover:text-[var(--ink)] transition-colors">
                      {content.contact.whatsappLabel}
                    </span>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-[var(--soft)] group-hover:text-[var(--ink)] group-hover:translate-x-1 transition-all"
                  />
                </a>
              )}
            </div>
          </motion.div>

          {/* Right Column: Minimalist Editorial Form with Bottom-Line Inputs */}
          <motion.form
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4, delay: 0.06 }}
            className="lg:col-span-7 space-y-9 text-left"
            onSubmit={handleSubmit}
          >
            {/* Invisible honeypot field for spam bots */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-red-500/10 border border-red-500/35 text-red-200 text-sm flex items-center gap-3"
              >
                <AlertCircle size={17} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Name & Email — Minimalist Bottom-Border Editorial Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <label
                  htmlFor="contact-name"
                  className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] block mb-1"
                >
                  {content.contact.form.nameLabel} *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={content.contact.form.namePlaceholder}
                  className="w-full bg-transparent border-0 border-b border-[var(--line)] focus:border-[var(--ink)] px-0 py-3.5 text-base text-[var(--ink)] placeholder:text-[var(--soft)] focus:outline-none transition-colors rounded-none"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] block mb-1"
                >
                  {content.contact.form.emailLabel} *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={180}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={content.contact.form.emailPlaceholder}
                  className="w-full bg-transparent border-0 border-b border-[var(--line)] focus:border-[var(--ink)] px-0 py-3.5 text-base text-[var(--ink)] placeholder:text-[var(--soft)] focus:outline-none transition-colors rounded-none"
                />
              </div>
            </div>

            {/* Project Type — Sculptural Pill Selectors */}
            <fieldset className="space-y-3.5">
              <legend className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                {content.contact.form.projectTypeLabel}
              </legend>
              <div
                role="radiogroup"
                aria-label={content.contact.form.projectTypeLabel}
                className={`flex flex-wrap gap-2.5 rounded-xl transition-all ${
                  highlightServiceGroup ? 'ring-2 ring-premium-gold/70 ring-offset-4 ring-offset-[var(--bg)]' : ''
                }`}
              >
                {projectTypeOptions.map((opt: string, idx: number) => {
                  const isSelected = projectTypeIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setProjectTypeIndex(idx)}
                      className={`min-h-[42px] px-5 py-2 text-xs sm:text-sm rounded-full border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold ${
                        isSelected
                          ? 'bg-[var(--ink)] text-white border-[var(--ink)] font-semibold shadow-[0_8px_24px_rgba(51,96,255,0.18)]'
                          : 'bg-white text-[var(--muted)] border-[var(--line)] hover:border-[var(--line)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Budget — Sculptural Pill Selectors */}
            <fieldset className="space-y-3.5">
              <legend className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
                {content.contact.form.budgetLabel}
              </legend>
              <div
                role="radiogroup"
                aria-label={content.contact.form.budgetLabel}
                className="flex flex-wrap gap-2.5"
              >
                {budgetOptions.map((opt: string, idx: number) => {
                  const isSelected = budgetIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setBudgetIndex(idx)}
                      className={`min-h-[40px] px-4 py-2 text-xs sm:text-[13px] rounded-full border transition-all duration-150 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold ${
                        isSelected
                          ? 'bg-[var(--ink)] text-white border-[var(--ink)] font-semibold shadow-[0_8px_24px_rgba(51,96,255,0.18)]'
                          : 'bg-white text-[var(--muted)] border-[var(--line)] hover:border-[var(--line)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Brief Message — Minimalist Bottom-Border Editorial Textarea */}
            <div>
              <label
                htmlFor="contact-message"
                className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] block mb-1"
              >
                {content.contact.form.messageLabel} *
              </label>
              <textarea
                id="contact-message"
                rows={3}
                required
                maxLength={4000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={content.contact.form.messagePlaceholder}
                className="w-full bg-transparent border-0 border-b border-[var(--line)] focus:border-[var(--ink)] px-0 py-3.5 text-base text-[var(--ink)] placeholder:text-[var(--soft)] focus:outline-none transition-colors resize-none rounded-none"
              />
            </div>

            {/* Submit */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="group h-[52px] shrink-0 whitespace-nowrap px-9 bg-premium-gold text-white hover:bg-[#76A8FF] disabled:opacity-60 transition-all duration-200 rounded-full font-display font-semibold text-sm tracking-tight inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_12px_40px_rgba(76,141,255,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>{language === 'es' ? 'Enviando...' : 'Sending...'}</span>
                  </>
                ) : (
                  <>
                    <span>{content.contact.form.submitButton}</span>
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
              <p className="text-xs font-mono text-[var(--muted)]">
                {content.contact.form.microcopy}
              </p>
            </div>
          </motion.form>
        </div>

        {/* Open Editorial Agency Strip Below Hairline */}
        {content.about.agencyBlock && (
          <div className="mt-20 pt-8 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h3 className="text-sm font-display font-semibold text-[var(--ink)] mb-1">
                {content.about.agencyBlock.title}
              </h3>
              <p className="text-xs sm:text-sm font-light text-[var(--muted)] leading-relaxed">
                {content.about.agencyBlock.description}
              </p>
            </div>
            <a
              href={`mailto:${content.about.agencyBlock.email}`}
              className="shrink-0 text-xs sm:text-sm font-mono text-[var(--ink)] hover:text-premium-gold underline underline-offset-4 transition-colors"
            >
              {content.about.agencyBlock.email}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
