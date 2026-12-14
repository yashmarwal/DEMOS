import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { PHASELINE, waLink } from "@/lib/phaseline";
import { WhatsAppGlyph } from "@/components/Icon";

/** Top bar shared by the business-system demos: back to the gallery, what this is, and a WhatsApp button. */
export function SystemBar({ title, note, waText }: { title: string; note: string; waText: string }) {
  useEffect(() => {
    document.title = `${title} · Phaseline Demos`;
  }, [title]);
  return (
    <div className="no-print sticky top-0 z-40 border-b border-white/10 bg-pl-navy text-pl-cream">
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-2.5 sm:px-6">
        <Link to="/" className="focus-ring inline-flex items-center gap-2 rounded-full px-2 py-1 text-[13px] text-pl-cream/80 hover:text-pl-cream">
          <ArrowLeft size={15} /> <span className="hidden sm:inline">All demos</span>
        </Link>
        <span className="h-4 w-px bg-white/15" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold">{title}</p>
          <p className="hidden truncate text-[11.5px] text-pl-cream/60 sm:block">{note}</p>
        </div>
        <a
          href={waLink(waText)}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring inline-flex shrink-0 items-center gap-2 rounded-full bg-pl-gold px-4 py-2 text-[13px] font-semibold text-pl-navy transition hover:brightness-110"
        >
          <WhatsAppGlyph className="h-4 w-4" /> <span className="hidden sm:inline">Get this for your business</span>
          <span className="sm:hidden">Enquire</span>
        </a>
      </div>
    </div>
  );
}

export function SystemFooter({ children }: { children?: ReactNode }) {
  return (
    <footer className="no-print border-t border-line px-4 py-8 text-center text-[12.5px] text-muted sm:px-6">
      {children}
      <p className="mt-2">
        Sample system built by {PHASELINE.name}. Business names, people and numbers are placeholders. ·{" "}
        <a className="underline underline-offset-2 hover:text-ink" href={PHASELINE.website} target="_blank" rel="noopener noreferrer">
          phaseline.in
        </a>
      </p>
    </footer>
  );
}
