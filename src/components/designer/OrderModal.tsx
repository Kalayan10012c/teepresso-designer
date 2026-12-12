"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  ShoppingBag,
  X,
} from "lucide-react";
import { renderSideSnapshot } from "@/lib/renderSideSnapshot";
import { useDesignerStore } from "@/store/useDesignerStore";

interface OrderModalProps {
  open: boolean;
  onClose: () => void;
}

export function OrderModal({ open, onClose }: OrderModalProps) {
  const {
    productType,
    products,
    selectedColor,
    selectedSize,
    setSelectedSize,
    printOption,
    setPrintOption,
    quantity,
    setQuantity,
    elements,
    pricing,
  } = useDesignerStore();

  const activeProduct =
    products.find((p) => p.type === productType) ?? products[0];

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [rendering, setRendering] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderNumber: string;
    totalAmount: number;
  } | null>(null);

  const [frontPreviewUrl, setFrontPreviewUrl] = useState<string>("");
  const [backPreviewUrl, setBackPreviewUrl] = useState<string>("");
  const [frontPrintFileUrl, setFrontPrintFileUrl] = useState<string>("");
  const [backPrintFileUrl, setBackPrintFileUrl] = useState<string>("");

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (cancelled) return null;
        setError(null);
        setOrderConfirmation(null);
        setRendering(true);
        return Promise.all([
          renderSideSnapshot({
            productType,
            side: "front",
            fabricHex: selectedColor.hex,
            elements: elements.front,
            printSpec: activeProduct.printArea.front,
          }),
          renderSideSnapshot({
            productType,
            side: "back",
            fabricHex: selectedColor.hex,
            elements: elements.back,
            printSpec: activeProduct.printArea.back,
          }),
        ]);
      })
      .then((res) => {
        if (cancelled || !res) return;
        const [frontRes, backRes] = res;
        setFrontPreviewUrl(frontRes.mockupPreviewUrl);
        setFrontPrintFileUrl(frontRes.printReadyUrl);
        setBackPreviewUrl(backRes.mockupPreviewUrl);
        setBackPrintFileUrl(backRes.printReadyUrl);
      })
      .finally(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, productType, selectedColor.hex, elements, activeProduct]);

  if (!open) return null;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (phone.trim().length < 6) {
      setError("Please enter a valid phone / WhatsApp number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          shippingAddress: shippingAddress.trim(),
          notes: notes.trim(),
          productType,
          productName: activeProduct.name,
          colorName: selectedColor.name,
          colorHex: selectedColor.hex,
          size: selectedSize,
          quantity,
          printOption,
          unitPrice: 0,
          totalAmount: 0,
          frontPreviewUrl,
          backPreviewUrl,
          frontPrintFileUrl:
            elements.front.length > 0 ? frontPrintFileUrl : undefined,
          backPrintFileUrl:
            elements.back.length > 0 ? backPrintFileUrl : undefined,
          designData: elements,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit order.");
        return;
      }

      setOrderConfirmation({
        orderNumber: data.order.orderNumber,
        totalAmount: data.order.totalAmount,
      });
    } catch {
      setError("Network error while submitting order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppOrder = () => {
    const waNumber =
      process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919999999999";
    const summary = [
      `Hello TEEPRESSO! I'd like to place a custom T-shirt order:`,
      `• Product: ${activeProduct.name}`,
      `• Colour: ${selectedColor.name} (${selectedColor.hex})`,
      `• Size: ${selectedSize}`,
      `• Print Side: ${printOption.toUpperCase()}`,
      `• Quantity: ${quantity}`,
      customerName ? `• Name: ${customerName}` : "",
      phone ? `• Phone: ${phone}` : "",
      notes ? `• Notes: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      `https://wa.me/${waNumber}?text=${encodeURIComponent(summary)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#D9CBB8] rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D9CBB8] bg-[#F8F4EC]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#5A3421]" />
            <div>
              <h2 className="text-lg font-bold text-[#5A3421]">
                Complete Your TEEPRESSO Order
              </h2>
              <p className="text-xs text-[#29231F]/70">
                Review your custom garment and delivery details
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#EFE3CE] text-[#5A3421]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderConfirmation ? (
          <div className="p-8 sm:p-12 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-[#5A3421]">
              Order Submitted Successfully!
            </h3>
            <p className="text-sm text-[#29231F]/80 max-w-md mx-auto">
              Thank you, <strong>{customerName}</strong>! Your custom{" "}
              {activeProduct.name} order has been sent to the TEEPRESSO team.
            </p>
            <div className="inline-block bg-[#F8F4EC] border border-[#D9CBB8] rounded-xl px-6 py-4 text-left space-y-1">
              <div className="text-xs text-[#29231F]/70">Order Reference</div>
              <div className="text-lg font-bold text-[#5A3421]">
                {orderConfirmation.orderNumber}
              </div>
            </div>
            <div className="pt-4">
              <button
                type="button"
                onClick={onClose}
                className="brand-button text-sm"
              >
                Return to Design Studio
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmitOrder}
            className="p-6 grid md:grid-cols-2 gap-6"
          >
            {/* Left: Design & Price Summary */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 bg-[#F8F4EC] p-3 rounded-xl border border-[#D9CBB8]">
                <div className="bg-white rounded-lg p-2 border border-[#D9CBB8] text-center">
                  <div className="text-[10px] font-bold uppercase text-[#5A3421] mb-1">
                    Front
                  </div>
                  {rendering || !frontPreviewUrl ? (
                    <div className="h-36 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-[#5A3421]" />
                    </div>
                  ) : (
                    <img
                      src={frontPreviewUrl}
                      alt="Front preview"
                      className="h-36 mx-auto object-contain"
                    />
                  )}
                </div>
                <div className="bg-white rounded-lg p-2 border border-[#D9CBB8] text-center">
                  <div className="text-[10px] font-bold uppercase text-[#5A3421] mb-1">
                    Back
                  </div>
                  {rendering || !backPreviewUrl ? (
                    <div className="h-36 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 animate-spin text-[#5A3421]" />
                    </div>
                  ) : (
                    <img
                      src={backPreviewUrl}
                      alt="Back preview"
                      className="h-36 mx-auto object-contain"
                    />
                  )}
                </div>
              </div>

              <div className="bg-[#F8F4EC] border border-[#D9CBB8] rounded-xl p-4 space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-[#29231F]/75">Product</span>
                  <span className="font-bold text-[#5A3421]">
                    {activeProduct.name}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#29231F]/75">Fabric Colour</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <span
                      className="w-4 h-4 rounded-full border border-[#D9CBB8]"
                      style={{ backgroundColor: selectedColor.hex }}
                    />
                    {selectedColor.name}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[#29231F]/75">Size</span>
                  <select
                    value={selectedSize}
                    onChange={(e) =>
                      setSelectedSize(e.target.value as typeof selectedSize)
                    }
                    className="rounded-lg border border-[#D9CBB8] bg-white px-2.5 py-1 text-xs font-bold"
                  >
                    {activeProduct.availableSizes.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[#29231F]/75">Printing Method</span>
                  <select
                    value={printOption}
                    onChange={(e) =>
                      setPrintOption(e.target.value as typeof printOption)
                    }
                    className="rounded-lg border border-[#D9CBB8] bg-white px-2.5 py-1 text-xs font-bold"
                  >
                    <option value="front">Front Printing</option>
                    <option value="back">Back Printing</option>
                    <option value="both">Front &amp; Back Printing</option>
                  </select>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[#29231F]/75">Quantity</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-7 h-7 rounded-lg bg-white border border-[#D9CBB8] font-bold"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-14 text-center rounded-lg border border-[#D9CBB8] bg-white py-1 text-xs font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-[#D9CBB8] font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Customer Details */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-[#5A3421] uppercase tracking-wider">
                Customer Details
              </h3>

              <div>
                <label className="block text-xs font-semibold text-[#29231F] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full rounded-xl border border-[#D9CBB8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5A3421]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29231F] mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full rounded-xl border border-[#D9CBB8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5A3421]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29231F] mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-[#D9CBB8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5A3421]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29231F] mb-1">
                  Delivery Address
                </label>
                <textarea
                  rows={2}
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Street, City, Pincode"
                  className="w-full rounded-xl border border-[#D9CBB8] px-3.5 py-2 text-sm focus:outline-none focus:border-[#5A3421]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29231F] mb-1">
                  Order Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Size mix, fabric preference, deadline..."
                  className="w-full rounded-xl border border-[#D9CBB8] px-3.5 py-2 text-sm focus:outline-none focus:border-[#5A3421]"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {error}
                </div>
              )}

              <div className="pt-2 space-y-2.5">
                <button
                  type="submit"
                  disabled={submitting || rendering}
                  className="brand-button w-full flex items-center justify-center gap-2 text-sm"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting Order...
                    </>
                  ) : (
                    <>Submit TEEPRESSO Order</>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppOrder}
                  className="w-full py-2.5 px-4 rounded-xl border border-emerald-600 text-emerald-700 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-emerald-50 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Order via WhatsApp
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
