import { useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { services } from "../website/services";
export function Layout() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const first = useRef(true);
  useEffect(() => {
    const initial = first.current;
    first.current = false;
    if (location.hash)
      requestAnimationFrame(() =>
        document
          .getElementById(decodeURIComponent(location.hash.slice(1)))
          ?.scrollIntoView({ behavior: "instant" }),
      );
    else if (!initial && navigationType !== "POP") {
      window.scrollTo({ top: 0, behavior: "instant" });
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }
    const service = services.find(
      (item) => location.pathname === `/services/${item.id}`,
    );
    const title =
      service?.title ??
      (location.pathname === "/"
        ? "Design & Construction"
        : location.pathname.split("/")[1]);
    document.title = `${title.charAt(0).toUpperCase() + title.slice(1)} | PAM Builders`;
  }, [location.pathname, location.hash, navigationType]);
  return (
    <div className="website-shell flex flex-col min-h-screen">
      <a href="#main-content" className="site-skip">
        Skip to content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
