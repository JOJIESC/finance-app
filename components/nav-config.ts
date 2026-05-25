import {
  LayoutDashboard,
  ListOrdered,
  Camera,
  Wallet,
  Tags,
  Settings,
  LogOut,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  mobile?: boolean;     // visible en bottom nav
  primary?: boolean;    // boton central destacado en bottom nav
};

export const navItems: NavItem[] = [
  { href: "/",              label: "Dashboard",     icon: LayoutDashboard, mobile: true },
  { href: "/transacciones", label: "Transacciones", icon: ListOrdered,     mobile: true },
  { href: "/escanear",      label: "Escanear",      icon: Camera,          mobile: true, primary: true },
  { href: "/cuentas",       label: "Cuentas",       icon: Wallet,          mobile: true },
  { href: "/categorias",    label: "Categorias",    icon: Tags,            mobile: true },
];

export const settingsItems: NavItem[] = [
  { href: "/configuracion", label: "Configuracion", icon: Settings },
];

export const logoutItem = { label: "Cerrar sesion", icon: LogOut };
