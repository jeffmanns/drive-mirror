import type { DriveMirrorBridge } from "../view.ts";

declare global {
  interface Window {
    /** Given by the preload script. */
    driveMirror: DriveMirrorBridge;
  }
}
