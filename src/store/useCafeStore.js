import { create } from 'zustand';

export const useCafeStore = create((set) => ({
  nightMode: false,
  toggleNightMode: () =>
    set((state) => {
      const next = !state.nightMode;
      document.documentElement.setAttribute('data-theme', next ? 'night' : 'day');
      return { nightMode: next };
    }),
  setNightMode: (val) =>
    set(() => {
      document.documentElement.setAttribute('data-theme', val ? 'night' : 'day');
      return { nightMode: val };
    }),
  activeVinylId: 'tile-2',
  setActiveVinylId: (id) => set({ activeVinylId: id }),
  activeCategory: 'ALL',
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  inquiryItems: [],
  toggleInquiryItem: (itemId) =>
    set((state) => ({
      inquiryItems: state.inquiryItems.includes(itemId)
        ? state.inquiryItems.filter((id) => id !== itemId)
        : [...state.inquiryItems, itemId],
    })),
  clearInquiry: () => set({ inquiryItems: [] }),
  audioEnabled: false,
  toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),
}));
