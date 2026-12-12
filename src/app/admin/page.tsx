"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Download,
  Eye,
  Lock,
  Package,
  Palette,
  RefreshCw,
  Settings,
  ShoppingCart,
  TrendingUp,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useDesignerStore } from "@/store/useDesignerStore";
import { OrderRecord, OrderStatus } from "@/types/designer";

type AdminTab = "orders" | "pricing" | "colors";

const STATUS_BADGES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-300",
  confirmed: "bg-blue-100 text-blue-800 border-blue-300",
  printing: "bg-purple-100 text-purple-800 border-purple-300",
  shipped: "bg-indigo-100 text-indigo-800 border-indigo-300",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-300",
  cancelled: "bg-red-100 text-red-800 border-red-300",
};

export default function AdminDashboardPage() {
  const {
    products,
    updateProductConfig,
    colors,
    toggleColorEnabled,
    pricing,
    setPricing,
  } = useDesignerStore();

  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [dataSource, setDataSource] = useState<string>("local");
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  const expectedPasscode =
    process.env.NEXT_PUBLIC_ADMIN_PASSCODE || "teepresso2026";

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      setOrders(data.orders ?? []);
      setDataSource(data.source ?? "local");
    } catch {
      // Ignore fetch errors
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    if (!unlocked) return;
    let cancelled = false;
    fetch("/api/orders", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setOrders(data.orders ?? []);
        setDataSource(data.source ?? "local");
      })
      .catch(() => {
        // Ignore fetch errors
      });
    return () => {
      cancelled = true;
    };
  }, [unlocked]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === expectedPasscode) {
      setUnlocked(true);
      setAuthError(null);
    } else {
      setAuthError("Incorrect admin passcode.");
    }
  };

  const handleStatusChange = async (id: string, orderStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, orderStatus } : o))
    );
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, orderStatus }),
    });
  };

  const downloadDataUrl = (url: string, filename: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  };

  const totalRevenue = orders
    .filter((o) => o.orderStatus !== "cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingCount = orders.filter((o) => o.orderStatus === "pending").length;
  const totalUnits = orders
    .filter((o) => o.orderStatus !== "cancelled")
    .reduce((sum, o) => sum + o.quantity, 0);

  if (!unlocked) {
    return (
      <div className="min-h-screen flex flex-col bg-[#EFE3CE]">
        <Navbar />
        <main className="flex-1 flex items-center justify-center p-4">
          <form
            onSubmit={handleUnlock}
            className="panel max-w-md w-full p-7 space-y-4 shadow-md"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#EFE3CE] text-[#5A3421] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h1 className="text-xl font-bold text-[#5A3421]">
                TEEPRESSO Admin Portal
              </h1>
              <p className="text-xs text-[#29231F]/70 mt-1">
                Enter your admin passcode to manage orders, print files, and
                pricing. (Default: <code>teepresso2026</code>)
              </p>
            </div>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Admin passcode"
              className="w-full rounded-xl border border-[#D9CBB8] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#5A3421]"
            />
            {authError && (
              <div className="text-xs text-red-600 font-medium">{authError}</div>
            )}
            <button type="submit" className="brand-button w-full text-sm">
              Unlock Dashboard
            </button>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#EFE3CE]">
      <Navbar />

      <main className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-8 space-y-6 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#5A3421]">
              TEEPRESSO Admin Dashboard
            </h1>
            <p className="text-xs text-[#29231F]/70">
              Storage mode:{" "}
              <strong className="uppercase text-[#5A3421]">{dataSource}</strong>{" "}
              • Manage orders, designs, pricing &amp; colours
            </p>
          </div>
          <button
            type="button"
            onClick={fetchOrders}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#D9CBB8] text-xs font-semibold text-[#5A3421] hover:border-[#5A3421]"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingOrders ? "animate-spin" : ""}`}
            />
            Refresh Orders
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="panel p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFE3CE] text-[#5A3421] flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-[#29231F]/70">Total Orders</div>
              <div className="text-xl font-bold text-[#5A3421]">
                {orders.length}
              </div>
            </div>
          </div>
          <div className="panel p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFE3CE] text-[#5A3421] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-[#29231F]/70">Total Revenue</div>
              <div className="text-xl font-bold text-[#5A3421]">
                {pricing.currencySymbol}
                {totalRevenue.toLocaleString("en-IN")}
              </div>
            </div>
          </div>
          <div className="panel p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-[#29231F]/70">Pending Orders</div>
              <div className="text-xl font-bold text-[#5A3421]">
                {pendingCount}
              </div>
            </div>
          </div>
          <div className="panel p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFE3CE] text-[#5A3421] flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-[#29231F]/70">Total T-Shirts</div>
              <div className="text-xl font-bold text-[#5A3421]">
                {totalUnits}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border ${
              activeTab === "orders"
                ? "bg-[#5A3421] text-[#EFE3CE] border-[#5A3421]"
                : "bg-white text-[#29231F] border-[#D9CBB8]"
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("pricing")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border ${
              activeTab === "pricing"
                ? "bg-[#5A3421] text-[#EFE3CE] border-[#5A3421]"
                : "bg-white text-[#29231F] border-[#D9CBB8]"
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Products &amp; Pricing
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("colors")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border ${
              activeTab === "colors"
                ? "bg-[#5A3421] text-[#EFE3CE] border-[#5A3421]"
                : "bg-white text-[#29231F] border-[#D9CBB8]"
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            30 Fabric Colours
          </button>
        </div>

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="panel overflow-hidden">
            {orders.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#29231F]/70">
                No orders yet. Create a custom design in the Studio and submit a
                test order!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8F4EC] border-b border-[#D9CBB8] text-[#5A3421] uppercase">
                    <tr>
                      <th className="px-4 py-3">Order #</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Garment</th>
                      <th className="px-4 py-3">Qty / Size</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Artwork</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9CBB8]">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#F8F4EC]/60">
                        <td className="px-4 py-3 font-bold text-[#5A3421]">
                          {order.orderNumber}
                          <div className="text-[10px] font-normal text-[#29231F]/60">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold">
                            {order.customerName}
                          </div>
                          <div className="text-[#29231F]/70">{order.phone}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold">
                            {order.productName}
                          </div>
                          <div className="inline-flex items-center gap-1.5 text-[#29231F]/75">
                            <span
                              className="w-3 h-3 rounded-full border border-[#D9CBB8]"
                              style={{ backgroundColor: order.colorHex }}
                            />
                            {order.colorName} • {order.printOption}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          {order.quantity} × {order.size}
                        </td>
                        <td className="px-4 py-3 font-bold text-[#5A3421]">
                          {order.totalAmount > 0
                            ? `${pricing.currencySymbol}${order.totalAmount.toLocaleString("en-IN")}`
                            : "—"}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={order.orderStatus}
                            onChange={(e) =>
                              void handleStatusChange(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                              STATUS_BADGES[order.orderStatus]
                            }`}
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="printing">Printing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#5A3421] text-[#EFE3CE] text-[11px] font-semibold"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect &amp; Download
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* PRICING TAB */}
        {activeTab === "pricing" && (
          <div className="grid md:grid-cols-2 gap-6">
            {products.map((prod) => (
              <div key={prod.id} className="panel p-5 space-y-4">
                <h3 className="font-bold text-base text-[#5A3421]">
                  {prod.name}
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold mb-1">
                      Base Shirt Price ({pricing.currencySymbol})
                    </label>
                    <input
                      type="number"
                      value={prod.basePrice}
                      onChange={(e) =>
                        updateProductConfig(prod.type, {
                          basePrice: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-[#D9CBB8] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Front Print Price ({pricing.currencySymbol})
                    </label>
                    <input
                      type="number"
                      value={prod.frontPrintPrice}
                      onChange={(e) =>
                        updateProductConfig(prod.type, {
                          frontPrintPrice: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-[#D9CBB8] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Back Print Price ({pricing.currencySymbol})
                    </label>
                    <input
                      type="number"
                      value={prod.backPrintPrice}
                      onChange={(e) =>
                        updateProductConfig(prod.type, {
                          backPrintPrice: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-[#D9CBB8] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      Both-Side Discount ({pricing.currencySymbol})
                    </label>
                    <input
                      type="number"
                      value={prod.bothPrintDiscount}
                      onChange={(e) =>
                        updateProductConfig(prod.type, {
                          bothPrintDiscount: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-[#D9CBB8] px-3 py-2"
                    />
                  </div>
                </div>
              </div>
            ))}

            <div className="panel p-5 space-y-4 md:col-span-2">
              <h3 className="font-bold text-base text-[#5A3421]">
                Bulk Order Discounts (%)
              </h3>
              <div className="grid sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">
                    10+ Shirts Discount (%)
                  </label>
                  <input
                    type="number"
                    value={pricing.bulkDiscount10Plus}
                    onChange={(e) =>
                      setPricing({ bulkDiscount10Plus: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-[#D9CBB8] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    25+ Shirts Discount (%)
                  </label>
                  <input
                    type="number"
                    value={pricing.bulkDiscount25Plus}
                    onChange={(e) =>
                      setPricing({ bulkDiscount25Plus: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-[#D9CBB8] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    50+ Shirts Discount (%)
                  </label>
                  <input
                    type="number"
                    value={pricing.bulkDiscount50Plus}
                    onChange={(e) =>
                      setPricing({ bulkDiscount50Plus: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-[#D9CBB8] px-3 py-2"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* COLORS TAB */}
        {activeTab === "colors" && (
          <div className="panel p-5 space-y-4">
            <div>
              <h3 className="font-bold text-base text-[#5A3421]">
                Manage 30 Fabric Colours
              </h3>
              <p className="text-xs text-[#29231F]/70">
                Toggle colours on or off depending on current supplier stock.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {colors.map((c) => {
                const enabled = c.enabled !== false;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleColorEnabled(c.id)}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                      enabled
                        ? "bg-white border-[#D9CBB8]"
                        : "bg-gray-100 border-gray-200 opacity-50"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-6 h-6 rounded-full border border-[#D9CBB8] shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {c.name}
                        </div>
                        <div className="text-[10px] text-[#29231F]/60">
                          {c.hex}
                        </div>
                      </div>
                    </div>
                    {enabled && (
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Order Inspection Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#D9CBB8] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#D9CBB8] bg-[#F8F4EC]">
              <div>
                <h2 className="text-lg font-bold text-[#5A3421]">
                  Order {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-[#29231F]/70">
                  {selectedOrder.customerName} • {selectedOrder.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-lg hover:bg-[#EFE3CE] text-[#5A3421]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-[#F8F4EC] border border-[#D9CBB8] rounded-xl p-4 text-center space-y-2">
                  <div className="text-xs font-bold text-[#5A3421]">
                    FRONT PREVIEW
                  </div>
                  {selectedOrder.frontPreviewUrl ? (
                    <img
                      src={selectedOrder.frontPreviewUrl}
                      alt="Front"
                      className="h-52 mx-auto object-contain"
                    />
                  ) : (
                    <div className="h-52 flex items-center justify-center text-xs text-[#29231F]/50">
                      No preview
                    </div>
                  )}
                  {selectedOrder.frontPrintFileUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadDataUrl(
                          selectedOrder.frontPrintFileUrl!,
                          `${selectedOrder.orderNumber}-FRONT-PRINT.png`
                        )
                      }
                      className="brand-button text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Front Print File
                    </button>
                  )}
                </div>

                <div className="bg-[#F8F4EC] border border-[#D9CBB8] rounded-xl p-4 text-center space-y-2">
                  <div className="text-xs font-bold text-[#5A3421]">
                    BACK PREVIEW
                  </div>
                  {selectedOrder.backPreviewUrl ? (
                    <img
                      src={selectedOrder.backPreviewUrl}
                      alt="Back"
                      className="h-52 mx-auto object-contain"
                    />
                  ) : (
                    <div className="h-52 flex items-center justify-center text-xs text-[#29231F]/50">
                      No preview
                    </div>
                  )}
                  {selectedOrder.backPrintFileUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadDataUrl(
                          selectedOrder.backPrintFileUrl!,
                          `${selectedOrder.orderNumber}-BACK-PRINT.png`
                        )
                      }
                      className="brand-button text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Back Print File
                    </button>
                  )}
                </div>
              </div>

              {selectedOrder.shippingAddress && (
                <div className="text-xs bg-[#F8F4EC] p-3 rounded-xl border border-[#D9CBB8]">
                  <strong>Delivery Address:</strong>{" "}
                  {selectedOrder.shippingAddress}
                </div>
              )}
              {selectedOrder.notes && (
                <div className="text-xs bg-[#F8F4EC] p-3 rounded-xl border border-[#D9CBB8]">
                  <strong>Customer Notes:</strong> {selectedOrder.notes}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
