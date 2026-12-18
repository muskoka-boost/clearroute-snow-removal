import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ScrollScrub } from "@/components/scroll-scrub/scroll-scrub";
import { scrollScrubScenes, scrollScrubTheme } from "@/scroll-scrub-scenes";
import "@fontsource-variable/geist";
import "@fontsource/geist-mono/400.css";
import { isPages, publicAsset } from "@/site-path";
import { Gallery } from "../Gallery";
import "../winter.css";
import "../jobs.css";
export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [{ name: "theme-color", content: scrollScrubTheme.background }],
    links: [
      { rel: "manifest", href: publicAsset("site.webmanifest") },
      { rel: "apple-touch-icon", href: publicAsset("apple-touch-icon.png") },
      ...[16, 32].map((n) => ({
        rel: "icon",
        sizes: `${n}x${n}`,
        href: publicAsset(`favicon-${n}.png`),
      })),
    ],
  }),
});
const send = createServerFn({ method: "POST" })
  .inputValidator((d: FormData) => {
    const values = ["name", "email", "town", "details"].map((k) => String(d.get(k) || "").trim());
    if (
      values.some((v, i) => !v || v.length > (i === 3 ? 1000 : 150)) ||
      !/^\S+@\S+\.\S+$/.test(values[1])
    )
      throw Error("Invalid request");
    return values;
  })
  .handler(async ({ data }) => {
    const { bindings } = await import("@/lib/bindings.server");
    const db = bindings().DB;
    if (!db) throw Error();
    await db
      .prepare("INSERT INTO quotes(name,email,town,details) VALUES (?,?,?,?)")
      .bind(...data)
      .run();
    return true;
  });
function Index() {
  const [state, set] = useState("idle");
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let closed = false,
      dispose = () => {};
    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ default: Lenis }, { gsap }, { ScrollTrigger }]) => {
        if (closed) return;
        gsap.registerPlugin(ScrollTrigger);
        const l = new Lenis({ autoRaf: false, anchors: true });
        l.on("scroll", ScrollTrigger.update);
        const tick = (t: number) => l.raf(t * 1000);
        gsap.ticker.add(tick);
        const fx = gsap.from("header,.scroll-scrub__title,.primary", {
          y: 15,
          duration: 0.6,
          stagger: 0.09,
        });
        dispose = () => {
          fx.kill();
          gsap.ticker.remove(tick);
          l.destroy();
        };
      },
    );
    return () => {
      closed = true;
      dispose();
    };
  }, []);
  return (
    <main id="top">
      <header>
        <a className="brand" href="#top">
          <img src={publicAsset("road.png")} alt="" />
          <span>
            ClearRoute<small>Snow Removal</small>
          </span>
        </a>
        <nav>
          <a href="#areas">Property details</a>
          <a href="#location">Coverage</a>
          <a href="#quote">{isPages ? "Quote availability ↘" : "Get a quote ↘"}</a>
        </nav>
      </header>
      <ScrollScrub scenes={scrollScrubScenes} theme={scrollScrubTheme} />
      <Gallery />
      <section id="quote">
        {isPages ? (
          <div>
            <h2>Quote requests will open soon</h2>
            <p>Check back for updates on service and availability.</p>
          </div>
        ) : (
          <>
            <div>
              <h2>Get a quote</h2>
              <p>
                Tell us what needs clearing and when. A quote request doesn’t reserve a spot on a
                route.
              </p>
              <details>
                <summary>What should I include?</summary>
                <p>
                  Estimate how many cars fit in the driveway. Mention slopes, gravel, gates or areas
                  where snow can’t be piled.
                </p>
              </details>
              <details>
                <summary>How is my information used?</summary>
                <p>
                  ClearRoute stores your details to check coverage and respond to your request.
                  Please leave out gate codes and payment information.
                </p>
              </details>
            </div>
            {state === "sent" ? (
              <h3 role="status">Thanks. Your request has been saved.</h3>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  set("busy");
                  try {
                    await send({ data });
                    set("sent");
                  } catch {
                    set("error");
                  }
                }}
              >
                <label>
                  Name
                  <input required name="name" autoComplete="name" maxLength={150} />
                </label>
                <label>
                  Email
                  <input
                    required
                    type="email"
                    name="email"
                    autoComplete="email"
                    pattern=".+@.+[.].+"
                    maxLength={150}
                  />
                </label>
                <label>
                  Town or community
                  <input required name="town" autoComplete="address-level2" maxLength={150} />
                </label>
                <label>
                  What needs clearing?
                  <textarea name="details" required rows={4} maxLength={1000} />
                </label>
                {state === "error" && (
                  <p role="alert">Couldn’t save your request. Check your entries and try again.</p>
                )}
                <button disabled={state === "busy"}>
                  {state === "busy" ? "Saving…" : "Send request"} <span>↗</span>
                </button>
              </form>
            )}
          </>
        )}
      </section>
      <footer>
        © ClearRoute Snow Removal<a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
