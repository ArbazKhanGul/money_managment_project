import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandMMKVStorage } from '@utils/storage';
import type {
  ColorScheme,
  ToastMessage,
  ModalState,
} from '@app-types/common.types';

interface UIState {
  // Theme
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;

  // Loading
  globalLoading: boolean;
  loadingMessage: string | null;
  setGlobalLoading: (loading: boolean, message?: string) => void;

  // Toast
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  hideToast: (id: string) => void;
  clearToasts: () => void;

  // Modal
  modal: ModalState;
  openModal: (type: string, data?: unknown) => void;
  closeModal: () => void;

  // Bottom Sheet
  bottomSheet: ModalState;
  openBottomSheet: (type: string, data?: unknown) => void;
  closeBottomSheet: () => void;

  // Keyboard
  isKeyboardVisible: boolean;
  keyboardHeight: number;
  setKeyboardState: (visible: boolean, height: number) => void;

  // Network
  isOnline: boolean;
  setOnlineStatus: (online: boolean) => void;

  // App State
  isAppActive: boolean;
  setAppActive: (active: boolean) => void;

  // Drawer
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;

  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Selected items (for multi-select operations)
  selectedItems: string[];
  toggleSelectedItem: (id: string) => void;
  clearSelectedItems: () => void;
  setSelectedItems: (items: string[]) => void;

  // Reset
  reset: () => void;
}

const initialState = {
  colorScheme: 'system' as ColorScheme,
  globalLoading: false,
  loadingMessage: null,
  toasts: [],
  modal: { isOpen: false },
  bottomSheet: { isOpen: false },
  isKeyboardVisible: false,
  keyboardHeight: 0,
  isOnline: true,
  isAppActive: true,
  isDrawerOpen: false,
  searchQuery: '',
  selectedItems: [],
};

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setColorScheme: scheme => {
        set({ colorScheme: scheme });
      },

      setGlobalLoading: (loading, message) => {
        set({ globalLoading: loading, loadingMessage: message || null });
      },

      showToast: toast => {
        const id = Date.now().toString();
        const newToast = { ...toast, id };
        set(state => ({
          toasts: [...state.toasts, newToast],
        }));

        // Auto-hide toast after duration
        const duration = toast.duration || 3000;
        setTimeout(() => {
          get().hideToast(id);
        }, duration);
      },

      hideToast: id => {
        set(state => ({
          toasts: state.toasts.filter(t => t.id !== id),
        }));
      },

      clearToasts: () => {
        set({ toasts: [] });
      },

      openModal: (type, data) => {
        set({ modal: { isOpen: true, type, data } });
      },

      closeModal: () => {
        set({ modal: { isOpen: false } });
      },

      openBottomSheet: (type, data) => {
        set({ bottomSheet: { isOpen: true, type, data } });
      },

      closeBottomSheet: () => {
        set({ bottomSheet: { isOpen: false } });
      },

      setKeyboardState: (visible, height) => {
        set({ isKeyboardVisible: visible, keyboardHeight: height });
      },

      setOnlineStatus: online => {
        set({ isOnline: online });
      },

      setAppActive: active => {
        set({ isAppActive: active });
      },

      setDrawerOpen: open => {
        set({ isDrawerOpen: open });
      },

      setSearchQuery: query => {
        set({ searchQuery: query });
      },

      toggleSelectedItem: id => {
        set(state => {
          const isSelected = state.selectedItems.includes(id);
          return {
            selectedItems: isSelected
              ? state.selectedItems.filter(i => i !== id)
              : [...state.selectedItems, id],
          };
        });
      },

      clearSelectedItems: () => {
        set({ selectedItems: [] });
      },

      setSelectedItems: items => {
        set({ selectedItems: items });
      },

      reset: () => {
        set({
          ...initialState,
          colorScheme: get().colorScheme, // Keep theme preference
        });
      },
    }),
    {
      name: 'ui-storage',
      storage: createJSONStorage(() => zustandMMKVStorage),
      partialize: state => ({
        colorScheme: state.colorScheme,
      }),
    },
  ),
);

// Selectors
export const selectColorScheme = (state: UIState) => state.colorScheme;
export const selectIsOnline = (state: UIState) => state.isOnline;
export const selectGlobalLoading = (state: UIState) => state.globalLoading;
export const selectToasts = (state: UIState) => state.toasts;
