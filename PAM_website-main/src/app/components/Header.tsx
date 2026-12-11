import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { BookingButton } from "./BookingButton";
const links = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/projects", label: "Projects" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];
export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const outside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  const active = (to: string) =>
    to === "/" ? pathname === "/" : pathname.startsWith(to);
  return (
    <header className="site-header" ref={header}>
      <div className="site-container site-header-row">
        <Link to="/" className="site-brand" aria-label="PAM Builders home">
          <BrandLogo className="h-16 w-auto p-0" />
          <span className="site-brand-name hidden xl:block">
            PAM BUILDERS<small>Construction Corporation</small>
          </span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="site-nav-link"
              aria-current={active(link.to) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-4">
          <BookingButton />
          <button
            ref={toggle}
            type="button"
            className="lg:hidden flex h-11 w-11 items-center justify-center"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? (
              <X aria-hidden="true" size={22} />
            ) : (
              <Menu aria-hidden="true" size={22} />
            )}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="site-mobile-menu lg:hidden"
        >
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              aria-current={active(link.to) ? "page" : undefined}
              className="site-nav-link"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <BookingButton onClick={() => setOpen(false)} />
          <Link
            className="text-sm text-stone-600 border-t mt-3"
            to="/portal/login"
          >
            Staff portal
          </Link>
        </nav>
      )}
    </header>
  );
}
