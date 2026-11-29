import React from "react";
import Link from "next/link";
import type { SiteSettings } from "@/types";
import { buildWhatsAppUrl } from "@/lib/format";
import { FooterNewsletterForm } from "@/components/FooterNewsletterForm";

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const whatsappUrl = settings.whatsappNumber
    ? buildWhatsAppUrl(
        settings.whatsappNumber,
        "Hello REMY, I have an enquiry about your nightwear collection."
      )
    : null;

  const hasSocials = Boolean(
    settings.instagramUrl || settings.facebookUrl || settings.pinterestUrl
  );

  return (
    <footer className="bg-[#FFFFFF] text-[#252421] border-t border-[#252421]/12">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12 pt-16 sm:pt-20 pb-12">
        {/* Top Masthead + Newsletter Entry */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-[#252421]/12 items-end">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] font-medium text-[#B66D59]">
              Everyday comfort deserves beautiful design
            </p>
            <Link
              href="/"
              className="block font-serif text-6xl sm:text-8xl leading-none tracking-[0.18em] text-[#252421]"
            >
              R<span className="italic">E</span>MY
            </Link>
          </div>

          <div className="lg:col-span-5 space-y-3 bg-[#F9F7F3] p-6 sm:p-7 border border-[#252421]/10">
            <p className="text-xs uppercase tracking-[0.16em] font-medium text-[#252421]">
              Journal &amp; Releases
            </p>
            <p className="text-sm text-[#57534E]">
              Subscribe for collection previews and upcoming launches.
            </p>
            <FooterNewsletterForm />
          </div>
        </div>

        {/* Spacious Readable Navigation Columns (14-15px links) */}
        <div className="py-12 grid grid-cols-2 md:grid-cols-4 gap-10">
          <div>
            <h3 className="text-xs uppercase tracking-[0.16em] font-medium text-[#57534E] mb-4">
              Navigation
            </h3>
            <ul className="space-y-3 text-[15px] text-[#252421]">
              <li>
                <Link href="/" className="hover:text-[#B66D59] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Shop All
                </Link>
              </li>
              <li>
                <Link
                  href="/collections"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Collections
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  About REMY
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Account &amp; Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.16em] font-medium text-[#57534E] mb-4">
              Collections
            </h3>
            <ul className="space-y-3 text-[15px] text-[#252421]">
              <li>
                <Link
                  href="/collections/cotton"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Cotton Nighties
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/linen"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Linen Nighties
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/rayon"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Rayon Nighties
                </Link>
              </li>
              <li>
                <Link
                  href="/collections/kaftans"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Kaftans
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-[0.16em] font-medium text-[#57534E] mb-4">
              Support &amp; Policies
            </h3>
            <ul className="space-y-3 text-[15px] text-[#252421]">
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Customer Support
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/shipping"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/returns"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/privacy"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/terms"
                  className="hover:text-[#B66D59] transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs uppercase tracking-[0.16em] font-medium text-[#57534E]">
              Connect
            </h3>
            {settings.contactEmail ? (
              <p className="text-[15px] text-[#252421]">
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="underline underline-offset-4 hover:text-[#B66D59]"
                >
                  {settings.contactEmail}
                </a>
              </p>
            ) : (
              <p className="text-sm text-[#57534E]">
                Business email configurable in Admin Settings
              </p>
            )}

            {whatsappUrl ? (
              <p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block border border-[#252421] px-4 py-2 text-xs uppercase tracking-[0.14em] font-medium hover:bg-[#252421] hover:text-[#FFFFFF] transition-colors"
                >
                  WhatsApp Support
                </a>
              </p>
            ) : (
              <p className="text-sm text-[#57534E]">
                WhatsApp support activates once store number is saved
              </p>
            )}

            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#57534E] mb-2">
                Social Media
              </p>
              {hasSocials ? (
                <div className="flex flex-wrap gap-4 text-[15px]">
                  {settings.instagramUrl && (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-4 hover:text-[#B66D59]"
                    >
                      Instagram
                    </a>
                  )}
                  {settings.facebookUrl && (
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-4 hover:text-[#B66D59]"
                    >
                      Facebook
                    </a>
                  )}
                  {settings.pinterestUrl && (
                    <a
                      href={settings.pinterestUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-4 hover:text-[#B66D59]"
                    >
                      Pinterest
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-sm text-[#57534E]">
                  Social links configurable in Admin
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Admin Portal */}
        <div className="pt-8 border-t border-[#252421]/12 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs uppercase tracking-[0.14em] text-[#57534E]">
          <p>&copy; {new Date().getUTCFullYear()} REMY. Women&apos;s Nightwear.</p>
          <Link
            href="/admin"
            className="hover:text-[#252421] underline underline-offset-4"
          >
            Owner Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
