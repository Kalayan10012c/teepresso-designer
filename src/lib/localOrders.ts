import fs from "fs";
import path from "path";
import { OrderRecord, OrderStatus } from "@/types/designer";

const DATA_DIR = path.join(process.cwd(), ".data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export function readLocalOrders(): OrderRecord[] {
  try {
    ensureDataFile();
    const raw = fs.readFileSync(ORDERS_FILE, "utf-8");
    return JSON.parse(raw) as OrderRecord[];
  } catch {
    return [];
  }
}

export function saveLocalOrder(order: OrderRecord): OrderRecord {
  const orders = readLocalOrders();
  orders.unshift(order);
  ensureDataFile();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  return order;
}

export function updateLocalOrderStatus(
  id: string,
  status: OrderStatus
): OrderRecord | null {
  const orders = readLocalOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  orders[idx] = { ...orders[idx], orderStatus: status };
  ensureDataFile();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
  return orders[idx];
}
