import { useState } from "react";
import { SidebarNav } from "./components/SidebarNav";
import { AboutPage } from "./pages/AboutPage";
import { AssistantPage } from "./pages/AssistantPage";
import { AwarenessPage } from "./pages/AwarenessPage";
import { HistoryPage } from "./pages/HistoryPage";
import { HomePage, type QuickScanPayload } from "./pages/HomePage";
import { ScannerPage } from "./pages/ScannerPage";
import type { NavPage } from "./types/scamguard";

export function App() {
  const [activePage, setActivePage] = useState<NavPage>("home");
  const [pendingScan, setPendingScan] = useState<QuickScanPayload | null>(null);

  const handleQuickScan = (payload: QuickScanPayload) => {
    setPendingScan(payload);
    setActivePage("scanner");
  };

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100">
      <SidebarNav activePage={activePage} onNavigate={setActivePage} />

      <main className="lg:pl-60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
          {activePage === "home" && (
            <HomePage
              onNavigate={setActivePage}
              onQuickScan={handleQuickScan}
            />
          )}
          {activePage === "scanner" && (
            <ScannerPage
              initialPayload={pendingScan}
              onConsumePayload={() => setPendingScan(null)}
            />
          )}
          {activePage === "history" && <HistoryPage />}
          {activePage === "assistant" && <AssistantPage />}
          {activePage === "awareness" && <AwarenessPage />}
          {activePage === "about" && <AboutPage />}
        </div>
      </main>
    </div>
  );
}

export default App;
