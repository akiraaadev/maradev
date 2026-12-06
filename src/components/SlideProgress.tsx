import { useEffect, useState } from 'react';

const SLIDES = [
  { id: 'inicio', label: '01 · Clínica' },
  { id: 'tratamento', label: '02 · Tratamento' },
  { id: 'equipe', label: '03 · Auxiliar' },
  { id: 'galerias', label: '04 · Galerias' },
  { id: 'contato', label: '05 · Unidades' },
];

export function SlideProgress() {
  const [activeId, setActiveId] = useState<string>('inicio');

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    SLIDES.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveId(id);
            }
          });
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
      );

      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  return (
    <aside
      aria-label="Progresso dos slides"
      className="hidden xl:flex fixed right-7 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-3"
    >
      {SLIDES.map((slide) => {
        const isActive = activeId === slide.id;
        return (
          <a
            key={slide.id}
            href={`#${slide.id}`}
            className="group flex items-center gap-3 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9C742C]"
          >
            <span
              className={`text-[11px] font-medium tracking-wider transition-all duration-200 whitespace-nowrap ${
                isActive
                  ? 'text-[#7D5B1E] opacity-100 translate-x-0'
                  : 'text-[#6B5F52] opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'
              }`}
            >
              {slide.label}
            </span>
            <span
              className={`block h-[2px] transition-all duration-200 ${
                isActive ? 'w-8 bg-[#9C742C]' : 'w-4 bg-[#D8C7A4] group-hover:w-6 group-hover:bg-[#B58938]'
              }`}
            />
          </a>
        );
      })}
    </aside>
  );
}
