import type { Detail } from "@/lib/groups";

/** What the tabs of the class page get from the page. */
export type TabProps = {
  d: Detail;
  base: string; // "/classes/:id"
  locked: boolean; // the plan ended: everything stays visible, nothing can be changed
  busy: boolean;
  run: (fn: () => Promise<unknown>) => Promise<void>;
  /** copies the text and shows it in a banner */
  share: (text: string, note?: string) => Promise<void>;
  publicLink: () => string;
};
