import { Outlet } from "react-router";
import { AuthProvider } from "./auth";
import { DataProvider } from "./data";

export function PortalProviders() {
  return (
    <AuthProvider>
      <DataProvider>
        <Outlet />
      </DataProvider>
    </AuthProvider>
  );
}
