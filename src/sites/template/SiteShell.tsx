import { Link, Outlet, useParams } from "@tanstack/react-router";
import { useEffect } from "react";
import { findSite } from "@/sites/registry";
import { Announcement, EnquiryDrawer, Footer, Header, MobileActionBar, Preloader, SampleBar, StickyQuote } from "./Chrome";
import { SiteProvider } from "./SiteContext";
import { themeVars } from "./theme";

/** Wraps every page of one sample site: theme, header, footer, enquiry list and floating bars. */
export function SiteShell() {
  const { slug } = useParams({ strict: false }) as { slug?: string };
  const config = slug ? findSite(slug) : undefined;

  useEffect(() => {
    if (!config) {
      document.title = "Sample not found · Phaseline Demos";
      return;
    }
    const meta = document.querySelector('meta[name="description"]');
    meta?.setAttribute("content", config.seo.description);
    document.documentElement.style.colorScheme = config.theme.mode;
    return () => {
      document.documentElement.style.colorScheme = "";
    };
  }, [config]);

  if (!config) {
    return (
      <main className="grid min-h-svh place-items-center bg-[#fcf9f3] px-6 text-center text-[#1f2a3a]">
        <div>
          <p className="eyebrow text-pl-gold">Not found</p>
          <h1 className="mt-4 font-['Newsreader_Variable'] text-[44px]">There is no sample called "{slug}"</h1>
          <Link to="/" className="mt-8 inline-flex rounded-full bg-[#1f2a3a] px-6 py-3 text-[14px] font-semibold text-white">
            See all demos
          </Link>
        </div>
      </main>
    );
  }

  return (
    <SiteProvider key={config.slug} config={config}>
      <div style={themeVars(config.theme)} className="min-h-svh bg-bg font-body text-ink antialiased">
        <Preloader />
        <SampleBar />
        <Announcement />
        <Header />
        <main id="main" className="pb-20 lg:pb-0">
          <Outlet />
        </main>
        <Footer />
        <MobileActionBar />
        <StickyQuote />
        <EnquiryDrawer />
      </div>
    </SiteProvider>
  );
}
