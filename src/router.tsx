import { createRootRoute, createRoute, createRouter, Link, Outlet } from "@tanstack/react-router";
import { MotionConfig } from "framer-motion";
import { useEffect } from "react";
import MagneticCursor from "@/components/MagneticCursor";
import SmoothScroll from "@/components/SmoothScroll";
import { Gallery } from "@/gallery/Gallery";
import { SiteShell } from "@/sites/template/SiteShell";
import { AboutPage, ContactPage, HomePage, ProductPage, ProductsPage } from "@/sites/template/Pages";
import { AiAssistant } from "@/systems/AiAssistant";
import { OrderDesk } from "@/systems/OrderDesk";

function RootLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <MagneticCursor />
      <Outlet />
    </MotionConfig>
  );
}

export function NotFound() {
  useEffect(() => {
    document.title = "Page not found · Phaseline Demos";
  }, []);
  return (
    <main className="grid min-h-svh place-items-center bg-[#fcf9f3] px-6 text-center text-[#1f2a3a]">
      <div>
        <p className="eyebrow text-pl-gold">404</p>
        <h1 className="mt-4 font-['Newsreader_Variable'] text-[44px] leading-tight">This page is not part of the demos</h1>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-[#1f2a3a] px-6 py-3 text-[14px] font-semibold text-white">
          See all demos
        </Link>
      </div>
    </main>
  );
}

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFound });

const galleryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: (s: Record<string, unknown>): { for?: string } => (typeof s.for === "string" && s.for.trim() ? { for: s.for.slice(0, 60) } : {}),
  component: Gallery,
});

const siteRoute = createRoute({ getParentRoute: () => rootRoute, path: "/demo/$slug", component: SiteShell });
const siteHome = createRoute({ getParentRoute: () => siteRoute, path: "/", component: HomePage });
const siteProducts = createRoute({
  getParentRoute: () => siteRoute,
  path: "products",
  validateSearch: (s: Record<string, unknown>): { cat?: string } => (typeof s.cat === "string" && s.cat ? { cat: s.cat } : {}),
  component: ProductsPage,
});
const siteProduct = createRoute({ getParentRoute: () => siteRoute, path: "products/$productId", component: ProductPage });
const siteAbout = createRoute({ getParentRoute: () => siteRoute, path: "about", component: AboutPage });
const siteContact = createRoute({ getParentRoute: () => siteRoute, path: "contact", component: ContactPage });

const orderDeskRoute = createRoute({ getParentRoute: () => rootRoute, path: "/systems/order-desk", component: OrderDesk });
const aiRoute = createRoute({ getParentRoute: () => rootRoute, path: "/systems/ai-assistant", component: AiAssistant });

const routeTree = rootRoute.addChildren([
  galleryRoute,
  siteRoute.addChildren([siteHome, siteProducts, siteProduct, siteAbout, siteContact]),
  orderDeskRoute,
  aiRoute,
]);

export const router = createRouter({ routeTree, defaultPreload: "intent", scrollRestoration: false, defaultNotFoundComponent: NotFound });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
