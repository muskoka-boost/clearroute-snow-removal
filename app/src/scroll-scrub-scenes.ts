import { createElement as el } from "react";
import type { ScrollScrubScene } from "@/components/scroll-scrub/scroll-scrub";
import { isPages, publicAsset } from "@/site-path";
export const scrollScrubTheme = {
  accent: "#a6d8f2",
  background: "#102d48",
  ink: "#f5fbff",
  muted: "#e2f1fa",
};
export const scrollScrubScenes: ScrollScrubScene[] = [
  {
    id: "start",
    label: "Home",
    title: "Snow removal.\nClear mornings.",
    body: isPages
      ? "Wake up to a clear way out. Snow removal for driveways and parking lots."
      : "Wake up to a clear way out. Request a snow removal quote for your property.",
    clip: publicAsset("assets/world/desktop.mp4"),
    poster: publicAsset("assets/world/desktop.png"),
    mobileClip: publicAsset("assets/world/mobile.mp4"),
    mobilePoster: publicAsset("assets/world/mobile.png"),
    mobileObjectPosition: "61% center",
    scroll: 3,
    actions: el(
      "div",
      null,
      el(
        "a",
        { className: "primary", href: "#quote" },
        isPages ? "Quote availability" : "Get a quote",
        el("span", null, "→"),
      ),
      ...[
        [
          "areas",
          "What needs clearing?",
          "A single driveway or a full parking lot? Include the size, surface and any tight turns in your request.",
        ],
        [
          "location",
          "Where’s your property?",
          isPages
            ? "Service availability depends on your town and the property that needs clearing."
            : "Share your town so we can check route availability before discussing timing and price.",
        ],
      ].map(([id, title, copy]) =>
        el("article", { id, key: id }, el("h2", null, title), el("p", null, copy)),
      ),
    ),
  },
];
