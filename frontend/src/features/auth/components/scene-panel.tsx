"use client";

import type { ComponentType, CSSProperties, SVGProps } from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { useSceneState } from "../scene-context";
import { DonePhoneScene } from "../scenes/done-phone-scene";
import { DoneScene } from "../scenes/done-scene";
import { LoginPhoneScene } from "../scenes/login-phone-scene";
import { LoginScene } from "../scenes/login-scene";
import { RegisterPhoneScene } from "../scenes/register-phone-scene";
import { RegisterScene } from "../scenes/register-scene";

type Scene = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * The picture for each route segment of the auth layouts. A scene with a fixed
 * `progress` shows a finished state that no form drives (the welcome screen's full sun).
 */
const scenes: Record<string, { desktop: Scene; phone: Scene; progress?: number }> = {
  login: { desktop: LoginScene, phone: LoginPhoneScene },
  register: { desktop: RegisterScene, phone: RegisterPhoneScene },
  welcome: { desktop: DoneScene, phone: DonePhoneScene, progress: 1 },
};

/** The sun rises by this many pixels at full progress; the phone picture is shorter. */
const SUN_RISE = { desktop: 190, phone: 160 } as const;
const SUN_X = 318;
const SUN_Y = 346;

function sun(progress: number, rise: number): string {
  return `translate(${SUN_X}px, ${SUN_Y - rise * progress}px)`;
}

/**
 * The valley picture beside the form: picks the scene from the route and drives
 * it through CSS variables. Desktop and phone variants switch with CSS only.
 */
export function ScenePanel() {
  const segment = useSelectedLayoutSegment();
  const scene = useSceneState();
  const { desktop: Desktop, phone: Phone, progress = scene.progress } = scenes[segment ?? ""] ?? scenes.login;
  const { runes } = scene;

  // Custom properties are the only inline style the design allows: the SVGs read them.
  const runeVars = {
    "--rune-len": Number(runes.length),
    "--rune-upper": Number(runes.upper),
    "--rune-lower": Number(runes.lower),
    "--rune-num": Number(runes.number),
    "--rune-sym": Number(runes.symbol),
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      style={runeVars}
      // The SVGs carry their own transitions as inline styles: only !important turns them off.
      className="absolute inset-0 motion-reduce:**:transition-none!"
    >
      <div
        style={{ "--sun": sun(progress, SUN_RISE.desktop) } as CSSProperties}
        className="hidden size-full desktop:block"
      >
        <Desktop />
      </div>
      <div
        style={{ "--sun": sun(progress, SUN_RISE.phone) } as CSSProperties}
        className="size-full desktop:hidden"
      >
        <Phone />
      </div>
    </div>
  );
}
