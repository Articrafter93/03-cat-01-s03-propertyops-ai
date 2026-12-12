"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SidebarContent } from "@/components/layout/Sidebar";
import type { UserRole } from "@/lib/roles";
import { useDict } from "@/lib/i18n/client";

// Below md the fixed sidebar is hidden; this button opens the same SidebarContent in a sheet.
// The sheet is a Base UI dialog: it traps focus while open, closes on Esc or on the backdrop,
// returns focus to the button and sets aria-expanded / aria-controls on it. Following a link
// closes it too, through onNavigate.
export function MobileNav({ userEmail, role, incidentBadge }: { userEmail?: string; role?: UserRole; incidentBadge?: number }) {
  const [open, setOpen] = useState(false);
  const dict = useDict();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={dict.nav.openMenu}
        className="md:hidden -ml-1.5 mr-2 p-1.5 rounded-md hover:bg-muted transition-colors"
      >
        <Menu className="w-5 h-5 text-foreground" />
      </SheetTrigger>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="p-0 gap-0 data-[side=left]:w-64 data-[side=left]:max-w-[85vw] data-[side=left]:border-r-0"
        style={{ background: "var(--sidebar)" }}
      >
        <SheetTitle className="sr-only">{dict.nav.menuTitle}</SheetTitle>
        <SidebarContent userEmail={userEmail} role={role} incidentBadge={incidentBadge} onNavigate={() => setOpen(false)} />
        <SheetClose
          aria-label={dict.nav.closeMenu}
          className="absolute top-4 right-3 p-1.5 rounded-md transition-colors hover:bg-white/10"
          style={{ color: "var(--sidebar-foreground)" }}
        >
          <X className="w-4 h-4" />
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}
