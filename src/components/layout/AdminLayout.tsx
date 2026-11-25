import React, { useState } from "react";
import { PortalBackdrop } from "./PortalBackdrop";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { MobileNav } from "./MobileNav";
import { TelegramFab } from "@/components/support/TelegramLink";
import { LivePublicChat } from "@/components/publicChat/LivePublicChat";
import { useLanguage } from "@/context/LanguageContext";

export const AdminLayout: React.FC = () => {
  const { t } = useLanguage();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen relative isolate bg-background text-foreground flex flex-col">
      <PortalBackdrop />
      {/* Desktop Sidebar */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Topbar */}
      <Topbar
        onOpenMobileNav={() => {}}
        isSidebarCollapsed={isSidebarCollapsed}
      />

      {/* Main Content Area */}
      <main
        className={`flex-1 pt-16 pb-20 md:pb-8 transition-all duration-300 ${
          isSidebarCollapsed ? "lg:pl-20" : "lg:pl-64"
        }`}
      >
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileNav />

      {/* Chat on Telegram, on every page */}
      <TelegramFab label={t.support.telegramButton} />

      {/* Public live chat (above the Telegram button) */}
      <LivePublicChat />
    </div>
  );
};
