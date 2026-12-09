import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { loadSiteSettings } from "@/lib/siteSettings";
import ComingSoon from "./ComingSoon";

// Pages that stay reachable to signed-out visitors while pre-launch mode is on.
const ALWAYS_PUBLIC = ["/builderlanding", "/founderletter", "/builderquickstartguide", "/buildergettingpaid", "/buildercustombuildguide", "/buildershippingguide", "/terms"];

function isAlwaysPublic(pathname) {
  const path = (pathname || "").toLowerCase();
  if (path.startsWith("/legal")) return true;
  return ALWAYS_PUBLIC.some((p) => path === p || path.startsWith(`${p}/`));
}

export default function PrelaunchGate({ user, userLoading, children }) {
  const [prelaunch, setPrelaunch] = useState(null);
  const location = useLocation();

  useEffect(() => {
    loadSiteSettings().then((settings) => setPrelaunch(settings.prelaunch_mode));
  }, []);

  if (prelaunch === null || userLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  // Live site, a signed-in visitor (builders, admins and buyers see the real site), or an always-public page.
  if (!prelaunch || user || isAlwaysPublic(location.pathname)) return children;

  return <ComingSoon />;
}