import { create } from "zustand";
type UI = { sidebarOpen: boolean; setSidebarOpen: (v: boolean) => void };
export const useUI = create<UI>((set) => ({
  sidebarOpen: false,
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
}));
