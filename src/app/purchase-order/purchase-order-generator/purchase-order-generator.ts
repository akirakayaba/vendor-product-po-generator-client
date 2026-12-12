import { Component, OnInit, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule, MatSelectChange } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';

import { Vendor } from '@app/vendors/vendor';
import { VendorService } from '@app/vendors/vendor.service';
import { Product } from '@app/product/product';
import { ProductService } from '@app/product/product.service';
import { PRODUCT_DEFAULT } from '@app/constants';
import { PurchaseOrder } from '@app/purchase-order/purchase-order';
import { PurchaseOrderLineItem } from '@app/purchase-order/purchase-order-line-item';
import { PurchaseOrderService } from '@app/purchase-order/purchase-order.service';

const TAX_RATE = 0.13;

@Component({
  selector: 'app-purchase-order-generator',
  imports: [
    ReactiveFormsModule, CurrencyPipe, MatCardModule, MatInputModule,
    MatButtonModule, MatSelectModule, MatFormFieldModule, MatTableModule
  ],
  templateUrl: './purchase-order-generator.html',
  styleUrl: './purchase-order-generator.scss'
})
export class PurchaseOrderGenerator implements OnInit {

  constructor(
    protected vendorService: VendorService,
    protected productService: ProductService,
    protected purchaseOrderService: PurchaseOrderService
  ) {}

  // Data
  vendors = signal<Vendor[]>([]);
  vendorProducts = signal<Product[]>([]);
  lineItems = signal<PurchaseOrderLineItem[]>([]); // rows of the "Products In Purchase Order" table
  poCreatedMessage = signal<string>('');
  poCreatedId = signal<number>(0); // id of the last generated PO, used by the View PDF button

  tableColumns = ['productId', 'quantity', 'cost'];

  poForm = new FormGroup({
    vendorId: new FormControl<number | null>(null, Validators.required),
    productId: new FormControl<string | null>(null, Validators.required),
    quantity: new FormControl<number | null>(null, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]),
  });

  // The form values mirrored as signals (the app is zoneless, so signals keep the template in sync)
  selectedVendorId = toSignal(this.poForm.controls.vendorId.valueChanges, { initialValue: null });
  selectedProductId = toSignal(this.poForm.controls.productId.valueChanges, { initialValue: null });
  enteredQuantity = toSignal(this.poForm.controls.quantity.valueChanges, { initialValue: null });

  canUpdate = computed(() => {
    const q = this.enteredQuantity();
    return this.selectedProductId() != null && q != null && Number.isInteger(Number(q)) && Number(q) >= 0;
  });

  // Totals
  subtotal = computed(() =>
    this.lineItems().reduce((sum, item) => sum + this.lineCost(item), 0));
  tax = computed(() => this.subtotal() * TAX_RATE);
  total = computed(() => this.subtotal() + this.tax());

  ngOnInit(): void {
    this.vendorService.getAll().subscribe({
      next: (payload: Vendor[]) => this.vendors.set(payload),
      error: e => console.log(e)
    });
  }

  // Cost of ONE unit of the product, looked up from the loaded list of the vendor's products
  costOfProduct(productId: string): number {
    const product = this.vendorProducts().find(p => p.ID == productId) ?? PRODUCT_DEFAULT;
    return product.cost;
  }

  // Cost of the whole table row (unit cost x quantity)
  lineCost(item: PurchaseOrderLineItem): number {
    return this.costOfProduct(item.productId) * item.quantity;
  }

  onVendorSelectionChange(selection: MatSelectChange) {
    // New vendor => "reset" the component so a PO never mixes products of different vendors
    this.resetOrder();
    this.poCreatedMessage.set('');

    this.productService.getAllByVendorId(selection.value).subscribe({
      next: (payload: Product[]) => this.vendorProducts.set(payload),
      error: e => console.log(e)
    });
  }

  onProductSelectionChange(selection: MatSelectChange) {
    // If the product is already in the PO, show its current quantity so it can be changed / set to 0
    const existing = this.lineItems().find(item => item.productId == selection.value);
    this.poForm.controls.quantity.setValue(existing ? existing.quantity : null);
    this.poForm.controls.quantity.markAsUntouched();
  }

  updatePurchaseOrder() {
    const productId = this.selectedProductId();
    const quantity = Number(this.enteredQuantity());
    if (productId == null || !this.canUpdate()) {
      return;
    }

    if (quantity === 0) {
      // Quantity 0 removes the product from the table
      this.lineItems.update(items => items.filter(item => item.productId != productId));
      return;
    }

    const exists = this.lineItems().some(item => item.productId == productId);
    if (exists) {
      this.lineItems.update(items =>
        items.map(item => item.productId == productId ? { ...item, quantity } : item));
    } else {
      this.lineItems.update(items => [...items, { id: 0, poId: 0, productId, quantity }]);
    }
  }

  completePurchaseOrder() {
    const po: PurchaseOrder = {
      id: 0,
      vendorId: Number(this.selectedVendorId()),
      items: this.lineItems().map(item => ({ id: 0, poId: 0, productId: item.productId, quantity: item.quantity })),
      date: ''
    };

    this.purchaseOrderService.create(po).subscribe({
      next: (payload: PurchaseOrder) => {
        // the server may send the key as "id" or "ID" depending on Jackson's naming
        const poId = payload.id ?? (payload as any).ID;
        this.resetAll();
        this.poCreatedMessage.set(`PO #${poId} created at ${payload.date}`);
        this.poCreatedId.set(poId);
      },
      error: e => console.log(e)
    });
  }

  viewPDF() {
    window.open(`${this.purchaseOrderService.apiURL()}/po/pdf/${this.poCreatedId()}`);
  }

  // Clears the selected product, quantity and table (keeps the vendor)
  private resetOrder() {
    this.poForm.controls.productId.reset();
    this.poForm.controls.quantity.reset();
    this.vendorProducts.set([]);
    this.lineItems.set([]);
  }

  // Clears everything, including the vendor
  private resetAll() {
    this.poForm.reset();
    this.vendorProducts.set([]);
    this.lineItems.set([]);
  }
}
