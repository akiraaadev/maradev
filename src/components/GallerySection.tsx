import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Images, MapPin, X } from 'lucide-react';
import { ClinicUnit, GalleryPhoto } from '../types/clinic';
import { ClinicImage } from './ClinicImage';

interface GallerySectionProps {
  title: string;
  subtitle: string;
  saltoUnitName: string;
  saltoAddress: string;
  spUnitName: string;
  spAddress: string;
  photos: GalleryPhoto[];
}

export function GallerySection({
  title,
  subtitle,
  saltoUnitName,
  saltoAddress,
  spUnitName,
  spAddress,
  photos,
}: GallerySectionProps) {
  const [selectedUnit, setSelectedUnit] = useState<ClinicUnit | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);

  const saltoPhotos = photos.filter((p) => p.unit === 'salto');
  const spPhotos = photos.filter((p) => p.unit === 'saopaulo');

  const activeUnitPhotos =
    selectedUnit === 'salto' ? saltoPhotos : selectedUnit === 'saopaulo' ? spPhotos : [];
  const activeUnitName = selectedUnit === 'salto' ? saltoUnitName : spUnitName;
  const activeUnitAddress = selectedUnit === 'salto' ? saltoAddress : spAddress;

  const openUnitGallery = (unit: ClinicUnit) => {
    setSelectedUnit(unit);
    setActivePhotoIndex(0);
  };

  useEffect(() => {
    if (!selectedUnit) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedUnit(null);
      if (activeUnitPhotos.length > 1) {
        if (e.key === 'ArrowRight') {
          setActivePhotoIndex((idx) => (idx + 1) % activeUnitPhotos.length);
        }
        if (e.key === 'ArrowLeft') {
          setActivePhotoIndex(
            (idx) => (idx - 1 + activeUnitPhotos.length) % activeUnitPhotos.length
          );
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedUnit, activeUnitPhotos.length]);

  const unitBlocks: {
    unit: ClinicUnit;
    indexLabel: string;
    name: string;
    address: string;
    unitPhotos: GalleryPhoto[];
  }[] = [
    {
      unit: 'salto',
      indexLabel: 'Galeria 01',
      name: saltoUnitName,
      address: saltoAddress,
      unitPhotos: saltoPhotos,
    },
    {
      unit: 'saopaulo',
      indexLabel: 'Galeria 02',
      name: spUnitName,
      address: spAddress,
      unitPhotos: spPhotos,
    },
  ];

  return (
    <section
      id="galerias"
      className="py-24 lg:py-32 bg-white border-t border-[#E8DCC0]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl mb-14"
        >
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C742C] mb-3">
            04 · Espaços e Estrutura
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1E1914] tracking-tight mb-4"
            style={{ textWrap: 'balance' }}
          >
            {title}
          </h2>
          <p className="text-base text-[#5E5448] leading-relaxed">{subtitle}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {unitBlocks.map((block, idx) => {
            const coverPhoto = block.unitPhotos[0];
            const photoCountText =
              block.unitPhotos.length === 1
                ? '1 foto disponível'
                : `${block.unitPhotos.length} fotos disponíveis`;

            return (
              <motion.button
                key={block.unit}
                type="button"
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => openUnitGallery(block.unit)}
                className="group text-left bg-[#FBF8F1] border border-[#E8DCC0] hover:border-[#9C742C] transition-colors flex flex-col overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C742C]"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-white border-b border-[#E8DCC0]">
                  <ClinicImage
                    src={coverPhoto?.imageUrl ?? ''}
                    alt={block.name}
                    fallbackLabel={block.name}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div className="p-7 sm:p-8 flex-1 flex flex-col justify-between gap-6 w-full">
                  <div>
                    <div className="flex items-center justify-between gap-4 text-xs text-[#7D5B1E] font-medium mb-2">
                      <span className="uppercase tracking-[0.18em]">{block.indexLabel}</span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums text-[#5E5448]">
                        <Images className="w-3.5 h-3.5 text-[#9C742C]" />
                        <span>{photoCountText}</span>
                      </span>
                    </div>

                    <h3 className="font-display text-3xl font-medium text-[#1E1914] mb-3">
                      {block.name}
                    </h3>

                    <p className="text-sm text-[#5E5448] flex items-start gap-2 leading-relaxed">
                      <MapPin className="w-4 h-4 text-[#9C742C] mt-0.5 shrink-0" />
                      <span>{block.address}</span>
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E8DCC0] flex items-center justify-between text-sm font-medium text-[#9C742C] group-hover:text-[#7D5B1E] transition-colors">
                    <span>Ver fotos da unidade</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedUnit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#1E1914]/88 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
            onClick={() => setSelectedUnit(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Galeria de fotos — ${activeUnitName}`}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.985 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative max-w-5xl w-full max-h-[92vh] bg-white border border-[#C9A45C]/50 flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 bg-[#FBF8F1] border-b border-[#E8DCC0] flex items-center justify-between gap-4 shrink-0">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#9C742C]">
                    {activeUnitName}
                  </p>
                  <p className="text-xs text-[#5E5448] truncate mt-0.5">{activeUnitAddress}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {activeUnitPhotos.length > 0 && (
                    <span className="text-xs font-medium text-[#5E5448] tabular-nums">
                      {activePhotoIndex + 1} / {activeUnitPhotos.length}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="Fechar galeria"
                    onClick={() => setSelectedUnit(null)}
                    className="w-10 h-10 bg-white border border-[#E8DCC0] text-[#1E1914] hover:border-[#9C742C] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {activeUnitPhotos.length === 0 ? (
                <div className="p-16 text-center text-sm text-[#5E5448]">
                  Nenhuma foto cadastrada nesta unidade ainda. Adicione fotos pelo Painel Admin.
                </div>
              ) : (
                <>
                  <div className="relative bg-[#FBF8F1] flex-1 min-h-[280px] max-h-[58vh] flex items-center justify-center overflow-hidden">
                    <ClinicImage
                      src={activeUnitPhotos[activePhotoIndex]?.imageUrl ?? ''}
                      alt={activeUnitPhotos[activePhotoIndex]?.title ?? activeUnitName}
                      className="w-full h-full max-h-[58vh] object-contain"
                    />

                    {activeUnitPhotos.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label="Foto anterior"
                          onClick={() =>
                            setActivePhotoIndex(
                              (activePhotoIndex - 1 + activeUnitPhotos.length) %
                                activeUnitPhotos.length
                            )
                          }
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/92 border border-[#E8DCC0] hover:border-[#9C742C] flex items-center justify-center text-[#1E1914] cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Próxima foto"
                          onClick={() =>
                            setActivePhotoIndex(
                              (activePhotoIndex + 1) % activeUnitPhotos.length
                            )
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/92 border border-[#E8DCC0] hover:border-[#9C742C] flex items-center justify-center text-[#1E1914] cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 border-t border-[#E8DCC0] bg-white space-y-4 shrink-0">
                    <div>
                      <h4 className="font-display text-2xl font-medium text-[#1E1914]">
                        {activeUnitPhotos[activePhotoIndex]?.title}
                      </h4>
                      {activeUnitPhotos[activePhotoIndex]?.caption && (
                        <p className="text-sm text-[#5E5448] mt-1">
                          {activeUnitPhotos[activePhotoIndex]?.caption}
                        </p>
                      )}
                    </div>

                    {activeUnitPhotos.length > 1 && (
                      <div className="flex items-center gap-3 overflow-x-auto pt-1 pb-1">
                        {activeUnitPhotos.map((photo, index) => {
                          const isCurrent = index === activePhotoIndex;
                          return (
                            <button
                              key={photo.id}
                              type="button"
                              onClick={() => setActivePhotoIndex(index)}
                              aria-label={`Visualizar ${photo.title}`}
                              className={`w-20 h-14 shrink-0 overflow-hidden border-2 transition-all cursor-pointer ${
                                isCurrent
                                  ? 'border-[#9C742C] opacity-100'
                                  : 'border-[#E8DCC0] opacity-65 hover:opacity-100'
                              }`}
                            >
                              <ClinicImage
                                src={photo.imageUrl}
                                alt={photo.title}
                                className="w-full h-full object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
