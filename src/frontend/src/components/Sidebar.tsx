import {
  ArrowRightLeft,
  Cpu,
  FileBarChart,
  HelpCircle,
  LayoutDashboard,
  RotateCcw,
  Settings,
  Smartphone,
  Users,
} from "lucide-react";

export type Page =
  | "dashboard"
  | "devices"
  | "employees"
  | "handover"
  | "returns"
  | "report";

const navItems: { id: Page; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "devices", label: "Devices", icon: Smartphone },
  { id: "employees", label: "Employees", icon: Users },
  { id: "handover", label: "Handover", icon: ArrowRightLeft },
  { id: "returns", label: "Returns", icon: RotateCcw },
  { id: "report", label: "Report", icon: FileBarChart },
];

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

export function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside
      className="fixed left-0 top-0 h-full w-[240px] flex flex-col"
      style={{
        background:
          "linear-gradient(180deg, oklch(0.48 0.09 195) 0%, oklch(0.41 0.08 195) 100%)",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-5 py-6 border-b"
        style={{ borderColor: "oklch(0.43 0.07 195)" }}
      >
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: "oklch(0.34 0.07 200)" }}
        >
          <Cpu className="w-5 h-5" style={{ color: "oklch(0.93 0.03 200)" }} />
        </div>
        <div>
          <p
            className="text-sm font-bold leading-tight"
            style={{ color: "oklch(1 0 0)" }}
          >
            HHD Manager
          </p>
          <p
            className="text-xs leading-tight"
            style={{ color: "oklch(0.82 0.04 200)" }}
          >
            Device Tracking
          </p>
        </div>
      </div>

      {/* Main nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              onClick={() => onNavigate(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
              style={{
                background: isActive ? "oklch(0.34 0.07 200)" : "transparent",
                color: isActive ? "oklch(1 0 0)" : "oklch(0.85 0.04 200)",
              }}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Bottom items */}
      <div
        className="px-3 py-4 border-t space-y-1"
        style={{ borderColor: "oklch(0.43 0.07 195)" }}
      >
        <button
          type="button"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
          style={{ color: "oklch(0.75 0.04 200)" }}
        >
          <Settings className="w-4 h-4" />
          Settings
        </button>
        <button
          type="button"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
          style={{ color: "oklch(0.75 0.04 200)" }}
        >
          <HelpCircle className="w-4 h-4" />
          Help
        </button>
      </div>
    </aside>
  );
}
