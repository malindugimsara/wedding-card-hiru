import { useState } from "react";
import { WeddingProvider, useWedding } from "@/lib/wedding-context";
import { Navbar } from "@/components/wedding/Navbar";
import { Hero } from "@/components/wedding/Hero";
import { EnvelopeOpening } from "@/components/wedding/EnvelopeOpening";
import { IntroScreen } from "@/components/wedding/IntroScreen";
import { InvitationCard } from "@/components/wedding/InvitationCard";
import { Countdown } from "@/components/wedding/Countdown";
import { EventDetails } from "@/components/wedding/EventDetails";
import { Gallery } from "@/components/wedding/Gallery";
import { SaveTheDate } from "@/components/wedding/SaveTheDate";
import { Footer } from "@/components/wedding/Footer";
import { FloatingPetals } from "@/components/wedding/Decorations";
import { MusicPlayer } from "@/components/wedding/MusicPlayer";
import RSVPForm from "@/components/wedding/RSVPForm";

type Stage = "intro" | "envelope" | "open";

const IndexInner = () => {
  const [stage, setStage] = useState<Stage>("intro");
  const { setTheme } = useWedding();

  return (
    <div
      className={`min-h-screen relative ${
        stage !== "open" ? "h-[100dvh] overflow-hidden" : ""
      }`}
    >
      {stage === "intro" && (
        <IntroScreen
          onComplete={() => {
            setTheme("light"); // Envelope & Hero දෙකම light theme නම් flash එක නවතිනවා
            setStage("envelope");
          }}
        />
      )}

      {/* Butterfly flight එක ඉවර වුණාට පස්සෙයි onComplete call වෙන්නේ */}
      <EnvelopeOpening
        open={stage === "envelope"}
        onComplete={() => {
          setTheme("light");
          setStage("open");
        }}
      />

      {stage === "open" && (
        <>
          <FloatingPetals count={12} />
          <MusicPlayer shouldPlay={true} />
          <Navbar />
        </>
      )}

      {/* Envelope එක තියෙද්දීම Hero එක යටින් preload වෙනවා */}
      {stage !== "intro" && (
        <main>
          <Hero opened={stage === "open"} onOpenInvitation={() => {}} />

          {stage === "open" && (
            <>
              <InvitationCard />
              <Countdown />
              <EventDetails />
              <Gallery />
              <SaveTheDate />
              <RSVPForm />
              <Footer />
            </>
          )}
        </main>
      )}
    </div>
  );
};

const Index = () => (
  <WeddingProvider>
    <IndexInner />
  </WeddingProvider>
);

export default Index;