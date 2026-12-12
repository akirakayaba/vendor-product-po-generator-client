import { PurchaseOrderLineItem } from "./purchase-order-line-item";

export interface PurchaseOrder {
  id: number,
  vendorId: number,
  items: PurchaseOrderLineItem[],
  date: string
}

// The server entity field is "ID" in Java; depending on Jackson's naming the JSON key can be "id" or "ID"
// (the generator already handles this). One helper so the viewer components never depend on it.
export function purchaseOrderId(po: PurchaseOrder): number {
  return po.id ?? (po as any).ID ?? 0;
}
