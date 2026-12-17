"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { PasswordRuleId } from "./schemas";

export type SceneState = {
  /** Correct parts / total parts of the current form, 0 to 1: raises the sun. */
  progress: number;
  /** One standing stone per password rule, lit when the rule is met. */
  runes: Record<PasswordRuleId, boolean>;
};

const initialScene: SceneState = {
  progress: 0,
  runes: { length: false, upper: false, lower: false, number: false, symbol: false },
};

type SetScene = (next: Partial<SceneState>) => void;

// Two contexts: forms only write, so they don't re-render when the scene changes.
const SceneStateContext = createContext<SceneState | null>(null);
const SetSceneContext = createContext<SetScene | null>(null);

/** Shared by the auth layout's scene panel (reads) and the current page's form (writes). */
export function SceneProvider({ children }: { children: ReactNode }) {
  const [scene, setSceneState] = useState(initialScene);
  const setScene = useCallback<SetScene>(
    (next) => setSceneState((current) => ({ ...current, ...next })),
    [],
  );

  return (
    <SetSceneContext value={setScene}>
      <SceneStateContext value={scene}>{children}</SceneStateContext>
    </SetSceneContext>
  );
}

export function useSceneState(): SceneState {
  const scene = useContext(SceneStateContext);
  if (!scene) throw new Error("useSceneState must be used inside <SceneProvider>");
  return scene;
}

/** Each screen sets every value its scene uses when it becomes visible, so no state leaks between screens. */
export function useSetScene(): SetScene {
  const setScene = useContext(SetSceneContext);
  if (!setScene) throw new Error("useSetScene must be used inside <SceneProvider>");
  return setScene;
}
