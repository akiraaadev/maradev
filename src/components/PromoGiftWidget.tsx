import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Gift, MessageCircle, X } from 'lucide-react';
import { SiteContent } from '../types/clinic';

interface PromoGiftWidgetProps {
  content: SiteContent;
}

const COUNTDOWN_SECONDS = 30;
const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutos na mesma sessão

export function PromoGiftWidget({ content }: PromoGiftWidgetProps) {
  const [visible, setVisible] = useState(true);
  const [opened, setOpened] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const returnTimerRef = useRef<number | null>(null);

  const scheduleReturn = useCallback(() => {
    if (returnTimerRef.current !== null) {
      window.clearTimeout(returnTimerRef.current);
    }
    returnTimerRef.current = window.setTimeout(() => {
      setSecondsLeft(COUNTDOWN_SECONDS);
      setVisible(true);
      returnTimerRef.current = null;
    }, COOLDOWN_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (returnTimerRef.current !== null) {
        window.clearTimeout(returnTimerRef.current);
      }
    };
  }, []);

  const handleDismiss = useCallback(() => {
    setOpened(false);
    setVisible(false);
    scheduleReturn();
  }, [scheduleReturn]);

  // Contagem regressiva de 30s enquanto o quadrado estiver visível e fechado
  useEffect(() => {
    if (!visible || opened) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setVisible(false);
          scheduleReturn();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [visible, opened, scheduleReturn]);

  useEffect(() => {
    if (!opened) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [opened, handleDismiss]);

  const cleanWhatsapp = content.whatsapp.replace(/\D/g, '');
  const promoWhatsappHref = cleanWhatsapp
    ? `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
        `Olá! Abri o presente no site da ${content.clinicName} e quero aproveitar a promoção.`
      )}`
    : '#contato';
  const isExternalWhatsapp = promoWhatsappHref.startsWith('https://');

  return (
    <>
      <AnimatePresence>
        {visible && !opened && (
          <motion.div
            initial={{ opacity: 0, x: -24, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -24, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-4 sm:left-8 top-20 sm:top-24 z-30 w-[195px] sm:w-[224px] bg-white border border-[#C9A45C] shadow-[0_14px_38px_rgba(20,15,11,0.22)]"
          >
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Fechar aviso de presente"
              className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center text-[#6B5F52] hover:text-[#1E1914] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setOpened(true)}
              className="w-full p-5 text-left flex flex-col items-start gap-3 hover:bg-[#FBF8F1] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C742C]"
            >
              <div className="w-full flex items-center justify-between pr-5">
                <Gift className="w-5 h-5 text-[#9C742C]" strokeWidth={1.75} />
                <span className="text-xs font-medium text-[#7D5B1E] tabular-nums">
                  {secondsLeft}s
                </span>
              </div>

              <div className="space-y-1">
                <p className="font-display text-xl leading-tight font-medium text-[#1E1914]">
                  Você ganhou um presente
                </p>
                <p className="text-xs text-[#7D5B1E] font-medium">
                  Clique aqui para abrir
                </p>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {opened && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#140F0B]/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={handleDismiss}
            role="dialog"
            aria-modal="true"
            aria-label="Promoção desbloqueada"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full bg-white border border-[#C9A45C] p-8 sm:p-10 text-center shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
            >
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Fechar promoção"
                className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center text-[#5E5448] hover:text-[#1E1914] border border-transparent hover:border-[#E8DCC0] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-12 h-12 mx-auto mb-5 bg-[#FBF8F1] border border-[#E8DCC0] flex items-center justify-center">
                <Gift className="w-6 h-6 text-[#9C742C]" strokeWidth={1.6} />
              </div>

              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C742C] mb-2">
                {content.clinicName}
              </p>

              <h3 className="font-display text-3xl sm:text-4xl font-medium text-[#1E1914] mb-3">
                Você acabou de ganhar uma promoção!
              </h3>

              <p className="text-sm text-[#5E5448] leading-relaxed mb-7">
                Garanta sua condição exclusiva diretamente com nossa equipe pelo WhatsApp.
              </p>

              <a
                href={promoWhatsappHref}
                target={isExternalWhatsapp ? '_blank' : undefined}
                rel={isExternalWhatsapp ? 'noopener noreferrer' : undefined}
                onClick={handleDismiss}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#9C742C] text-white text-sm font-medium hover:bg-[#7D5B1E] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C742C]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Clique aqui</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
