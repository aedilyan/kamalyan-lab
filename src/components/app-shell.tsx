"use client";

import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/app-sidebar";

const SIDEBAR_KEY = "kslab-sidebar-collapsed";

export function AppShell({
  role,
  userName,
  userEmail,
  children,
}: {
  role: string;
  userName?: string | null;
  userEmail?: string | null;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = () =>
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });

  return (
    <div className="flex min-h-screen">
      <AppSidebar
        role={role}
        userName={userName}
        userEmail={userEmail}
        collapsed={mounted && collapsed}
        onToggle={toggle}
      />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
