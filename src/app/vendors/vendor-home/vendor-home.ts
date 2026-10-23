import { Component, OnInit, WritableSignal, signal } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatListModule} from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';

import { Vendor } from '../vendor';
import { VendorService } from '../vendor.service';
import { VendorDetails } from '../vendors-details/vendors-details';
import { VENDOR_DEFAULT } from '../../constants';

@Component({
  selector: 'app-vendor-home',
  imports: [MatCardModule, MatListModule, VendorDetails, MatIconModule, MatButtonModule],
  templateUrl: './vendor-home.html',
  styleUrl: './vendor-home.scss'
})
export class VendorHome implements OnInit {

  vendors: WritableSignal<Vendor[]> = signal<Vendor[]>([]);
  vendorInDetail: WritableSignal<Vendor> = signal<Vendor>(VENDOR_DEFAULT);
  isCreating: WritableSignal<boolean> = signal<boolean>(false);

  constructor(public vendorService: VendorService) {
  }

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.vendorService.getAll().subscribe({
      next: (payload: Vendor[]) => {
        console.log(payload);
        this.vendors.set(payload);
      },
      error: (e: Error) => console.error(e),
      complete: () => this.selectVendor(VENDOR_DEFAULT)
    });
  }

  /* vendor functions */

  startCreate(): void {
    this.isCreating.set(true);
    this.vendorInDetail.set(VENDOR_DEFAULT);
  }

  saveVendor(vendor: Vendor) {
    if (this.isCreating()) {
      this.createVendor(vendor);
    } else {
      this.updateVendor(vendor);
    }
  }

  createVendor(vendor: Vendor) {
    this.vendorService.create(vendor).subscribe({
      next: (payload: Vendor) => console.log(payload),
      error: (e: Error) => console.error(e),
      complete: () => this.refresh()
    });
  }

  updateVendor(vendor: Vendor) {
    this.vendorService.update(vendor).subscribe({
      next: (payload: Vendor) => {
        console.log(payload);
        this.vendorInDetail.set(payload);
      },
      error: (e: Error) => console.error(e),
      complete: () => this.refresh()
    });
  }

  deleteVendor(id: number) {
    this.vendorService.delete(id.toString()).subscribe({
      next: (payload: number) => console.log(`${payload} deleted`),
      error: (e: Error) => console.error(e),
      complete: () => this.refresh()
    });
  }

  selectVendor(vendor: Vendor) {
    this.isCreating.set(false);
    this.vendorInDetail.set(vendor);
  }

  hasVendorSelected(): boolean {
    return this.vendorInDetail().id > 0;
  }
}
