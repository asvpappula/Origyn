"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { driver, type DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTourStore } from "@/lib/store/tour-store";
import { useHydrated } from "@/lib/store/use-hydrated";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Self-activating product tour. It renders nothing — it only drives driver.js.
 *
 * Mount it once inside the authenticated shell. It starts the guided tour the
 * first time a signed-in user lands on /dashboard and has not completed it yet.
 * Completion persists locally (tour-store → localStorage) so it never re-runs on
 * refresh, and is mirrored into Supabase user metadata (best-effort) so it
 * follows the account across devices. Settings/Help can flip it back via
 * `restartTour()` and the tour runs again on the next /dashboard visit.
 */

type TourStep = { selector: string; title: string; description: string };

/** Ordered tour stops. Each highlights a stable [data-tour="…"] target. */
const TOUR_STEPS: TourStep[] = [
  {
    selector: '[data-tour="nav-projects"]',
    title: "Your projects",
    description: "This is where all your apps live. Jump back into any of them from here.",
  },
  {
    selector: '[data-tour="new-project"]',
    title: "Start something new",
    description:
      "Describe an idea in a sentence and Origyn drafts a plan, then scaffolds a starter for you.",
  },
  {
    selector: '[data-tour="nav-builder"]',
    title: "Builder",
    description: "Edit your pages, components, and config — with AI right alongside you.",
  },
  {
    selector: '[data-tour="nav-connectors"]',
    title: "Connectors",
    description:
      "Connect Supabase, GitHub, Stripe, and AI providers — securely, for real, no fake connections.",
  },
  {
    selector: '[data-tour="nav-passport"]',
    title: "Launch Passport",
    description: "Prove your app is production-ready before you ship it to the world.",
  },
  {
    selector: '[data-tour="nav-settings"]',
    title: "Settings",
    description: "Your profile, AI keys, billing, and everything else — all in one place.",
  },
];

/** Best-effort cross-device mirror of completion into Supabase user metadata. */
async function persistTourCompletion(): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { createClient } = await import("@/lib/supabase/client");
    await createClient().auth.updateUser({ data: { tour_completed: true } });
  } catch {
    // non-fatal — local persistence already records completion; never throw.
  }
}

export function ProductTour() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const tourCompleted = useTourStore((s) => s.tourCompleted);
  const completeTour = useTourStore((s) => s.completeTour);
  const pathname = usePathname();

  // One-shot guard so the tour can never double-start within a mount, even if
  // dependencies change mid-flight (e.g. a re-render while it is running).
  const startedRef = React.useRef(false);

  const onDashboard = pathname?.startsWith("/dashboard") ?? false;
  const shouldRun = hydrated && !!user && !tourCompleted && onDashboard;

  React.useEffect(() => {
    if (!shouldRun || startedRef.current) return;

    // Only include steps whose target is actually in the DOM, so a nav item
    // that hasn't rendered (or doesn't exist on this view) never breaks the
    // tour or leaves an empty highlight.
    const steps: DriveStep[] = TOUR_STEPS.filter((s) =>
      document.querySelector(s.selector)
    ).map((s) => ({
      element: s.selector,
      popover: { title: s.title, description: s.description },
    }));

    // Nothing to show yet — bail without marking started, so a later render
    // (once the nav mounts) can still kick the tour off.
    if (steps.length === 0) return;

    startedRef.current = true;

    // Completion runs exactly once whether the user finishes the last step or
    // closes/skips early. onDestroyed is the single sink: the last "Done" click
    // and our destroy() in onCloseClick both route through it.
    let finished = false;
    const finishTour = () => {
      if (finished) return;
      finished = true;
      completeTour();
      void persistTourCompletion();
    };

    const driverObj = driver({
      showProgress: true,
      allowClose: true,
      overlayColor: "#05070d",
      overlayOpacity: 0.72,
      stagePadding: 6,
      stageRadius: 10,
      popoverClass: "origyn-tour",
      nextBtnText: "Next",
      prevBtnText: "Back",
      doneBtnText: "Got it",
      progressText: "{{current}} of {{total}}",
      steps,
      // The X is not auto-destroying when overridden; destroy() routes through
      // onDestroyed where completion is recorded.
      onCloseClick: () => {
        driverObj.destroy();
      },
      onDestroyed: () => {
        finishTour();
      },
    });

    driverObj.drive();

    return () => {
      // If the component unmounts mid-tour (e.g. navigation), tear the overlay
      // down. We deliberately do NOT mark completion here — leaving mid-tour
      // without finishing or skipping should let it resume on a later visit.
      if (driverObj.isActive()) {
        finished = true; // suppress the onDestroyed completion from this teardown
        driverObj.destroy();
      }
    };
  }, [shouldRun, completeTour]);

  return null;
}
