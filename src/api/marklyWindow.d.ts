import type { MarklyBridge } from "../bookmarks/types.js";

declare global {
  interface Window {
    markly?: MarklyBridge;
  }
}

export {};
