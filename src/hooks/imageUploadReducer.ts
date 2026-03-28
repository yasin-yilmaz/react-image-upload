import type { UploadItem } from "@/types/Upload.types";

type State = {
  items: UploadItem[];
  activeCount: number;
};

type Action =
  | { type: "ADD_ITEMS"; items: UploadItem[] }
  | { type: "UPDATE_ITEM"; id: string; data: Partial<UploadItem> }
  | { type: "REMOVE_ITEM"; id: string }
  | { type: "INCREMENT_ACTIVE_COUNT" }
  | { type: "DECREMENT_ACTIVE_COUNT" };

export const ImageUploadReducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "ADD_ITEMS":
      return { ...state, items: [...state.items, ...action.items] };

    case "UPDATE_ITEM":
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.id ? { ...i, ...action.data } : i,
        ),
      };

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.id),
      };

    case "INCREMENT_ACTIVE_COUNT":
      return { ...state, activeCount: state.activeCount + 1 };

    case "DECREMENT_ACTIVE_COUNT":
      return { ...state, activeCount: Math.max(0, state.activeCount - 1) };

    default:
      return state;
  }
};
