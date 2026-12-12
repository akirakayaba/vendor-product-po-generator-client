import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';

import { Product } from '@app/product/product';
import { PRODUCT_DEFAULT } from '@app/constants';
import { PurchaseOrderLineItem } from '../purchase-order-line-item';

const TAX_RATE = 0.13; // same rate as the PurchaseOrderGenerator

@Component({
  selector: 'app-purchase-order-table',
  imports: [CurrencyPipe, MatCardModule, MatTableModule],
  templateUrl: './purchase-order-table.html',
  styleUrl: './purchase-order-table.scss'
})
export class PurchaseOrderTable {

  tableColumns = ['productId', 'name', 'quantity', 'cost'];

  // Products of the PO's vendor (for name and cost) and the line items of the selected PO
  purchaseOrderProducts = input<Product[]>([]);
  purchaseOrderLineItems = input<PurchaseOrderLineItem[]>([]);

  productOf(productId: string): Product {
    return this.purchaseOrderProducts().find(p => p.ID == productId) ?? PRODUCT_DEFAULT;
  }

  // Cost of the whole row (unit cost x quantity)
  lineCost(item: PurchaseOrderLineItem): number {
    return this.productOf(item.productId).cost * item.quantity;
  }

  subtotal(): number {
    return this.purchaseOrderLineItems().reduce((sum, item) => sum + this.lineCost(item), 0);
  }

  tax(): number {
    return this.subtotal() * TAX_RATE;
  }

  total(): number {
    return this.subtotal() + this.tax();
  }
}
