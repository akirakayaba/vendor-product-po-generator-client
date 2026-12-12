import { Component, OnChanges, signal, input, output } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatLabel } from '@angular/material/form-field';

import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';

import { PurchaseOrder, purchaseOrderId } from '../purchase-order';
import { PurchaseOrderService } from '../purchase-order.service';

@Component({
  selector: 'app-purchase-order-dropdown',
  imports: [MatCardModule, ReactiveFormsModule, MatLabel, MatSelectModule, MatOptionModule],
  templateUrl: './purchase-order-dropdown.html',
  styleUrl: './purchase-order-dropdown.scss'
})
export class PurchaseOrderDropdown implements OnChanges {

  constructor(protected purchaseOrderService: PurchaseOrderService) { }

  vendorId = input<number>(0);
  purchaseOrders = signal<PurchaseOrder[]>([]);
  selected = output<PurchaseOrder>();

  formGroup = new FormGroup({
    purchaseOrder: new FormControl()
  });

  ngOnChanges() {
    this.formGroup.reset();
    this.loadPurchaseOrders();
  }

  loadPurchaseOrders() {
    this.purchaseOrderService.getAllByVendorId(this.vendorId()).subscribe({
      next: (payload: PurchaseOrder[]) => this.purchaseOrders.set(payload),
      error: e => console.log(e)
    });
  }

  purchaseOrderSelected(selection: MatSelectChange) {
    this.selected.emit(selection.value);
  }

  poId(po: PurchaseOrder): number {
    return purchaseOrderId(po);
  }
}
