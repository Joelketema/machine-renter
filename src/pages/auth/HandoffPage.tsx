import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

/**
 * Receives a session handed over by another Fetann portal or the Telegram bot.
 *   #token=…&username=…  sign in with that token
 *   #logout=1            sign out (the bot sends this after the user signs out there,
 *                        so the site inside Telegram doesn't keep the old token)
 */
export const HandoffPage: React.FC = () => {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const token = params.get("token") || "";
    const username = params.get("username") || "";
    // Remove the token from the address bar and history right away.
    window.history.replaceState(null, "", window.location.pathname);

    if (params.get("logout") === "1") {
      logout();
      navigate("/login", { replace: true });
      return;
    }
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }
    login(token, {
      name: username || "Fetann Machine",
      email: username,
      role: "admin",
      avatar: "/logo_mac.png",
    });
    navigate("/", { replace: true });
  }, [login, logout, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );
};
