"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  Palette,
  Printer,
  Sparkles,
} from "lucide-react";
import { GarmentPreviewImg } from "@/components/GarmentPreviewImg";
import { Navbar } from "@/components/Navbar";
import { tshirtColors } from "@/data/colors";
import { defaultProducts } from "@/data/products";

export default function HomePage() {
  const [roundNeckHex, setRoundNeckHex] = useState("#F8F8F5");
  const [poloHex, setPoloHex] = useState("#142747");

  const previewSwatches = tshirtColors.slice(0, 12);

  return (
    <div className="min-h-screen flex flex-col bg-[#EFE3CE]">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-[#5A3421] text-[#EFE3CE] border-b border-[#432516]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-16 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFE3CE]/15 text-[#EFE3CE] text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#C87936]" />
              Print-Ready Custom Apparel Studio
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight text-white">
              Brew Your Own Style with{" "}
              <span className="text-[#EFE3CE] underline decoration-[#C87936] decoration-4 underline-offset-4">
                TEEPRESSO
              </span>
            </h1>
            <p className="text-[#EFE3CE]/85 text-base sm:text-lg max-w-xl leading-relaxed">
              Design custom Round Neck and Polo T-shirts in minutes. Choose from
              30 true-to-fabric colours, upload logos, add custom typography or
              vector graphics, preview both sides, and order online.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/designer?product=round-neck"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#EFE3CE] text-[#5A3421] font-bold text-sm sm:text-base shadow-md hover:bg-white transition-colors"
              >
                Start Designing Round Neck
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/designer?product=polo"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-[#EFE3CE]/40 text-[#EFE3CE] font-semibold text-sm sm:text-base hover:bg-[#EFE3CE]/10 transition-colors"
              >
                Customize Polo T-Shirt
              </Link>
            </div>
          </div>

          {/* Hero Live Preview Showcase */}
          <div className="grid grid-cols-2 gap-4 bg-[#F8F4EC] p-5 rounded-2xl border border-[#D9CBB8] shadow-xl">
            <div className="bg-white rounded-xl p-3 border border-[#D9CBB8] flex flex-col items-center">
              <GarmentPreviewImg
                productType="round-neck"
                side="front"
                fabricHex="#C9A477"
                alt="Round Neck Camel Mockup"
                className="w-full max-w-[210px] h-auto object-contain"
              />
              <span className="mt-2 text-xs font-semibold text-[#5A3421]">
                Round Neck • Camel
              </span>
            </div>
            <div className="bg-white rounded-xl p-3 border border-[#D9CBB8] flex flex-col items-center">
              <GarmentPreviewImg
                productType="polo"
                side="front"
                fabricHex="#142747"
                alt="Polo N. Blue Mockup"
                className="w-full max-w-[210px] h-auto object-contain"
              />
              <span className="mt-2 text-xs font-semibold text-[#5A3421]">
                Signature Polo • N. Blue
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Product Selection Cards */}
      <main className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-12 space-y-12 flex-1">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#5A3421]">
            Choose Your Canvas
          </h2>
          <p className="text-[#29231F]/75 text-sm sm:text-base">
            Select a garment below to launch the interactive TEEPRESSO Design
            Studio. Click any swatch to preview fabric colours.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {defaultProducts.map((product) => {
            const isPolo = product.type === "polo";
            const activeHex = isPolo ? poloHex : roundNeckHex;
            const setHex = isPolo ? setPoloHex : setRoundNeckHex;

            return (
              <div
                key={product.id}
                className="panel p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-[#EFE3CE] text-[#5A3421] mb-2">
                        {isPolo ? "Collared Polo" : "Crew Neck"}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-bold text-[#5A3421]">
                        {product.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#29231F]/70 mt-0.5">
                        {product.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Garment Preview Box */}
                  <div className="bg-[#F8F4EC] rounded-xl border border-[#D9CBB8] p-4 flex items-center justify-center">
                    <GarmentPreviewImg
                      productType={product.type}
                      side="front"
                      fabricHex={activeHex}
                      alt={product.name}
                      className="w-56 h-64 object-contain transition-all duration-200"
                    />
                  </div>

                  {/* Quick Swatch Preview */}
                  <div>
                    <div className="text-xs font-semibold text-[#29231F]/70 mb-2">
                      Quick Colour Preview (All 30 colours in Studio)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {previewSwatches.map((swatch) => (
                        <button
                          key={swatch.id}
                          type="button"
                          title={swatch.name}
                          onClick={() => setHex(swatch.hex)}
                          className={`w-6 h-6 rounded-full border transition-transform hover:scale-110 ${
                            activeHex === swatch.hex
                              ? "ring-2 ring-[#5A3421] ring-offset-2 border-[#5A3421]"
                              : "border-[#D9CBB8]"
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-sm text-[#29231F]/80 leading-relaxed">
                    {product.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-xs text-[#29231F]/80">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#C87936]" />
                      <span>Sizes: {product.availableSizes.join(", ")}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#C87936]" />
                      <span>
                        Print Area: {product.printArea.front.widthInches}&quot; ×{" "}
                        {product.printArea.front.heightInches}&quot;
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/designer?product=${product.type}`}
                  className="brand-button w-full flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  Open in Design Studio
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Feature Strip */}
        <div className="grid sm:grid-cols-3 gap-5">
          <div className="panel p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#EFE3CE] text-[#5A3421] flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#5A3421]">
                30 True Fabric Colours
              </h4>
              <p className="text-xs text-[#29231F]/75 mt-1">
                Accurate colour swatches from Cream and Camel to Wine, Liril
                Green, and Charcoal Grey.
              </p>
            </div>
          </div>
          <div className="panel p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#EFE3CE] text-[#5A3421] flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#5A3421]">
                Independent Front & Back
              </h4>
              <p className="text-xs text-[#29231F]/75 mt-1">
                Design both sides with drag, resize, rotate, undo/redo, and
                side-by-side preview.
              </p>
            </div>
          </div>
          <div className="panel p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#EFE3CE] text-[#5A3421] flex items-center justify-center shrink-0">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[#5A3421]">
                Print-Ready Export
              </h4>
              <p className="text-xs text-[#29231F]/75 mt-1">
                Separates transparent high-res production artwork from garment
                previews for clean printing.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-[#5A3421] text-[#EFE3CE]/80 text-xs py-5 text-center border-t border-[#432516]">
        © 2026 TEEPRESSO Custom Apparel Studio. Built for
        ready-to-print custom T-shirts.
      </footer>
    </div>
  );
}
