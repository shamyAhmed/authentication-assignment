import type { ReactNode } from "react";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { SplitLayout } from "@/components/layout/split-layout";
import { SceneProvider } from "../scene-context";
import { ScenePanel } from "./scene-panel";

/** The frame of every auth screen: the valley scene beside the content, and the language switcher. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <SceneProvider>
      <SplitLayout scene={<ScenePanel />} header={<LanguageSwitcher />}>
        {children}
      </SplitLayout>
    </SceneProvider>
  );
}
