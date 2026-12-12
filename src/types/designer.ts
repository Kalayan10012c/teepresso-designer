export type ProductType = "round-neck" | "polo";

export type TShirtSize = "XS" | "S" | "M" | "L" | "XL" | "XXL";

export type PrintSide = "front" | "back";

export type PrintOption = "front" | "back" | "both";

export interface FabricColor {
  id: number;
  name: string;
  hex: string;
  enabled?: boolean;
}

export interface PrintAreaSpec {
  widthInches: number;
  heightInches: number;
  /** Normalized coordinates (0..1) relative to the 600x700 mockup stage */
  xRatio: number;
  yRatio: number;
  widthRatio: number;
  heightRatio: number;
}

export interface ProductConfig {
  id: string;
  type: ProductType;
  name: string;
  subtitle: string;
  description: string;
  fabricOptions: string[];
  basePrice: number;
  frontPrintPrice: number;
  backPrintPrice: number;
  bothPrintDiscount: number;
  availableSizes: TShirtSize[];
  printArea: Record<PrintSide, PrintAreaSpec>;
  active: boolean;
}

export type DesignElementType = "image" | "text" | "graphic";

export interface BaseDesignElement {
  id: string;
  type: DesignElementType;
  side: PrintSide;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  name: string;
}

export interface ImageDesignElement extends BaseDesignElement {
  type: "image";
  src: string;
  originalWidth: number;
  originalHeight: number;
  fileName: string;
  isSvg?: boolean;
  lowResolution?: boolean;
}

export interface TextDesignElement extends BaseDesignElement {
  type: "text";
  text: string;
  fontFamily: string;
  fontSize: number;
  fill: string;
  fontStyle: "normal" | "bold" | "italic" | "bold italic";
  align: "left" | "center" | "right";
  letterSpacing: number;
}

export interface GraphicDesignElement extends BaseDesignElement {
  type: "graphic";
  graphicId: string;
  svgMarkup: string;
  fill: string;
}

export type DesignElement =
  | ImageDesignElement
  | TextDesignElement
  | GraphicDesignElement;

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "printing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email?: string;
  shippingAddress?: string;
  notes?: string;
  productType: ProductType;
  productName: string;
  colorName: string;
  colorHex: string;
  size: TShirtSize;
  quantity: number;
  printOption: PrintOption;
  unitPrice: number;
  totalAmount: number;
  orderStatus: OrderStatus;
  frontPreviewUrl?: string;
  backPreviewUrl?: string;
  frontPrintFileUrl?: string;
  backPrintFileUrl?: string;
  designData: {
    front: DesignElement[];
    back: DesignElement[];
  };
  createdAt: string;
}

export interface PricingSettings {
  bulkDiscount10Plus: number; // percentage e.g. 10
  bulkDiscount25Plus: number; // percentage e.g. 15
  bulkDiscount50Plus: number; // percentage e.g. 20
  currencySymbol: string;
}
