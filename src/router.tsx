import { createRootRoute, createRoute, createRouter, Link, Outlet, useParams } from "@tanstack/react-router";
import { lazy, Suspense, useEffect } from "react";
import type { ComponentType, LazyExoticComponent } from "react";
import { SITE_LOADERS } from "@/sites";
import { SYSTEM_LOADERS } from "@/systems";

/*
  Every page is its own chunk: the gallery, each sample site and each business system.
  Opening one sample downloads only that sample's code and fonts.
*/

const Gallery = lazy(() => import("@/gallery/Gallery"));

const siteCache: Record<string, LazyExoticComponent<ComponentType<{ path: string[] }>>> = {};
const systemCache: Record<string, LazyExoticComponent<ComponentType>> = {};

function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center" aria-busy="true">
      <span className="sr-only">Loading</span>
    </div>
  );
}

function RootLayout() {
  return (
    <Suspense fallback={<Loading />}>
      <Outlet />
    </Suspense>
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
        <h1 className="mt-4 font-display text-[40px] leading-tight">This page is not part of the demos.</h1>
        <Link to="/" className="mt-8 inline-flex bg-[#1f2a3a] px-6 py-3 text-[14px] font-semibold text-white">
          See all demos
        </Link>
      </div>
    </main>
  );
}

function SiteRoute() {
  const params = useParams({ strict: false }) as { slug?: string; _splat?: string };
  const slug = params.slug ?? "";
  const load = SITE_LOADERS[slug];
  if (!load) return <NotFound />;
  const Site = (siteCache[slug] ??= lazy(load));
  const path = (params._splat ?? "").split("/").filter(Boolean);
  return (
    <Suspense fallback={<Loading />}>
      <Site path={path} />
    </Suspense>
  );
}

function SystemRoute() {
  const { system = "" } = useParams({ strict: false }) as { system?: string };
  const load = SYSTEM_LOADERS[system];
  if (!load) return <NotFound />;
  const Sys = (systemCache[system] ??= lazy(load));
  return (
    <Suspense fallback={<Loading />}>
      <Sys />
    </Suspense>
  );
}

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFound });

const galleryRoute = createRoute({ getParentRoute: () => rootRoute, path: "/", component: Gallery });
const siteRoute = createRoute({ getParentRoute: () => rootRoute, path: "/demo/$slug", component: SiteRoute });
const sitePageRoute = createRoute({ getParentRoute: () => rootRoute, path: "/demo/$slug/$", component: SiteRoute });
const systemRoute = createRoute({ getParentRoute: () => rootRoute, path: "/systems/$system", component: SystemRoute });

const routeTree = rootRoute.addChildren([galleryRoute, siteRoute, sitePageRoute, systemRoute]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
  defaultNotFoundComponent: NotFound,
});
