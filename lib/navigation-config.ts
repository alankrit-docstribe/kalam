import {
  Home,
  Users,
  Calendar,
  FileText,
  BarChart,
  Settings,
  MessageSquare,
  Upload,
  MoreHorizontal,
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
    title: "Upload Prescription",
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
    title: "Analytics",
    href: "/analytics",
    icon: BarChart,
    permission: "analytics_view", // ✓ Matches backend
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
    title: "Tasks",
    href: "/task-management",
    icon: FileText,
    permission: "tasks_view", // ✓ Matches backend
  },
  {
    title: "Upload",
    href: "/upload-prescription",
    icon: Upload,
    permission: "upload_page", // ✓ Matches backend
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: BarChart,
    permission: "analytics_view", // ✓ Matches backend
  },
  {
    title: "More",
    href: "#", // This will trigger a modal/sheet instead of navigation
    icon: MoreHorizontal,
    // No permission required - everyone can access the More menu
  },
];
