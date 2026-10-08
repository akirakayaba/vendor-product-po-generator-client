import { Component, InputSignal, OnInit, input, output } from '@angular/core';
import { FormControl, ReactiveFormsModule, FormGroup, Validators } from '@angular/forms';
import { ValidatePhone } from '../../validators/phone.validator';
import { ValidatePostalCode } from '../../validators/postal-code.validator';
import { MatLabel, MatFormField } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

import { Vendor } from '../vendor';
import { VENDOR_DEFAULT } from '../../constants';

@Component({
  selector: 'app-vendor-details',
  imports: [
    ReactiveFormsModule,
    MatLabel,
    MatFormField,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatOptionModule,
  ],
  templateUrl: './vendors-details.html',
  styleUrl: './vendors-details.scss'
})
export class VendorDetails implements OnInit {

  vendor: InputSignal<Vendor> = input<Vendor>(VENDOR_DEFAULT);

  deleted = output<number>();
  saved = output<Vendor>();
  closed = output<void>();

  vendorForm: FormGroup = new FormGroup({
    id: new FormControl(),
    name: new FormControl('', Validators.compose([Validators.required])),
    address: new FormControl('', Validators.compose([Validators.required])),
    city: new FormControl('', Validators.compose([Validators.required])),
    province: new FormControl('', Validators.compose([Validators.required])),
    postalCode: new FormControl('', Validators.compose([Validators.required, ValidatePostalCode])),
    phone: new FormControl('', Validators.compose([Validators.required, ValidatePhone])),
    email: new FormControl('', Validators.compose([Validators.required, Validators.email])),
    type: new FormControl('', Validators.compose([Validators.required])),
  });

  ngOnInit(): void {
    this.vendorForm.setValue({
      id: this.vendor().id,
      name: this.vendor().name,
      address: this.vendor().address,
      city: this.vendor().city,
      province: this.vendor().province,
      postalCode: this.vendor().postalCode,
      phone: this.vendor().phone,
      email: this.vendor().email,
      type: this.vendor().type,
    });
  }
}
