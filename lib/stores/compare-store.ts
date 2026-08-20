import { create } from "zustand";

export interface CompareCollege {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  city: string;
  state: string;
}

interface CompareStore {
  selectedColleges: CompareCollege[];
  addCollege: (college: CompareCollege) => void;
  removeCollege: (id: string) => void;
  clearAll: () => void;
  isSelected: (id: string) => boolean;
  isFull: () => boolean;
}

export const useCompareStore = create<CompareStore>((set, get) => ({
  selectedColleges: [],

  addCollege: (college) => {
    const { selectedColleges } = get();
    if (selectedColleges.length >= 3) return;
    if (selectedColleges.some((c) => c.id === college.id)) return;
    set({ selectedColleges: [...selectedColleges, college] });
  },

  removeCollege: (id) => {
    set((state) => ({
      selectedColleges: state.selectedColleges.filter((c) => c.id !== id),
    }));
  },

  clearAll: () => set({ selectedColleges: [] }),

  isSelected: (id) => get().selectedColleges.some((c) => c.id === id),

  isFull: () => get().selectedColleges.length >= 3,
}));
