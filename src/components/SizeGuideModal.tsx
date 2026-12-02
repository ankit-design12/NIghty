"use client";

import React, { useState } from "react";
import { Ruler, X } from "lucide-react";

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  categoryName?: string;
}

const SIZE_CHART_INCHES = [
  { size: "XS", uk: "6", bust: '32–33"', waist: '25–26"', hip: '35–36"', length: '51"' },
  { size: "S", uk: "8", bust: '34–35"', waist: '27–28"', hip: '37–38"', length: '52"' },
  { size: "M", uk: "10–12", bust: '36–37"', waist: '29–30"', hip: '39–40"', length: '53"' },
  { size: "L", uk: "14", bust: '38–40"', waist: '31–33"', hip: '41–43"', length: '54"' },
  { size: "XL", uk: "16", bust: '41–43"', waist: '34–36"', hip: '44–46"', length: '54"' },
  { size: "XXL", uk: "18–20", bust: '44–46"', waist: '37–39"', hip: '47–49"', length: '55"' },
  { size: "Free Size", uk: "8–18", bust: 'Up to 44"', waist: "Relaxed", hip: 'Up to 48"', length: '53–54"' },
];

const SIZE_CHART_CM = [
  { size: "XS", uk: "6", bust: "81–84 cm", waist: "64–66 cm", hip: "89–91 cm", length: "130 cm" },
  { size: "S", uk: "8", bust: "86–89 cm", waist: "69–71 cm", hip: "94–97 cm", length: "132 cm" },
  { size: "M", uk: "10–12", bust: "91–94 cm", waist: "74–76 cm", hip: "99–102 cm", length: "135 cm" },
  { size: "L", uk: "14", bust: "97–102 cm", waist: "79–84 cm", hip: "104–109 cm", length: "137 cm" },
  { size: "XL", uk: "16", bust: "104–109 cm", waist: "86–91 cm", hip: "112–117 cm", length: "137 cm" },
  { size: "XXL", uk: "18–20", bust: "112–117 cm", waist: "94–99 cm", hip: "119–124 cm", length: "140 cm" },
  { size: "Free Size", uk: "8–18", bust: "Up to 112 cm", waist: "Relaxed", hip: "Up to 122 cm", length: "135–137 cm" },
];

export function SizeGuideModal({
  open,
  onClose,
  categoryName,
}: SizeGuideModalProps) {
  const [unit, setUnit] = useState<"in" | "cm">("in");

  if (!open) return null;

  const rows = unit === "in" ? SIZE_CHART_INCHES : SIZE_CHART_CM;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#252421]/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="REMY Size Guide"
    >
      <div
        className="bg-[#FFFFFF] border border-[#252421]/15 max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#252421]/12 pb-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#B66D59] font-medium inline-flex items-center gap-1.5">
              <Ruler className="h-3.5 w-3.5" />
              REMY Fit Reference
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl text-[#252421]">
              {categoryName ? `${categoryName} Size Guide` : "Nightwear Size Guide"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-1.5 text-[#57534E] hover:text-[#252421]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[#57534E]">
            Body measurements below are for a comfortable, breathable nightwear drape.
          </p>
          <div className="inline-flex border border-[#252421]/20 bg-[#F9F7F3] text-xs uppercase tracking-[0.12em]">
            <button
              type="button"
              onClick={() => setUnit("in")}
              className={`px-3 py-1.5 font-medium transition-colors ${
                unit === "in"
                  ? "bg-[#252421] text-[#FFFFFF]"
                  : "text-[#252421]"
              }`}
            >
              Inches
            </button>
            <button
              type="button"
              onClick={() => setUnit("cm")}
              className={`px-3 py-1.5 font-medium transition-colors ${
                unit === "cm"
                  ? "bg-[#252421] text-[#FFFFFF]"
                  : "text-[#252421]"
              }`}
            >
              CM
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-[#252421]/20">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#EAE3D8] border-b border-[#252421]/20 text-[11px] uppercase tracking-[0.12em] font-semibold text-[#252421]">
              <tr>
                <th className="py-3.5 px-4">Size</th>
                <th className="py-3.5 px-4">IN / UK</th>
                <th className="py-3.5 px-4">Bust</th>
                <th className="py-3.5 px-4">Waist</th>
                <th className="py-3.5 px-4">Hip</th>
                <th className="py-3.5 px-4">Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252421]/12">
              {rows.map((r, i) => (
                <tr
                  key={r.size}
                  className={`${i % 2 === 1 ? "bg-[#F9F7F3]" : "bg-[#FFFFFF]"} hover:bg-[#EFE0DA]/45 transition-colors`}
                >
                  <td className="py-3 px-4 font-semibold text-[#252421]">
                    {r.size}
                  </td>
                  <td className="py-3 px-4 text-[#252421]/80">{r.uk}</td>
                  <td className="py-3 px-4 text-[#252421]">{r.bust}</td>
                  <td className="py-3 px-4 text-[#252421]">{r.waist}</td>
                  <td className="py-3 px-4 text-[#252421]">{r.hip}</td>
                  <td className="py-3 px-4 text-[#252421]/80">{r.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-[#F4EFE8] p-4 text-xs text-[#252421]/80 space-y-1.5 leading-relaxed">
          <p className="font-medium text-[#252421]">Sizing Tip</p>
          <p>
            Between two sizes? Pick your usual size for an easy relaxed silhouette,
            or size up for extra room around the bust and shoulders. Need help?
            Tap WhatsApp on the product page for instant sizing advice.
          </p>
        </div>
      </div>
    </div>
  );
}
