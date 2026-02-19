import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

export interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {

  private apiUrl = 'https://localhost:7164/api/Products';
  private orderApiUrl = 'https://localhost:7164/api/Orders';

  products: Product[] = [];

  customerName: string = '';

  // Create Product Modal
  isModalOpen = false;
  newProduct: Product = { id: 0, name: '', price: 0, quantity: 0 };

  // Order Modal
  isOrderModalOpen = false;
  selectedProduct!: Product;
  orderQuantity: number = 1;
  total: number = 0;

  ngOnInit() {
    this.loadProducts();
  }


  // LOAD PRODUCTS

  async loadProducts() {
    try {
      const response = await fetch(this.apiUrl);

      if (!response.ok) {
        throw new Error('Failed to load products');
      }

      this.products = await response.json();
    } catch (error) {
      console.error(error);
    }
  }


  openModal() {
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.newProduct = { id: 0, name: '', price: 0, quantity: 0 };
  }

  async saveProduct() {
    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.newProduct)
      });

      if (!response.ok) {
        throw new Error('Failed to create product');
      }

      this.closeModal();
      this.loadProducts();
    } catch (error) {
      console.error(error);
    }
  }

  openOrderModal(product: Product) {
    this.selectedProduct = product;
    this.orderQuantity = 1;
    this.total = product.price;
    this.isOrderModalOpen = true;
  }

  closeOrderModal() {
    this.isOrderModalOpen = false;
  }

  updateTotal() {
    this.total = this.orderQuantity * this.selectedProduct.price;
  }

  async submitOrder() {

    if (!this.customerName || this.orderQuantity <= 0) {
      alert("Please enter valid data");
      return;
    }

    const orderRequest = {
      customerName: this.customerName,
      items: [
        {
          productId: this.selectedProduct.id,
          quantity: this.orderQuantity
        }
      ]
    };

    try {
      const response = await fetch(this.orderApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderRequest)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      alert('Order placed successfully');

      this.closeOrderModal();
      this.loadProducts(); // refresh stock

    } catch (error: any) {
      alert(error.message);
    }
  }
}
