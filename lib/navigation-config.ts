import {
  Home,
  Users,
  Calendar,
  FileText,
  BarChart,
  Settings,
  MessageSquare,
  Upload,
} from "lucide-react";
import { LucideIcon } from "lucide-react";

export interface NavigationItem {
  title: string;
  href: string;
  icon: LucideIcon;
  permission?: string | string[]; // Permission(s) required to view this item
}

// Sidebar Navigation Items (Desktop)
// These permissions match the actual backend response
export const sidebarNavigationItems: NavigationItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: Home,
    // No permission required - available to all authenticated users
  },
  {
    title: "Patients",
    href: "/dashboard/patients",
    icon: Users,
    permission: "patients_view", // ✓ Matches backend
  },
  {
    title: "Tasks",
    href: "/task-management",
    icon: FileText,
    permission: "tasks_view", // ✓ Matches backend
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart,
    permission: "analytics_view", // ✓ Matches backend
  },
  {
    title: "Upload Prescription",
    href: "/upload-prescription",
    icon: Upload,
    permission: "upload_page", // ✓ Matches backend
  },
  {
    title: "Users",
    href: "/dashboard/users",
    icon: Users,
    permission: "users_view", // ✓ Matches backend
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    permission: "settings_view", // ✓ Matches backend
  },
];

// Mobile Bottom Bar Navigation Items (4-5 items recommended)
export const mobileBottomNavigationItems: NavigationItem[] = [
  {
    title: "Home",
    href: "/dashboard",
    icon: Home,
    // No permission required
  },
  {
    title: "Upload",
    href: "/upload-prescription",
    icon: Upload,
    permission: "upload_page", // ✓ Matches backend
  },
  {
    title: "Tasks",
    href: "/task-management",
    icon: FileText,
    permission: "tasks_view", // ✓ Matches backend
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    permission: "settings_view", // ✓ Matches backend
  },
];
