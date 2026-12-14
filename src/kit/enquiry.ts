import { useState } from "react";
import type { FormEvent } from "react";
import { addToInbox, cleanMobile, validEmail } from "./inbox";
import { useContact, useSite } from "./site";

export type EnquiryValues = {
  name: string;
  phone: string;
  company: string;
  city: string;
  email: string;
  message: string;
  [k: string]: string;
};

const EMPTY: EnquiryValues = { name: "", phone: "", company: "", city: "", email: "", message: "" };

/**
 * Headless enquiry form. Each site draws its own fields; this checks them the way a real
 * build does (Indian mobile, optional email), records the enquiry for the Admin Panel demo
 * and builds the WhatsApp follow-up message.
 */
export function useEnquiry(kind: string, opts: { items?: string[]; extra?: (v: EnquiryValues) => string } = {}) {
  const { meta, name: siteName } = useSite();
  const contact = useContact();
  const [values, setValues] = useState<EnquiryValues>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof EnquiryValues, string>>>({});
  const [sent, setSent] = useState<null | { waHref: string }>(null);

  const field = (k: keyof EnquiryValues) => ({
    name: k as string,
    value: values[k] ?? "",
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [k]: e.target.value }));
      if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
    },
    "aria-invalid": errors[k] ? true : undefined,
  });

  const set = (k: keyof EnquiryValues, v: string) => setValues((s) => ({ ...s, [k]: v }));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const er: typeof errors = {};
    if (values.name.trim().length < 2) er.name = "Please add your name.";
    const phone = cleanMobile(values.phone);
    if (!phone) er.phone = "Enter a 10-digit mobile number.";
    if (values.email.trim() && !validEmail(values.email)) er.email = "This email looks incomplete.";
    setErrors(er);
    if (Object.keys(er).length) {
      const first = Object.keys(er)[0];
      document.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const extra = opts.extra?.(values) ?? "";
    addToInbox({
      site: meta.slug,
      siteName,
      kind,
      name: values.name.trim(),
      phone: phone!,
      company: values.company.trim() || undefined,
      city: values.city.trim() || undefined,
      email: values.email.trim() || undefined,
      message: [extra, values.message.trim()].filter(Boolean).join("\n") || undefined,
      items: opts.items?.length ? opts.items : undefined,
    });
    const lines = [
      `Hi ${siteName}, ${kind.toLowerCase()} from ${values.name.trim()}${values.company.trim() ? `, ${values.company.trim()}` : ""}${values.city.trim() ? ` (${values.city.trim()})` : ""}.`,
      ...(opts.items?.length ? [`Items: ${opts.items.join(", ")}`] : []),
      ...(extra ? [extra] : []),
      ...(values.message.trim() ? [values.message.trim()] : []),
    ];
    setSent({ waHref: contact.wa(lines.join("\n")) });
  }

  function reset() {
    setValues(EMPTY);
    setSent(null);
  }

  return { values, errors, field, set, onSubmit, sent, reset };
}
