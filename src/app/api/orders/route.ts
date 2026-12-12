import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  readLocalOrders,
  saveLocalOrder,
  updateLocalOrderStatus,
} from "@/lib/localOrders";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { OrderRecord, OrderStatus } from "@/types/designer";

const createOrderSchema = z.object({
  customerName: z.string().min(2, "Customer name is required"),
  phone: z.string().min(6, "Valid phone number is required"),
  email: z.string().email().optional().or(z.literal("")),
  shippingAddress: z.string().optional(),
  notes: z.string().optional(),
  productType: z.enum(["round-neck", "polo"]),
  productName: z.string().min(1),
  colorName: z.string().min(1),
  colorHex: z.string().min(4),
  size: z.enum(["XS", "S", "M", "L", "XL", "XXL"]),
  quantity: z.number().int().min(1),
  printOption: z.enum(["front", "back", "both"]),
  unitPrice: z.number().min(0),
  totalAmount: z.number().min(0),
  frontPreviewUrl: z.string().optional(),
  backPreviewUrl: z.string().optional(),
  frontPrintFileUrl: z.string().optional(),
  backPrintFileUrl: z.string().optional(),
  designData: z.object({
    front: z.array(z.any()),
    back: z.array(z.any()),
  }),
});

const patchOrderSchema = z.object({
  id: z.string().min(1),
  orderStatus: z.enum([
    "pending",
    "confirmed",
    "printing",
    "shipped",
    "delivered",
    "cancelled",
  ]),
});

export async function GET() {
  const supabase = createSupabaseServerClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const mapped: OrderRecord[] = data.map((row) => {
          const item = row.order_items?.[0];
          return {
            id: row.id,
            orderNumber: row.order_number,
            customerName: row.customer_name,
            phone: row.phone,
            email: row.email ?? undefined,
            shippingAddress: row.shipping_address ?? undefined,
            notes: row.notes ?? undefined,
            productType: item?.product_name?.toLowerCase().includes("polo")
              ? "polo"
              : "round-neck",
            productName: item?.product_name ?? "TEEPRESSO Custom Tee",
            colorName: item?.color_name ?? "White",
            colorHex: item?.color_hex ?? "#F8F8F5",
            size: item?.size_name ?? "M",
            quantity: item?.quantity ?? 1,
            printOption: item?.print_side ?? "front",
            unitPrice: Number(item?.unit_price ?? row.total_amount),
            totalAmount: Number(row.total_amount),
            orderStatus: row.order_status as OrderStatus,
            frontPreviewUrl: row.front_preview_url ?? undefined,
            backPreviewUrl: row.back_preview_url ?? undefined,
            frontPrintFileUrl: row.front_print_file_url ?? undefined,
            backPrintFileUrl: row.back_print_file_url ?? undefined,
            designData: row.design_data ?? { front: [], back: [] },
            createdAt: row.created_at,
          };
        });
        return NextResponse.json({ orders: mapped, source: "supabase" });
      }
    } catch {
      // Fall back to local store if Supabase table isn't initialized yet
    }
  }

  const orders = readLocalOrders();
  return NextResponse.json({ orders, source: "local" });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid order details",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const orderNumber = `TP-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const newOrder: OrderRecord = {
      id: crypto.randomUUID(),
      orderNumber,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email || undefined,
      shippingAddress: input.shippingAddress || undefined,
      notes: input.notes || undefined,
      productType: input.productType,
      productName: input.productName,
      colorName: input.colorName,
      colorHex: input.colorHex,
      size: input.size,
      quantity: input.quantity,
      printOption: input.printOption,
      unitPrice: input.unitPrice,
      totalAmount: input.totalAmount,
      orderStatus: "pending",
      frontPreviewUrl: input.frontPreviewUrl,
      backPreviewUrl: input.backPreviewUrl,
      frontPrintFileUrl: input.frontPrintFileUrl,
      backPrintFileUrl: input.backPrintFileUrl,
      designData: input.designData,
      createdAt: new Date().toISOString(),
    };

    const supabase = createSupabaseServerClient();
    if (supabase) {
      try {
        const { data: insertedOrder, error: orderErr } = await supabase
          .from("orders")
          .insert({
            order_number: orderNumber,
            customer_name: input.customerName,
            phone: input.phone,
            email: input.email || null,
            shipping_address: input.shippingAddress || null,
            notes: input.notes || null,
            total_amount: input.totalAmount,
            order_status: "pending",
            design_data: input.designData,
            front_preview_url: input.frontPreviewUrl ?? null,
            back_preview_url: input.backPreviewUrl ?? null,
            front_print_file_url: input.frontPrintFileUrl ?? null,
            back_print_file_url: input.backPrintFileUrl ?? null,
          })
          .select()
          .single();

        if (!orderErr && insertedOrder) {
          await supabase.from("order_items").insert({
            order_id: insertedOrder.id,
            product_name: input.productName,
            color_name: input.colorName,
            color_hex: input.colorHex,
            size_name: input.size,
            quantity: input.quantity,
            print_side: input.printOption,
            unit_price: input.unitPrice,
          });

          return NextResponse.json(
            {
              order: { ...newOrder, id: insertedOrder.id },
              source: "supabase",
            },
            { status: 201 }
          );
        }
      } catch {
        // Fall back to local store
      }
    }

    const saved = saveLocalOrder(newOrder);
    return NextResponse.json(
      { order: saved, source: "local" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to process order request" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = patchOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid status update payload" },
        { status: 400 }
      );
    }

    const { id, orderStatus } = parsed.data;
    const supabase = createSupabaseServerClient();

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from("orders")
          .update({ order_status: orderStatus })
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ order: data, source: "supabase" });
        }
      } catch {
        // Fall back to local
      }
    }

    const updated = updateLocalOrderStatus(id, orderStatus);
    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order: updated, source: "local" });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}
