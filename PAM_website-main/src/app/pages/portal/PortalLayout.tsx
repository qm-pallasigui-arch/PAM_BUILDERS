import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router";
import {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  Flag,
  Bell,
  Users,
  LogOut,
  Globe,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { usePortalData } from "../../portal/data";
import { PortalDataBoundary } from "../../portal/ContentState";
import { useAuth } from "../../portal/auth";
import { Button } from "../../portal/Button";
import { BrandLogo } from "../../components/BrandLogo";
import { PortalNavigationEffects } from "../../components/PortalNavigationEffects";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../../components/ui/dialog";
import type { Role } from "../../portal/types";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[]; // which roles see this link
}

const NAV_ITEMS: NavItem[] = [
  { to: "/portal/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "project_manager", "site_staff"] },
  { to: "/portal/projects", label: "Projects", icon: FolderKanban, roles: ["admin", "project_manager", "site_staff"] },
  { to: "/portal/reports", label: "Progress Reports", icon: ClipboardList, roles: ["admin", "project_manager", "site_staff"] },
  { to: "/portal/milestones", label: "Milestones", icon: Flag, roles: ["admin", "project_manager"] },
  { to: "/portal/notifications", label: "Notifications", icon: Bell, roles: ["admin", "project_manager"] },
  { to: "/portal/users", label: "Users", icon: Users, roles: ["admin"] },
];

const WEBSITE_ITEMS = [
  {to:"/portal/website-projects",label:"Projects"},
  {to:"/portal/website-about",label:"About"},
  {to:"/portal/website-contact",label:"Contact"},
];

/** Wraps every /portal/* route. Redirects to /portal/login if not authenticated. */
export function PortalLayout() {
  const { user, loading, logout, hasRole } = useAuth();
  const { loading: dataLoading, hasLoaded, error: dataError, refresh } = usePortalData();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [websiteNavOpen, setWebsiteNavOpen] = useState(true);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (desktop.matches) setMobileNavOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);
  const websiteActive = WEBSITE_ITEMS.some(item=>location.pathname===item.to);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>;
  }

  if (!user) {
    return <Navigate to="/portal/login" state={{ from: location.pathname }} replace />;
  }

  const visibleItems = NAV_ITEMS.filter((item) => hasRole(...item.roles));

  const SidebarContent = () => (
    <>
      <div className="flex shrink-0 items-center px-4 h-20 border-b border-stone-300">
        <Link to="/portal/dashboard" onClick={() => setMobileNavOpen(false)} className="flex items-center gap-3" aria-label="PAM Builders Portal dashboard">
          <BrandLogo className="h-16 w-auto" />
          <span className="text-gray-950 font-semibold">Staff Portal</span>
        </Link>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {import.meta.env.MODE === 'demo' && <p className="px-3 py-2 text-xs text-amber-900">Demo mode. Changes reset on reload.</p>}
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileNavOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors focus-visible:outline-2 focus-visible:outline-orange-500 focus-visible:outline-offset-2 ${
                isActive
                  ? "bg-amber-300 text-gray-950"
                  : "text-gray-700 hover:bg-orange-50 hover:text-orange-800"
              }`
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </NavLink>
        ))}
        {hasRole("admin") && <div className="mt-4 border-t border-stone-300 pt-3">
          <button type="button" aria-expanded={websiteNavOpen} onClick={()=>setWebsiteNavOpen(open=>!open)} className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors ${websiteActive?'bg-amber-100 text-amber-900':'text-gray-700 hover:bg-orange-50 hover:text-orange-800'}`}>
            <Globe className="h-4 w-4 shrink-0"/><span className="flex-1">Website Content</span><ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${websiteNavOpen?'':'-rotate-90'}`}/>
          </button>
          {websiteNavOpen && <div className="ml-5 mt-1 space-y-1 border-l border-stone-300 pl-3">
            {WEBSITE_ITEMS.map(item=><NavLink key={item.to} to={item.to} onClick={()=>setMobileNavOpen(false)} className={({isActive})=>`block rounded-md px-3 py-2 text-sm transition-colors ${isActive?'bg-amber-300 text-gray-950':'text-gray-700 hover:bg-orange-50 hover:text-orange-800'}`}>{item.label}</NavLink>)}
          </div>}
        </div>}
      </nav>
      <div className="px-4 py-4 border-t border-stone-300">
        <Button asChild variant="outline" className="mb-4 w-full border-orange-500 bg-orange-500/10 text-amber-900 hover:bg-orange-500/20 hover:text-amber-950 focus-visible:ring-orange-400"><Link to="/" onClick={() => setMobileNavOpen(false)}>
          <Globe className="h-4 w-4" /> PAM Builders website
        </Link></Button>
        <p className="text-sm text-gray-950 truncate">{user.name}</p>
        <p className="text-xs text-gray-600 capitalize mb-3">{user.role.replace("_", " ")}</p>
        <Button
          variant="outline"
          size="default"
          className="w-full border-red-200 bg-red-100 text-red-800 hover:bg-red-200 hover:text-red-900 focus-visible:ring-red-300"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </div>
    </>
  );

  return (
    <div className="portal-shell min-h-screen flex bg-gray-50 text-sm leading-6 text-gray-900">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto bg-[#f4f4ed]">
        <SidebarContent />
      </aside>

      {/* Mobile top bar + drawer */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between h-14 px-4 bg-[#f4f4ed] border-b border-stone-300">
        <Link to="/portal/dashboard" className="flex items-center gap-3" aria-label="PAM Builders Portal dashboard">
          <BrandLogo className="h-12 w-auto" />
          <span className="text-gray-950 font-semibold text-sm">Staff Portal</span>
        </Link>
        <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <DialogTrigger asChild>
            <button type="button" className="portal-interactive rounded-md p-2 text-gray-950" aria-label="Open menu">
              <Menu className="h-6 w-6" />
            </button>
          </DialogTrigger>
          <DialogContent showCloseButton={false} className="top-0 left-0 flex h-dvh w-64 max-w-[85vw] translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto rounded-none border-0 bg-[#f4f4ed] p-0 shadow-none lg:hidden">
            <DialogTitle className="sr-only">Staff portal menu</DialogTitle>
            <DialogDescription className="sr-only">Navigate to a portal page or close this menu.</DialogDescription>
            <div className="flex items-center justify-end px-4 h-14 border-b border-stone-300">
              <DialogClose asChild>
                <button type="button" className="portal-interactive rounded-md p-2 text-gray-950" aria-label="Close menu">
                  <X className="h-6 w-6" />
                </button>
              </DialogClose>
            </div>
            <SidebarContent />
          </DialogContent>
        </Dialog>
      </div>

      <main className="flex-1 min-w-0 pt-14 lg:pt-0 lg:ml-64">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <PortalDataBoundary hasLoaded={hasLoaded} loading={dataLoading} error={dataError} refresh={refresh}><PortalNavigationEffects /><Outlet /></PortalDataBoundary>
        </div>
      </main>
    </div>
  );
}
