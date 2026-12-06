import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { MotionConfig } from 'motion/react';
import {
  auth,
  checkIsAdminUser,
  subscribeGalleryPhotos,
  subscribeSiteContent,
} from './firebase';
import {
  DEFAULT_GALLERY_PHOTOS,
  DEFAULT_SITE_CONTENT,
  GalleryPhoto,
  SiteContent,
} from './types/clinic';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { SlideProgress } from './components/SlideProgress';
import {
  AssistantSlide,
  ContactFooterSlide,
  HeroSlide,
  TreatmentSlide,
} from './components/ClinicSlides';
import { GallerySection } from './components/GallerySection';
import { AdminPanel } from './components/AdminPanel';
import { PromoGiftWidget } from './components/PromoGiftWidget';

export default function App() {
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>(DEFAULT_GALLERY_PHOTOS);
  const [hasRemoteGallery, setHasRemoteGallery] = useState(false);

  const [adminOpen, setAdminOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const allowed = await checkIsAdminUser(currentUser);
        setIsAdmin(allowed);
      } else {
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });

    const unsubContent = subscribeSiteContent((content) => {
      setSiteContent(content);
    });

    const unsubGallery = subscribeGalleryPhotos((photos, hasDocs) => {
      setGalleryPhotos(photos);
      setHasRemoteGallery(hasDocs);
    });

    return () => {
      unsubAuth();
      unsubContent();
      unsubGallery();
    };
  }, []);

  useEffect(() => {
    const syncHashAdmin = () => {
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
      }
    };
    syncHashAdmin();
    window.addEventListener('hashchange', syncHashAdmin);
    return () => window.removeEventListener('hashchange', syncHashAdmin);
  }, []);

  useEffect(() => {
    document.title = `${siteContent.clinicName} — Estética Avançada`;
  }, [siteContent.clinicName]);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-white text-[#1E1914] flex flex-col">
          <Navbar />
          <SlideProgress />

          <main className="flex-1">
            <HeroSlide content={siteContent} />
            <TreatmentSlide content={siteContent} />
            <AssistantSlide content={siteContent} />
            <GallerySection
              title={siteContent.gallerySectionTitle}
              subtitle={siteContent.gallerySectionSubtitle}
              saltoUnitName={siteContent.saltoUnitName}
              saltoAddress={siteContent.saltoAddress}
              spUnitName={siteContent.spUnitName}
              spAddress={siteContent.spAddress}
              photos={galleryPhotos}
            />
          </main>

          <ContactFooterSlide
            content={siteContent}
            onOpenAdmin={() => setAdminOpen(true)}
          />

          <PromoGiftWidget content={siteContent} />

          <AdminPanel
            isOpen={adminOpen}
            onClose={() => {
              setAdminOpen(false);
              if (window.location.hash === '#admin') {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
              }
            }}
            user={user}
            isAdmin={isAdmin}
            authLoading={authLoading}
            siteContent={siteContent}
            galleryPhotos={galleryPhotos}
            hasRemoteGallery={hasRemoteGallery}
          />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
