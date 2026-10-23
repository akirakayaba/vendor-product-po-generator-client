import { Component, OnInit, signal } from '@angular/core';

import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';

import { Vendor } from '@app/vendors/vendor';
import { VendorService } from '@app/vendors/vendor.service';

import { Product } from '@app/product/product';
import { ProductService } from '@app/product/product.service';
import { PRODUCT_DEFAULT } from '@app/constants';
import { ProductDetails } from '../product-details/product-details';

@Component({
  selector: 'app-product-home',
  imports: [CommonModule, MatCardModule, MatTableModule, MatIconModule,
    MatTooltipModule, ProductDetails],
  templateUrl: './product-home.html',
  styleUrl: './product-home.scss'
})

export class ProductHome implements OnInit {
  constructor(public productService: ProductService, public vendorService: VendorService) {
  }

  tableColumns: string[] = ['id', 'name', 'vendorId', 'cost', 'msrp', 'qoh'];

  // Data
  productsTable = new MatTableDataSource<Product>();
  vendors = signal<Vendor[]>([]);

  productInDetail = signal<Product>(PRODUCT_DEFAULT);
  newProduct = signal<boolean>(false);

  ngOnInit(): void {
    this.refresh();
  }

  loadProducts() {
    this.productService.getAll().subscribe({
      next: (payload: Product[]) => {
        this.productsTable.data = payload;
      },
      error: e => console.log(e)
    });
  }

  loadVendors() {
    this.vendorService.getAll().subscribe({
      next: (payload: Vendor[]) => this.vendors.set(payload),
      error: e => console.log(e)
    });
  }

  refresh() {
    this.loadProducts();
    this.loadVendors();
    this.productInDetail.set(PRODUCT_DEFAULT);
    this.newProduct.set(false);
  }

  vendorOfId(vendorId: number) {
    return this.vendors().find(v => v.id == vendorId);
  }

   productIds() : String[] {
    return this.productsTable.data.map(product => product.ID);
  }

  selectProduct(product: Product) {
    this.productInDetail.set(product);
    this.newProduct.set(false);
  }

  hasSelectedProduct() {
    return this.productInDetail().ID !== '' || this.newProduct();
  }

  addNewProduct() {
    this.productInDetail.set(PRODUCT_DEFAULT);
    this.newProduct.set(true);
  }

  saveProduct(product: Product) {
    this.newProduct() ? this.createProduct(product) : this.updateProduct(product);
  }

  updateProduct(product: Product) {
    this.productService.update(product).subscribe({
      next: (payload: Product) => console.log(payload),
      error: (e: Error) => console.error(e),
      complete: () => this.refresh()
    });
  }

  createProduct(product: Product) {
    this.productService.create(product).subscribe({
      next: (payload: Product) => console.log(payload),
      error: (e: Error) => console.error(e),
      complete: () => this.refresh()
    });
  }

  deleteProduct(id: string) {
    this.productService.delete(id).subscribe({
      next: (payload: number) => console.log(`${payload} deleted`),
      error: (e: Error) => console.error(e),
      complete: () => this.refresh()
    });
  }
}
