import type { ReactNode } from "react";

type SplitLayoutProps = {
  /** The picture: beside the form from the desktop breakpoint, above it below. */
  scene: ReactNode;
  /** Above the form content, aligned to the end (e.g. the language switcher). */
  header?: ReactNode;
  children: ReactNode;
};

/**
 * Two columns from the desktop breakpoint (picture 440, form 480, both flexible),
 * one column below with the picture on top. Knows nothing about what it holds.
 */
export function SplitLayout({ scene, header, children }: SplitLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper desktop:flex-row">
      <div className="relative min-h-60 overflow-hidden bg-mist desktop:shrink desktop:grow desktop:basis-110">
        {scene}
      </div>
      <div className="flex grow flex-col gap-4 px-6 py-8 desktop:shrink desktop:basis-120">
        {header && <div className="flex justify-end">{header}</div>}
        <main className="mx-auto flex w-full max-w-form grow flex-col justify-center gap-7">
          {children}
        </main>
      </div>
    </div>
  );
}
