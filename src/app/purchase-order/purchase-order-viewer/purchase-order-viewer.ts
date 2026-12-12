import { Component, signal } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

import { Vendor } from '@app/vendors/vendor';
import { VendorDropdown } from '@app/vendors/vendor-dropdown/vendor-dropdown';
import { Product } from '@app/product/product';
import { ProductService } from '@app/product/product.service';

import { PurchaseOrder, purchaseOrderId } from '../purchase-order';
import { PurchaseOrderDropdown } from '../purchase-order-dropdown/purchase-order-dropdown';
import { PurchaseOrderTable } from '../purchase-order-table/purchase-order-table';

import { PURCHASE_ORDER_DEFAULT } from '@app/constants';

@Component({
  selector: 'app-purchase-order-viewer',
  imports: [MatCardModule, MatButtonModule, VendorDropdown, PurchaseOrderDropdown, PurchaseOrderTable],
  templateUrl: './purchase-order-viewer.html',
  styleUrl: './purchase-order-viewer.scss'
})
export class PurchaseOrderViewer {

  constructor(protected productService: ProductService) {
  }

  vendorId = signal<number>(0);
  purchaseOrder = signal<PurchaseOrder>(PURCHASE_ORDER_DEFAULT);
  vendorProducts = signal<Product[]>([]);

  poId(po: PurchaseOrder): number {
    return purchaseOrderId(po);
  }

  vendorSelected(vendor: Vendor) {
    this.vendorId.set(vendor.id);
    this.purchaseOrder.set(PURCHASE_ORDER_DEFAULT);
    this.vendorProducts.set([]);

    // Load only the Products of this Vendor (name and cost for the table)
    this.productService.getAllByVendorId(vendor.id).subscribe({
      next: (payload: Product[]) => this.vendorProducts.set(payload),
      error: e => console.log(e),
    });
  }

  purchaseOrderSelected(purchaseOrder: PurchaseOrder) {
    this.purchaseOrder.set(purchaseOrder);
  }

  viewPDF() {
    window.open(`${this.productService.apiURL()}/po/pdf/${this.poId(this.purchaseOrder())}`);
  }
}
