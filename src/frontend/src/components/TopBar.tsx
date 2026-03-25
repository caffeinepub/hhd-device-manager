import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, ChevronDown, LogOut, Search } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface TopBarProps {
  title: string;
  searchValue: string;
  onSearchChange: (v: string) => void;
}

export function TopBar({ title, searchValue, onSearchChange }: TopBarProps) {
  const { clear, identity } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString();
  const shortPrincipal = principal ? `${principal.slice(0, 8)}...` : "Admin";

  return (
    <header className="h-16 bg-card border-b border-border flex items-center px-6 gap-4 sticky top-0 z-10">
      <h1 className="text-xl font-bold text-foreground mr-4 hidden md:block">
        {title}
      </h1>
      {/* Search */}
      <div className="flex-1 max-w-md relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          data-ocid="topbar.search_input"
          type="text"
          placeholder="Search devices, employees..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-lg text-sm bg-input border-0 outline-none focus:ring-2 ring-primary/30 text-foreground placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex items-center gap-3 ml-auto">
        {/* Notifications */}
        <button
          type="button"
          data-ocid="topbar.notification.button"
          className="relative w-9 h-9 rounded-lg flex items-center justify-center bg-secondary hover:bg-accent transition-colors"
        >
          <Bell className="w-4 h-4 text-muted-foreground" />
          <span
            className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center"
            style={{ background: "oklch(0.58 0.19 26)", color: "oklch(1 0 0)" }}
          >
            3
          </span>
        </button>

        {/* User */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              data-ocid="topbar.user.button"
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary transition-colors"
            >
              <Avatar className="w-7 h-7">
                <AvatarFallback
                  className="text-xs font-semibold"
                  style={{
                    background: "oklch(0.93 0.03 200)",
                    color: "oklch(0.41 0.08 195)",
                  }}
                >
                  AD
                </AvatarFallback>
              </Avatar>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-foreground">
                  {shortPrincipal}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Administrator
                </p>
              </div>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem data-ocid="topbar.logout.button" onClick={clear}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
