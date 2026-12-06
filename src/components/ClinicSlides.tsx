import { motion } from 'motion/react';
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SiteContent } from '../types/clinic';
import { ClinicImage } from './ClinicImage';

function buildWhatsappUrl(content: SiteContent, customText?: string) {
  const cleanWhatsapp = content.whatsapp.replace(/\D/g, '');
  if (!cleanWhatsapp) return '#contato';
  const msg =
    customText || `Olá! Gostaria de agendar um atendimento na ${content.clinicName}.`;
  return `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(msg)}`;
}

interface HeroSlideProps {
  content: SiteContent;
}

export function HeroSlide({ content }: HeroSlideProps) {
  const whatsappHref = buildWhatsappUrl(content);
  const isExternalWhatsapp = whatsappHref.startsWith('https://');

  return (
    <section
      id="inicio"
      className="relative min-h-[100dvh] flex items-center justify-center bg-[#17120D] overflow-hidden border-b border-[#E8DCC0]"
    >
      <div className="absolute inset-0 z-0">
        <ClinicImage
          src={content.heroImageUrl}
          alt={content.clinicName}
          fallbackLabel={content.clinicName}
          className="w-full h-full object-cover object-center brightness-[0.52] contrast-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#140F0B]/65 via-[#140F0B]/45 to-[#140F0B]/75"
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto w-full px-6 pt-20 pb-12 flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          <img
            src="/assets/aistudio/image_fc7953c3.png"
            alt={content.clinicName}
            referrerPolicy="no-referrer"
            className="w-full max-w-[300px] sm:max-w-[440px] lg:max-w-[520px] h-auto object-contain drop-shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
          />

          <a
            href={whatsappHref}
            target={isExternalWhatsapp ? '_blank' : undefined}
            rel={isExternalWhatsapp ? 'noopener noreferrer' : undefined}
            className="mt-9 sm:mt-11 inline-flex items-center gap-3 px-8 py-4 bg-[#B58938] text-white text-sm sm:text-base font-medium tracking-wide hover:bg-[#9C742C] transition-colors whitespace-nowrap shrink-0 shadow-[0_8px_24px_rgba(20,15,11,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C582]"
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            <span>{content.heroCtaText || 'Faça seu atendimento pelo WhatsApp'}</span>
            <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

interface TreatmentSlideProps {
  content: SiteContent;
}

export function TreatmentSlide({ content }: TreatmentSlideProps) {
  const steps = [
    { title: content.treatmentStep1Title, desc: content.treatmentStep1Desc },
    { title: content.treatmentStep2Title, desc: content.treatmentStep2Desc },
    { title: content.treatmentStep3Title, desc: content.treatmentStep3Desc },
  ];

  const whatsappHref = buildWhatsappUrl(
    content,
    `Olá! Gostaria de agendar uma avaliação sobre o tratamento na ${content.clinicName}.`
  );
  const isExternalWhatsapp = whatsappHref.startsWith('https://');

  return (
    <section
      id="tratamento"
      className="py-20 lg:py-28 bg-[#FBF8F1] border-b border-[#E8DCC0]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 order-2 lg:order-1 flex"
          >
            <div className="w-full h-full min-h-[320px] lg:min-h-[460px] border border-[#E8DCC0] bg-white p-2.5">
              <div className="w-full h-full overflow-hidden">
                <ClinicImage
                  src={content.treatmentImageUrl}
                  alt={content.treatmentSectionTitle}
                  fallbackLabel={content.treatmentSectionTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 order-1 lg:order-2 flex flex-col justify-center"
          >
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C742C] mb-2">
              02 · Processo
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1E1914] tracking-tight mb-4"
              style={{ textWrap: 'balance' }}
            >
              {content.treatmentSectionTitle}
            </h2>
            <p className="text-base text-[#5E5448] leading-relaxed mb-8">
              {content.treatmentDescription}
            </p>

            <div className="divide-y divide-[#E8DCC0] border-t border-b border-[#E8DCC0] mb-8">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: 0.08 * index, ease: [0.16, 1, 0.3, 1] }}
                  className="py-4"
                >
                  <h3 className="font-display text-xl sm:text-2xl font-medium text-[#1E1914] mb-1">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#5E5448] leading-relaxed">{step.desc}</p>
                </motion.div>
              ))}
            </div>

            <div>
              <a
                href={whatsappHref}
                target={isExternalWhatsapp ? '_blank' : undefined}
                rel={isExternalWhatsapp ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#9C742C] hover:text-[#7D5B1E] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Agendar avaliação pelo WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

interface AssistantSlideProps {
  content: SiteContent;
}

export function AssistantSlide({ content }: AssistantSlideProps) {
  const whatsappHref = buildWhatsappUrl(
    content,
    `Olá! Gostaria de falar com a equipe da ${content.clinicName} para agendar um horário.`
  );
  const isExternalWhatsapp = whatsappHref.startsWith('https://');

  return (
    <section
      id="equipe"
      className="py-20 lg:py-28 bg-white border-b border-[#E8DCC0]"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5"
          >
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C742C]">
              03 · Equipe de Atendimento
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1E1914] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {content.assistantSectionTitle}
            </h2>

            <div className="pt-4 border-t border-[#E8DCC0]">
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1E1914]">
                {content.assistantName}
              </h3>
              <p className="text-sm font-medium text-[#9C742C] mt-0.5">{content.assistantRole}</p>
            </div>

            <p className="text-base text-[#5E5448] leading-relaxed max-w-xl">
              {content.assistantBio}
            </p>

            <div className="pt-2">
              <a
                href={whatsappHref}
                target={isExternalWhatsapp ? '_blank' : undefined}
                rel={isExternalWhatsapp ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#9C742C] text-sm font-medium text-[#7D5B1E] hover:bg-[#9C742C] hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Agendar horário no WhatsApp</span>
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="border border-[#E8DCC0] bg-[#FBF8F1] p-2.5 max-w-md mx-auto lg:max-w-none">
              <div className="aspect-[3/4] overflow-hidden">
                <ClinicImage
                  src={content.assistantImageUrl}
                  alt={content.assistantName}
                  fallbackLabel={content.assistantName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

interface ContactFooterSlideProps {
  content: SiteContent;
  onOpenAdmin: () => void;
}

export function ContactFooterSlide({ content, onOpenAdmin }: ContactFooterSlideProps) {
  const whatsappHref = buildWhatsappUrl(content);
  const isExternalWhatsapp = whatsappHref.startsWith('https://');

  return (
    <footer
      id="contato"
      className="pt-20 pb-12 bg-[#FBF8F1] border-t border-[#E8DCC0]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C742C] mb-2">
              05 · Endereços e Agendamento
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1E1914] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Onde nos encontrar
            </h2>
          </div>

          <a
            href={whatsappHref}
            target={isExternalWhatsapp ? '_blank' : undefined}
            rel={isExternalWhatsapp ? 'noopener noreferrer' : undefined}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#9C742C] text-white text-sm font-medium hover:bg-[#7D5B1E] transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Agendar pelo WhatsApp</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#E8DCC0] p-7 space-y-3"
          >
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1E1914]">
              {content.saltoUnitName}
            </h3>
            <div className="space-y-2.5 pt-1 text-sm text-[#5E5448]">
              <p className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#9C742C] mt-1 shrink-0" />
                <span>{content.saltoAddress}</span>
              </p>
              <p className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#9C742C] mt-1 shrink-0" />
                <span>{content.saltoHours}</span>
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#E8DCC0] p-7 space-y-3"
          >
            <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1E1914]">
              {content.spUnitName}
            </h3>
            <div className="space-y-2.5 pt-1 text-sm text-[#5E5448]">
              <p className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#9C742C] mt-1 shrink-0" />
                <span>{content.spAddress}</span>
              </p>
              <p className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#9C742C] mt-1 shrink-0" />
                <span>{content.spHours}</span>
              </p>
            </div>
          </motion.div>
        </div>

        <div className="bg-white border border-[#E8DCC0] p-7 mb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#9C742C] mb-1.5">
              Telefone
            </p>
            <a
              href={`tel:${content.phone.replace(/\D/g, '')}`}
              className="inline-flex items-center gap-2 text-base font-medium text-[#1E1914] hover:text-[#9C742C] transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4 text-[#9C742C] shrink-0" />
              <span>{content.phone}</span>
            </a>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#9C742C] mb-1.5">
              WhatsApp
            </p>
            <a
              href={whatsappHref}
              target={isExternalWhatsapp ? '_blank' : undefined}
              rel={isExternalWhatsapp ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center gap-2 text-base font-medium text-[#1E1914] hover:text-[#9C742C] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#9C742C] shrink-0" />
              <span>Agendar Horário</span>
            </a>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#9C742C] mb-1.5">
              E-mail
            </p>
            <a
              href={`mailto:${content.email}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1E1914] hover:text-[#9C742C] transition-colors break-all"
            >
              <Mail className="w-4 h-4 text-[#9C742C] shrink-0" />
              <span>{content.email}</span>
            </a>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[#9C742C] mb-1.5">
              CNPJ
            </p>
            <p className="text-base font-medium text-[#1E1914] tabular-nums">{content.cnpj}</p>
          </div>
        </div>

        <div className="pt-8 border-t border-[#E8DCC0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B5F52]">
          <p>
            © {new Date().getFullYear()} {content.clinicName}. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-6">
            <a href="#inicio" className="hover:text-[#1E1914] transition-colors">
              Voltar ao topo
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#7D5B1E] hover:text-[#1E1914] font-medium transition-colors cursor-pointer"
            >
              Painel Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
