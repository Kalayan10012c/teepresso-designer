"use client";

import { create } from "zustand";
import { tshirtColors } from "@/data/colors";
import { defaultPricingSettings, defaultProducts } from "@/data/products";
import {
  DesignElement,
  FabricColor,
  PricingSettings,
  PrintOption,
  PrintSide,
  ProductConfig,
  ProductType,
  TShirtSize,
} from "@/types/designer";

export type ToolbarTab = "upload" | "text" | "graphics" | "options";

interface SideElements {
  front: DesignElement[];
  back: DesignElement[];
}

interface DesignerState {
  productType: ProductType;
  selectedColor: FabricColor;
  selectedSize: TShirtSize;
  activeSide: PrintSide;
  printOption: PrintOption;
  quantity: number;
  activeTab: ToolbarTab;
  selectedElementId: string | null;

  elements: SideElements;
  history: SideElements[];
  historyIndex: number;

  // Configurable catalog & pricing (updated via Admin or API)
  products: ProductConfig[];
  colors: FabricColor[];
  pricing: PricingSettings;

  // Actions
  setProductType: (type: ProductType) => void;
  setSelectedColor: (color: FabricColor) => void;
  setSelectedSize: (size: TShirtSize) => void;
  setActiveSide: (side: PrintSide) => void;
  setPrintOption: (option: PrintOption) => void;
  setQuantity: (qty: number) => void;
  setActiveTab: (tab: ToolbarTab) => void;
  setSelectedElementId: (id: string | null) => void;

  addElement: (element: DesignElement) => void;
  updateElement: (id: string, patch: Partial<DesignElement>, recordHistory?: boolean) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  clearSide: (side: PrintSide) => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Catalog/Admin actions
  setProducts: (products: ProductConfig[]) => void;
  updateProductConfig: (type: ProductType, patch: Partial<ProductConfig>) => void;
  toggleColorEnabled: (colorId: number) => void;
  setPricing: (patch: Partial<PricingSettings>) => void;
}

const initialWhite =
  tshirtColors.find((c) => c.name === "White") ?? tshirtColors[0];

const emptyElements: SideElements = { front: [], back: [] };

function cloneSideElements(el: SideElements): SideElements {
  return {
    front: el.front.map((item) => ({ ...item })),
    back: el.back.map((item) => ({ ...item })),
  };
}

export const useDesignerStore = create<DesignerState>((set, get) => ({
  productType: "round-neck",
  selectedColor: initialWhite,
  selectedSize: "M",
  activeSide: "front",
  printOption: "front",
  quantity: 1,
  activeTab: "upload",
  selectedElementId: null,

  elements: emptyElements,
  history: [emptyElements],
  historyIndex: 0,

  products: defaultProducts,
  colors: tshirtColors,
  pricing: defaultPricingSettings,

  setProductType: (productType) =>
    set({ productType, selectedElementId: null }),

  setSelectedColor: (selectedColor) => set({ selectedColor }),

  setSelectedSize: (selectedSize) => set({ selectedSize }),

  setActiveSide: (activeSide) =>
    set({ activeSide, selectedElementId: null }),

  setPrintOption: (printOption) => set({ printOption }),

  setQuantity: (qty) => set({ quantity: Math.max(1, Math.floor(qty || 1)) }),

  setActiveTab: (activeTab) => set({ activeTab }),

  setSelectedElementId: (selectedElementId) => set({ selectedElementId }),

  addElement: (element) =>
    set((state) => {
      const side = element.side;
      const nextElements: SideElements = {
        ...state.elements,
        [side]: [...state.elements[side], element],
      };
      const nextHistory = state.history.slice(0, state.historyIndex + 1);
      nextHistory.push(cloneSideElements(nextElements));

      // Auto-upgrade printOption if user designs on both sides
      let nextPrintOption = state.printOption;
      if (side === "back" && state.elements.front.length > 0) {
        nextPrintOption = "both";
      } else if (side === "front" && state.elements.back.length > 0) {
        nextPrintOption = "both";
      } else if (side === "back" && state.elements.front.length === 0) {
        nextPrintOption = "back";
      }

      return {
        elements: nextElements,
        history: nextHistory,
        historyIndex: nextHistory.length - 1,
        selectedElementId: element.id,
        printOption: nextPrintOption,
      };
    }),

  updateElement: (id, patch, recordHistory = true) =>
    set((state) => {
      const side = state.activeSide;
      const updatedSide = state.elements[side].map((el) =>
        el.id === id ? ({ ...el, ...patch } as DesignElement) : el
      );
      const nextElements: SideElements = {
        ...state.elements,
        [side]: updatedSide,
      };

      if (!recordHistory) {
        return { elements: nextElements };
      }

      const nextHistory = state.history.slice(0, state.historyIndex + 1);
      nextHistory.push(cloneSideElements(nextElements));
      return {
        elements: nextElements,
        history: nextHistory,
        historyIndex: nextHistory.length - 1,
      };
    }),

  deleteElement: (id) =>
    set((state) => {
      const side = state.activeSide;
      const nextElements: SideElements = {
        ...state.elements,
        [side]: state.elements[side].filter((el) => el.id !== id),
      };
      const nextHistory = state.history.slice(0, state.historyIndex + 1);
      nextHistory.push(cloneSideElements(nextElements));
      return {
        elements: nextElements,
        history: nextHistory,
        historyIndex: nextHistory.length - 1,
        selectedElementId:
          state.selectedElementId === id ? null : state.selectedElementId,
      };
    }),

  duplicateElement: (id) =>
    set((state) => {
      const side = state.activeSide;
      const target = state.elements[side].find((el) => el.id === id);
      if (!target) return state;

      const copy: DesignElement = {
        ...target,
        id: `${target.type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        x: target.x + 18,
        y: target.y + 18,
        name: `${target.name} (Copy)`,
      };
      const nextElements: SideElements = {
        ...state.elements,
        [side]: [...state.elements[side], copy],
      };
      const nextHistory = state.history.slice(0, state.historyIndex + 1);
      nextHistory.push(cloneSideElements(nextElements));
      return {
        elements: nextElements,
        history: nextHistory,
        historyIndex: nextHistory.length - 1,
        selectedElementId: copy.id,
      };
    }),

  bringForward: (id) =>
    set((state) => {
      const side = state.activeSide;
      const list = [...state.elements[side]];
      const idx = list.findIndex((el) => el.id === id);
      if (idx === -1 || idx === list.length - 1) return state;
      [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
      const nextElements = { ...state.elements, [side]: list };
      const nextHistory = state.history.slice(0, state.historyIndex + 1);
      nextHistory.push(cloneSideElements(nextElements));
      return {
        elements: nextElements,
        history: nextHistory,
        historyIndex: nextHistory.length - 1,
      };
    }),

  sendBackward: (id) =>
    set((state) => {
      const side = state.activeSide;
      const list = [...state.elements[side]];
      const idx = list.findIndex((el) => el.id === id);
      if (idx <= 0) return state;
      [list[idx], list[idx - 1]] = [list[idx - 1], list[idx]];
      const nextElements = { ...state.elements, [side]: list };
      const nextHistory = state.history.slice(0, state.historyIndex + 1);
      nextHistory.push(cloneSideElements(nextElements));
      return {
        elements: nextElements,
        history: nextHistory,
        historyIndex: nextHistory.length - 1,
      };
    }),

  clearSide: (side) =>
    set((state) => {
      const nextElements = { ...state.elements, [side]: [] };
      const nextHistory = state.history.slice(0, state.historyIndex + 1);
      nextHistory.push(cloneSideElements(nextElements));
      return {
        elements: nextElements,
        history: nextHistory,
        historyIndex: nextHistory.length - 1,
        selectedElementId: null,
      };
    }),

  undo: () =>
    set((state) => {
      if (state.historyIndex <= 0) return state;
      const nextIndex = state.historyIndex - 1;
      return {
        elements: cloneSideElements(state.history[nextIndex]),
        historyIndex: nextIndex,
        selectedElementId: null,
      };
    }),

  redo: () =>
    set((state) => {
      if (state.historyIndex >= state.history.length - 1) return state;
      const nextIndex = state.historyIndex + 1;
      return {
        elements: cloneSideElements(state.history[nextIndex]),
        historyIndex: nextIndex,
        selectedElementId: null,
      };
    }),

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  setProducts: (products) => set({ products }),

  updateProductConfig: (type, patch) =>
    set((state) => ({
      products: state.products.map((p) =>
        p.type === type ? { ...p, ...patch } : p
      ),
    })),

  toggleColorEnabled: (colorId) =>
    set((state) => ({
      colors: state.colors.map((c) =>
        c.id === colorId ? { ...c, enabled: !(c.enabled ?? true) } : c
      ),
    })),

  setPricing: (patch) =>
    set((state) => ({
      pricing: { ...state.pricing, ...patch },
    })),
}));
