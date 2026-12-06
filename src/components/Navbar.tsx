import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { id: 'inicio', href: '#inicio', label: 'Início' },
  { id: 'tratamento', href: '#tratamento', label: 'Tratamento' },
  { id: 'equipe', href: '#equipe', label: 'Auxiliar' },
  { id: 'galerias', href: '#galerias', label: 'Galerias' },
  { id: 'contato', href: '#contato', label: 'Contato' },
];

export function Navbar() {
  const [activeId, setActiveId] = useState<string>('inicio');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    NAV_LINKS.forEach(({ id }) => {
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
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-[#E8DCC0]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 md:h-20 flex items-center justify-center">
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center justify-center gap-10 lg:gap-14"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`relative py-2 px-1 text-sm font-medium tracking-[0.12em] uppercase transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E3C582] ${
                  scrolled
                    ? isActive
                      ? 'text-[#7D5B1E] border-b border-[#9C742C]'
                      : 'text-[#8C6825] border-b border-transparent hover:text-[#1E1914] hover:border-[#9C742C]'
                    : isActive
                    ? 'text-[#F0D796] border-b border-[#E3C582]'
                    : 'text-[#E3C582] border-b border-transparent hover:text-[#FFF5D6] hover:border-[#E3C582]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="md:hidden ml-auto">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
            className={`inline-flex items-center justify-center w-11 h-11 transition-colors cursor-pointer ${
              scrolled
                ? 'text-[#8C6825] hover:text-[#1E1914]'
                : 'text-[#E3C582] hover:text-white'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          className={`md:hidden px-6 py-4 space-y-2 border-t ${
            scrolled
              ? 'bg-white/95 backdrop-blur-md border-[#E8DCC0]'
              : 'bg-[#140F0B]/92 backdrop-blur-md border-[#E3C582]/25'
          }`}
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block py-2 text-sm font-medium tracking-[0.12em] uppercase transition-colors ${
                scrolled
                  ? 'text-[#8C6825] hover:text-[#1E1914]'
                  : 'text-[#E3C582] hover:text-white'
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
