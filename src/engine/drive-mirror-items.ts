import { HOLDING_AREA } from "./holding-area.ts";
import { INCOMING_FOLDER } from "./incoming.ts";
import { LAST_UPDATED_MARKER } from "./last-updated.ts";

const DRIVE_MIRROR_ITEMS = new Set([INCOMING_FOLDER, HOLDING_AREA, LAST_UPDATED_MARKER].map((name) => name.toLowerCase()));

/**
 * Whether `path` (relative to the drive root, using `/`) is one of the items Drive Mirror keeps at the
 * top level of the Replica: the Incoming folder, the Holding area or the last-updated marker. Letter
 * case is ignored, as the drives ignore it (ADR 0002).
 */
export function isDriveMirrorItem(path: string): boolean {
  return DRIVE_MIRROR_ITEMS.has(path.toLowerCase());
}
