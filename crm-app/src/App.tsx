import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { sichererPfad } from "@/lib/sichererPfad";
import Index from "./pages/Index";
import HeutePage from "./pages/HeutePage";
import Auth from "./pages/Auth";
import StatisticsPage from "./pages/StatisticsPage";
import OrderVolumePage from "./pages/OrderVolumePage";
import DmcPage from "./pages/DmcPage";
import OffersPage from "./pages/OffersPage";
import NotFound from "./pages/NotFound";
import OAuthConsent from "./pages/OAuthConsent";
import BuchhaltungPage from "./pages/BuchhaltungPage";
import ExportPage from "./pages/ExportPage";
import BelegePage from "./pages/BelegePage";
import BelegEditor from "./pages/BelegEditor";
import KundenPage from "./pages/KundenPage";
import KassabuchPage from "./pages/KassabuchPage";
const LiquiditaetPage = lazy(() => import("./pages/LiquiditaetPage"));
const HausPage = lazy(() => import("./pages/HausPage"));
import ArchivPage from "./pages/ArchivPage";
import FirmaPage from "./pages/FirmaPage";
import WuenschePage from './pages/WuenschePage';
import BesprechungenPage from './pages/BesprechungenPage';
import MahnwesenPage from './pages/MahnwesenPage';
import VertraegePage from './pages/VertraegePage';
import VertragEditor from './pages/VertragEditor';
import Unterschreiben from './pages/Unterschreiben';
import WartungPage from './pages/WartungPage';
import BriefePage from './pages/BriefePage';
import WerbeerfolgPage from './pages/WerbeerfolgPage';
import AppsPage from './pages/AppsPage';
import AppSeite from './pages/AppSeite';
import SitzungSeite from './pages/SitzungSeite';
import { CockpitMelden } from '@/components/aenderungswunsch/AenderungswunschKnopf';

const queryClient = new QueryClient();

/**
 * Je Beleg eine frische Editor-Seite. Sonst bliebe beim Sprung von einem
 * Angebot auf „/beleg/neu“ (vorbereitete Anzahlung) der alte Stand stehen.
 */
function BelegSeite() {
  const { id } = useParams();
  return <BelegEditor key={id} />;
}


function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Laden...</div>
      </div>
    );
  }

  if (!user) {
    // Nach dem Login zurück genau hierher (z. B. Vertrag per QR am Handy geöffnet).
    const ziel = location.pathname + location.search;
    return <Navigate to={ziel === '/' ? '/auth' : `/auth?next=${encodeURIComponent(ziel)}`} replace />;
  }

  return <>{children}</>;
}

function AuthRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Laden...</div>
      </div>
    );
  }

  if (user) {
    return <Navigate to={sichererPfad(new URLSearchParams(location.search).get('next'))} replace />;
  }

  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <CockpitMelden />
        <Routes>
          {/* Startseite: nur, was heute ansteht. Die Pipeline (bisherige Startseite) liegt unter /crm. */}
          <Route path="/" element={<ProtectedRoute><HeutePage /></ProtectedRoute>} />
          <Route
            path="/crm"
            element={
              <ProtectedRoute>
                <Index />
              </ProtectedRoute>
            }
          />
          <Route
            path="/kennzahlen"
            element={
              <ProtectedRoute>
                <StatisticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/auftragsvolumen"
            element={
              <ProtectedRoute>
                <OrderVolumePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dmc"
            element={
              <ProtectedRoute>
                <DmcPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/angebote"
            element={
              <ProtectedRoute>
                <OffersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/auth"
            element={
              <AuthRoute>
                <Auth />
              </AuthRoute>
            }
          />
          <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
          <Route path="/buchhaltung" element={<ProtectedRoute><BuchhaltungPage /></ProtectedRoute>} />
          <Route path="/angebote-rechnung" element={<ProtectedRoute><BelegePage mode="offer" /></ProtectedRoute>} />
          <Route path="/rechnungen" element={<ProtectedRoute><BelegePage mode="invoice" /></ProtectedRoute>} />
          <Route path="/beleg/:id" element={<ProtectedRoute><BelegSeite /></ProtectedRoute>} />
          <Route path="/kunden" element={<ProtectedRoute><KundenPage /></ProtectedRoute>} />
          <Route path="/kassabuch" element={<ProtectedRoute><KassabuchPage /></ProtectedRoute>} />
          <Route path="/liquiditaet" element={<ProtectedRoute><Suspense fallback={null}><LiquiditaetPage /></Suspense></ProtectedRoute>} />
          <Route path="/haus" element={<ProtectedRoute><Suspense fallback={null}><HausPage /></Suspense></ProtectedRoute>} />
          <Route path="/archiv" element={<ProtectedRoute><ArchivPage /></ProtectedRoute>} />
          <Route path="/export" element={<ProtectedRoute><ExportPage /></ProtectedRoute>} />
          <Route path="/firma" element={<ProtectedRoute><FirmaPage /></ProtectedRoute>} />
          <Route path="/wuensche" element={<ProtectedRoute><WuenschePage /></ProtectedRoute>} />
          <Route path="/besprechungen" element={<ProtectedRoute><BesprechungenPage /></ProtectedRoute>} />
          <Route path="/mahnwesen" element={<ProtectedRoute><MahnwesenPage /></ProtectedRoute>} />
          <Route path="/vertraege" element={<ProtectedRoute><VertraegePage /></ProtectedRoute>} />
          <Route path="/vertrag/:id" element={<ProtectedRoute><VertragEditor /></ProtectedRoute>} />
          <Route path="/wartung" element={<ProtectedRoute><WartungPage /></ProtectedRoute>} />
          <Route path="/briefe" element={<ProtectedRoute><BriefePage /></ProtectedRoute>} />
          <Route path="/werbeerfolg" element={<ProtectedRoute><WerbeerfolgPage /></ProtectedRoute>} />
          <Route path="/apps" element={<ProtectedRoute><AppsPage /></ProtectedRoute>} />
          <Route path="/apps/:key" element={<ProtectedRoute><AppSeite /></ProtectedRoute>} />
          <Route path="/apps/:key/:id" element={<ProtectedRoute><SitzungSeite /></ProtectedRoute>} />
          {/* Öffentlich: der Kunde kommt nur mit seinem Link hierher, ohne Login. */}
          <Route path="/unterschreiben/:token" element={<Unterschreiben />} />
          <Route path="*" element={<NotFound />} />

        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
