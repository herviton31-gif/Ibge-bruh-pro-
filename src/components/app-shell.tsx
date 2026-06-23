import { Link, useRouterState } from "@tanstack/react-router";
import { Home, BookOpen, Trophy, BarChart3, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type NavItem = {
  to: string;
  label: string;
  icon: typeof Home;
  center?: boolean;
};

const navItems: NavItem[] = [
  { to: "/", label: "Início", icon: Home },
  { to: "/questoes", label: "Questões", icon: BookOpen },
  { to: "/simulados", label: "Simulados", icon: Trophy, center: true },
  { to: "/estatisticas", label: "Stats", icon: BarChart3 },
  { to: "/professor", label: "IA", icon: GraduationCap },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen pb-24">
      {children}
      <nav className="fixed bottom-0 inset-x-0 z-50 bg-surface/95 backdrop-blur-xl border-t border-border px-2 py-2 flex items-end justify-between max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          if (item.center) {
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex flex-col items-center gap-1 -mt-6"
              >
                <div
                  className={cn(
                    "size-14 rounded-full grid place-items-center border-4 border-background",
                    active
                      ? "bg-neon text-background glow-neon"
                      : "bg-surface-2 text-cyber border-border",
                  )}
                >
                  <Icon className="size-6" />
                </div>
                <span
                  className={cn(
                    "text-[9px] font-bold uppercase tracking-widest",
                    active ? "text-neon" : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          }
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex-1 flex flex-col items-center gap-1 py-2 transition-colors",
                active ? "text-neon" : "text-muted-foreground",
              )}
            >
              <Icon className="size-5" />
              <span className="text-[9px] font-bold uppercase tracking-widest">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
