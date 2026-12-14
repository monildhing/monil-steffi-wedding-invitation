import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { CalendarIntegration } from './components/CalendarIntegration';
import { CoupleIntroduction } from './components/CoupleIntroduction';
import { EventSection } from './components/EventSection';
import { FamilyDetails } from './components/FamilyDetails';
import { Footer } from './components/Footer';
import { GaneshBlessing } from './components/GaneshBlessing';
import { HostInvitation } from './components/HostInvitation';
import { MusicPlayer } from './components/MusicPlayer';
import { OpeningEnvelope } from './components/OpeningEnvelope';
import { PhotoGallery } from './components/PhotoGallery';
import { RSVPForm } from './components/RSVPForm';
import { RsvpContacts } from './components/RsvpContacts';
import { ScrollHint } from './components/ScrollHint';
import { SiteHeader } from './components/SiteHeader';
import { VenueSection } from './components/VenueSection';
import { WeddingCountdown } from './components/WeddingCountdown';
import { GlitterBackdrop, OpeningBackdrop, PetalShower } from './components/ui/Ambient';
import { MusicProvider } from './context/MusicContext';
import { ToastProvider } from './context/ToastContext';

export default function App() {
  const [opened, setOpened] = useState(false);
  const handleOpen = useCallback(() => setOpened(true), []);

  // Honour deep links (e.g. …/#rsvp) once the invitation has been opened.
  useEffect(() => {
    if (!opened) return;
    const hash = window.location.hash;
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const timer = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 1200);
    return () => clearTimeout(timer);
  }, [opened]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <MusicProvider>
            {/* Phone-width column on every screen (see .app-frame in theme.css). */}
            <div className="app-frame">
              {/* The opening page's glow and mandala, then the glitter, behind every section. */}
              <OpeningBackdrop className="fixed inset-0 -z-1 mx-auto max-w-(--app-width)" />
              <GlitterBackdrop />
              <AnimatePresence>{!opened && <OpeningEnvelope key="envelope" onOpen={handleOpen} />}</AnimatePresence>

              {opened && (
                <>
                  <SiteHeader />
                  <main id="invitation">
                    <GaneshBlessing />
                    <CoupleIntroduction />
                    <PhotoGallery />
                    <FamilyDetails />
                    <WeddingCountdown />
                    <HostInvitation />
                    <EventSection />
                    <VenueSection />
                    <CalendarIntegration />
                    <RSVPForm />
                    <RsvpContacts />
                  </main>
                  <Footer />
                  <PetalShower />
                  <MusicPlayer />
                  <ScrollHint />
                </>
              )}
            </div>
          </MusicProvider>
        </ToastProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
