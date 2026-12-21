import type { Placement, Rect, WindowEntry } from "./WindowFrame";

type DesktopState = { windows: WindowEntry[]; closed: Partial<Record<string, WindowEntry>> };
type Action =
  | { type: "open" | "focus" | "close" | "minimize"; id: string }
  | { type: "layout"; id: string; rect?: Rect; placement?: Placement }
  | { type: "desktop" };

export const initialDesktop: DesktopState = { windows: [{ id: "welcome", minimized: false, offset: 0 }], closed: {} };

export function desktopReducer(state: DesktopState, action: Action): DesktopState {
  if (action.type === "desktop") {
    return { ...state, windows: state.windows.map((entry) => ({ ...entry, minimized: true })) };
  }
  const index = state.windows.findIndex((entry) => entry.id === action.id);
  const current = state.windows[index];

  switch (action.type) {
    case "open":
    case "focus": {
      if (action.type === "focus" && (!current || current.minimized)) return state;
      if (current && !current.minimized && state.windows.at(-1) === current) return state;
      const restored = current ?? state.closed[action.id] ?? { id: action.id, offset: (state.windows.length % 4) * 24 };
      return { ...state, windows: [...state.windows.filter((entry) => entry.id !== action.id), { ...restored, minimized: false }] };
    }
    case "minimize":
      return { ...state, windows: state.windows.map((entry) => entry === current ? { ...entry, minimized: true } : entry) };
    case "close":
      if (!current) return state;
      return { windows: state.windows.filter((entry) => entry !== current), closed: { ...state.closed, [action.id]: current } };
    case "layout":
      return { ...state, windows: state.windows.map((entry) => entry === current ? { ...entry, rect: action.rect, placement: action.placement } : entry) };
  }
}

