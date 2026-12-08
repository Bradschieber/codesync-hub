import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { loadSiteSettings } from "@/lib/siteSettings";

// BuilderLanding, FounderLetter and the legal pages stay indexable.
function isIndexable(pathname) {
  const path = (pathname || "").toLowerCase();
  return (
    path.startsWith("/builderlanding") ||
    path.startsWith("/founderletter") ||
    path.startsWith("/legal") ||
    path === "/terms" ||
    path.startsWith("/terms/")
  );
}

export default function NoindexMeta() {
  const [prelaunch, setPrelaunch] = useState(null);
  const location = useLocation();

  useEffect(() => {
    loadSiteSettings().then((settings) => setPrelaunch(settings.prelaunch_mode));
  }, []);

  useEffect(() => {
    if (!prelaunch || isIndexable(location.pathname)) return;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    meta.setAttribute("data-prelaunch", "true");
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [prelaunch, location.pathname]);

  return null;
}