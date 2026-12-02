import React from "react";
import { getSiteSettings } from "@/lib/db";
import { buildWhatsAppUrl } from "@/lib/format";
import { StorefrontShell } from "@/components/StorefrontShell";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsappUrl = settings.whatsappNumber
    ? buildWhatsAppUrl(
        settings.whatsappNumber,
        "Hello REMY, I would like to get in touch."
      )
    : null;

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="border-b border-[#252421]/12 pb-6 mb-10">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#252421]/60">
            Customer Support
          </p>
          <h1 className="mt-2 font-serif text-4xl font-light text-[#252421]">
            Contact REMY
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-7 space-y-3">
            <h2 className="font-serif text-2xl text-[#252421]">
              Email &amp; Studio Details
            </h2>
            {settings.contactEmail ? (
              <p className="text-sm text-[#252421]/80">
                Email:{" "}
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="underline underline-offset-4"
                >
                  {settings.contactEmail}
                </a>
              </p>
            ) : (
              <p className="text-sm text-[#252421]/65">
                Business contact email has not been published yet. It can be
                configured in Admin &rarr; Storefront Settings.
              </p>
            )}
            {settings.businessAddress ? (
              <p className="text-sm text-[#252421]/80">
                Address: {settings.businessAddress}
              </p>
            ) : (
              <p className="text-xs text-[#252421]/55">
                Studio / dispatch address will appear here once added in Admin.
              </p>
            )}
          </div>

          <div className="bg-[#FFFFFF] border border-[#252421]/12 p-7 space-y-4">
            <h2 className="font-serif text-2xl text-[#252421]">
              WhatsApp Enquiry
            </h2>
            {whatsappUrl ? (
              <>
                <p className="text-sm text-[#252421]/75">
                  Reach out directly on WhatsApp for sizing help or order
                  enquiries.
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block bg-[#252421] text-[#F9F7F3] px-6 py-3 text-xs uppercase tracking-[0.18em]"
                >
                  Chat on WhatsApp
                </a>
              </>
            ) : (
              <p className="text-sm text-[#252421]/65">
                WhatsApp enquiry integration is ready and will activate once the
                business WhatsApp number is configured in Admin Settings.
              </p>
            )}
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
