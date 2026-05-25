import {
  ShoppingCart, ShoppingBag, Store, UtensilsCrossed, Coffee, Pizza, Beer, IceCream,
  Car, Bus, Plane, Train, Fuel, Bike,
  Home, Lightbulb, Wifi, Tv, Wrench, Zap,
  HeartPulse, Pill, Stethoscope, Dumbbell,
  GraduationCap, Book, BookOpen,
  Film, Music, Gamepad2, Ticket, PartyPopper,
  Shirt, Scissors, Sparkles,
  Briefcase, Building2, Laptop, Store as StoreIcon,
  Wallet, CreditCard, PiggyBank, Coins, Banknote, TrendingUp, TrendingDown,
  Gift, Heart, Star, AlertCircle, Tag, Tags, MoreHorizontal,
  Baby, Dog, Cat, Camera, Phone, Mail,
  type LucideIcon,
} from "lucide-react";

export const CATEGORIA_ICONOS: Record<string, LucideIcon> = {
  ShoppingCart, ShoppingBag, Store,
  UtensilsCrossed, Coffee, Pizza, Beer, IceCream,
  Car, Bus, Plane, Train, Fuel, Bike,
  Home, Lightbulb, Wifi, Tv, Wrench, Zap,
  HeartPulse, Pill, Stethoscope, Dumbbell,
  GraduationCap, Book, BookOpen,
  Film, Music, Gamepad2, Ticket, PartyPopper,
  Shirt, Scissors, Sparkles,
  Briefcase, Building2, Laptop,
  Wallet, CreditCard, PiggyBank, Coins, Banknote, TrendingUp, TrendingDown,
  Gift, Heart, Star, AlertCircle, Tag, Tags, MoreHorizontal,
  Baby, Dog, Cat, Camera, Phone, Mail,
};

export const NOMBRES_ICONOS = Object.keys(CATEGORIA_ICONOS);

export function getIcono(nombre: string | null | undefined): LucideIcon {
  if (!nombre) return MoreHorizontal;
  return CATEGORIA_ICONOS[nombre] ?? MoreHorizontal;
}

export const COLORES_CATEGORIA = [
  "#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#a855f7", "#f97316", "#14b8a6",
  "#eab308", "#71717a",
];
