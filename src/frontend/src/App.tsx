import { Toaster } from "@/components/ui/sonner";
import { Loader2, ShieldX } from "lucide-react";
import { useState } from "react";
import { type Page, Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useIsAdmin } from "./hooks/useQueries";
import { Dashboard } from "./pages/Dashboard";
import { Devices } from "./pages/Devices";
import { Employees } from "./pages/Employees";
import { Handover } from "./pages/Handover";
import { Report } from "./pages/Report";
import { Returns } from "./pages/Returns";

const pageTitles: Record<Page, string> = {
  dashboard: "Dashboard",
  devices: "Devices",
  employees: "Employees",
  handover: "New Handover",
  returns: "Returns",
  report: "Report",
};

function AppShell() {
  const [activePage, setActivePage] = useState<Page>("dashboard");
  const [search, setSearch] = useState("");
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();

  if (adminLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div
          data-ocid="app.loading_state"
          className="flex flex-col items-center gap-3"
        >
          <Loader2
            className="w-8 h-8 animate-spin"
            style={{ color: "oklch(0.48 0.09 195)" }}
          />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div
          data-ocid="app.error_state"
          className="flex flex-col items-center gap-4 text-center p-8"
        >
          <ShieldX
            className="w-12 h-12"
            style={{ color: "oklch(0.58 0.19 26)" }}
          />
          <h2 className="text-xl font-bold text-foreground">Access Denied</h2>
          <p className="text-sm text-muted-foreground">
            This application is for administrators only.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div className="flex-1 flex flex-col" style={{ marginLeft: "240px" }}>
        <TopBar
          title={pageTitles[activePage]}
          searchValue={search}
          onSearchChange={setSearch}
        />
        <main className="flex-1 p-6 overflow-auto">
          {activePage === "dashboard" && (
            <Dashboard onNavigate={setActivePage} />
          )}
          {activePage === "devices" && <Devices searchValue={search} />}
          {activePage === "employees" && <Employees searchValue={search} />}
          {activePage === "handover" && <Handover />}
          {activePage === "returns" && <Returns />}
          {activePage === "report" && <Report />}
        </main>
        <footer className="text-center py-4 text-xs text-muted-foreground border-t border-border">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>{" "}
          · v1.0.0 ·{" "}
          <a
            href="mailto:support@example.com"
            className="underline hover:text-foreground transition-colors"
          >
            Support
          </a>
        </footer>
      </div>
    </div>
  );
}

function LoginPage() {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="bg-card shadow-card rounded-xl p-10 w-full max-w-sm text-center border border-border">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.48 0.09 195), oklch(0.41 0.08 195))",
          }}
        >
          <span
            className="text-2xl font-bold"
            style={{ color: "oklch(1 0 0)" }}
          >
            HHD
          </span>
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-1">HHD Manager</h1>
        <p className="text-sm text-muted-foreground mb-8">
          Device Handover Management System
        </p>
        <button
          type="button"
          data-ocid="login.primary_button"
          onClick={login}
          disabled={isLoggingIn || isInitializing}
          className="w-full py-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          style={{ background: "oklch(0.48 0.09 195)", color: "oklch(1 0 0)" }}
        >
          {isLoggingIn || isInitializing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : null}
          {isLoggingIn ? "Connecting..." : "Login with Internet Identity"}
        </button>
        <p className="text-xs text-muted-foreground mt-4">
          Admin access required
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2
          className="w-8 h-8 animate-spin"
          style={{ color: "oklch(0.48 0.09 195)" }}
        />
      </div>
    );
  }

  return (
    <>
      {identity ? <AppShell /> : <LoginPage />}
      <Toaster />
    </>
  );
}
