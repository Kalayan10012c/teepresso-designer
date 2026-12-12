import { PricingSettings, PrintOption, ProductConfig, TShirtSize } from "@/types/designer";

export const ALL_SIZES: TShirtSize[] = ["XS", "S", "M", "L", "XL", "XXL"];

export const defaultProducts: ProductConfig[] = [
  {
    id: "prod-round-neck",
    type: "round-neck",
    name: "TEEPRESSO Classic Round Neck",
    subtitle: "180 GSM Combed Cotton • Regular & Oversized Fit",
    description:
      "Ultra-soft bio-washed combed cotton crew neck tee with double-needle stitching and ribbed collar. Ideal for brand merch, events, and everyday custom prints.",
    fabricOptions: ["100% Combed Cotton", "Poly-Cotton Blend", "240 GSM Oversized"],
    basePrice: 250,
    frontPrintPrice: 50,
    backPrintPrice: 50,
    bothPrintDiscount: 10,
    availableSizes: ["XS", "S", "M", "L", "XL", "XXL"],
    printArea: {
      front: {
        widthInches: 16,
        heightInches: 20,
        xRatio: 0.305,
        yRatio: 0.24,
        widthRatio: 0.39,
        heightRatio: 0.50,
      },
      back: {
        widthInches: 16,
        heightInches: 20,
        xRatio: 0.305,
        yRatio: 0.21,
        widthRatio: 0.39,
        heightRatio: 0.52,
      },
    },
    active: true,
  },
  {
    id: "prod-polo",
    type: "polo",
    name: "TEEPRESSO Signature Polo",
    subtitle: "220 GSM Piqué Knit • Collar & 2-Button Placket",
    description:
      "Breathable honey-comb piqué polo with structured flat-knit collar, reinforced two-button placket, and crisp sleeve cuffs. Built for corporate teams and hospitality.",
    fabricOptions: ["100% Cotton Piqué", "Matty Poly-Cotton"],
    basePrice: 360,
    frontPrintPrice: 60,
    backPrintPrice: 60,
    bothPrintDiscount: 15,
    availableSizes: ["XS", "S", "M", "L", "XL", "XXL"],
    printArea: {
      front: {
        widthInches: 14,
        heightInches: 16,
        xRatio: 0.315,
        yRatio: 0.31,
        widthRatio: 0.37,
        heightRatio: 0.42,
      },
      back: {
        widthInches: 15,
        heightInches: 18,
        xRatio: 0.31,
        yRatio: 0.22,
        widthRatio: 0.38,
        heightRatio: 0.48,
      },
    },
    active: true,
  },
];

export const defaultPricingSettings: PricingSettings = {
  bulkDiscount10Plus: 10,
  bulkDiscount25Plus: 15,
  bulkDiscount50Plus: 20,
  currencySymbol: "₹",
};

export function calculateOrderPrice(
  product: ProductConfig,
  printOption: PrintOption,
  quantity: number,
  pricing: PricingSettings = defaultPricingSettings
) {
  const safeQty = Math.max(1, Math.floor(quantity || 1));
  let printPrice = 0;

  if (printOption === "front") {
    printPrice = product.frontPrintPrice;
  } else if (printOption === "back") {
    printPrice = product.backPrintPrice;
  } else {
    printPrice = Math.max(
      0,
      product.frontPrintPrice + product.backPrintPrice - product.bothPrintDiscount
    );
  }

  const baseUnitPrice = product.basePrice + printPrice;

  let discountPercent = 0;
  if (safeQty >= 50) {
    discountPercent = pricing.bulkDiscount50Plus;
  } else if (safeQty >= 25) {
    discountPercent = pricing.bulkDiscount25Plus;
  } else if (safeQty >= 10) {
    discountPercent = pricing.bulkDiscount10Plus;
  }

  const discountedUnitPrice = Math.round(
    baseUnitPrice * (1 - discountPercent / 100)
  );
  const totalAmount = discountedUnitPrice * safeQty;

  return {
    shirtPrice: product.basePrice,
    printPrice,
    baseUnitPrice,
    discountPercent,
    unitPrice: discountedUnitPrice,
    totalAmount,
    quantity: safeQty,
  };
}
