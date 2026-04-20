import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../../../core/services/product';
import { CartService } from '../../../../core/services/cart';
import { Product } from '../../../../core/models/product.model';

@Component({
  selector: 'app-products-page',
  templateUrl: './products-page.html',
  styleUrls: ['./products-page.css'],
  standalone: false
})
export class ProductsPage implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  paginatedProductsList: Product[] = [];
  categories: string[] = [];
  
  searchTerm: string = '';
  selectedCategory: string = 'All';

  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 6;
  totalPages: number = 1;

  constructor(
    private productService: ProductService,
    private cartService: CartService
  ) {}

  // Failsafe Mock Products directly in code
  mockProducts: Product[] = [
    { id: 1, name: 'Espresso', description: 'Rich espresso shot', price: 99, category: 'Coffee', stock: 44, image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=500&q=80' },
    { id: 2, name: 'Cappuccino', description: 'Classic cappuccino', price: 149, category: 'Coffee', stock: 31, image: 'https://images.unsplash.com/photo-1534040385115-33dcb3acba5b?w=500&q=80' },
    { id: 3, name: 'Portafilter', description: 'Fresh coffee', price: 299, category: 'Coffee', stock: 28, image: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=500&q=80' },
    { id: 4, name: 'Cold Brew', description: 'Chilled cold brew', price: 139, category: 'Cold Drinks', stock: 15, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=500&q=80' },
    { id: 5, name: 'Matcha Latte', description: 'Matcha Green Tea', price: 199, category: 'Tea', stock: 6, image: 'https://images.unsplash.com/photo-1536281140929-e8bf6cd36274?w=500&q=80' },
    { id: 6, name: 'Croissant', description: 'Buttery flaky pastry', price: 99, category: 'Pastry', stock: 50, image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500&q=80' },
    { id: 7, name: 'Blueberry Muffin', description: 'Fresh muffin', price: 149, category: 'Pastry', stock: 24, image: 'https://images.unsplash.com/photo-1525423235703-6c285d74010e?w=500&q=80' },
    { id: 8, name: 'Avocado Toast', description: 'Healthy avocado toast', price: 249, category: 'Food', stock: 10, image: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=500&q=80' }
  ];

  ngOnInit(): void {
    // 1. Instantly load static code data so it NEVER shows blank/disappears
    this.handleData(this.mockProducts);

    // 2. Fetch from backend and overwrite if successful
    this.productService.getProducts().subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.handleData(data);
        }
      },
      error: (e) => {
        console.error('API failed, keeping hardcoded fallback products.', e);
      }
    });
  }

  handleData(data: Product[]) {
    this.products = data;
    const cats = data.map(p => p.category);
    this.categories = ['All', ...Array.from(new Set(cats))];
    this.selectedCategory = 'All';
    this.filterProducts();
  }

  filterProducts() {
    let filtered = this.products || [];

    let cat = this.selectedCategory;
    if (typeof cat !== 'string' || cat === 'undefined' || cat === 'null' || !cat.trim()) {
       cat = 'All';
    }

    if (cat !== 'All') {
      filtered = filtered.filter(p => p.category === cat);
    }

    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(p => 
        (p.name && p.name.toLowerCase().includes(term)) || 
        (p.description && p.description.toLowerCase().includes(term))
      );
    }

    this.filteredProducts = filtered;
    this.totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage) || 1;
    if(this.currentPage < 1 || isNaN(this.currentPage) || this.currentPage > this.totalPages) {
        this.currentPage = 1;
    }

    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    this.paginatedProductsList = this.filteredProducts.slice(startIndex, startIndex + this.itemsPerPage);

    // Ultimate brute force fallback for render fails
    if (this.paginatedProductsList.length === 0 && this.products && this.products.length > 0 && (!this.searchTerm || this.searchTerm.trim() === '')) {
       this.paginatedProductsList = this.products.slice(0, this.itemsPerPage);
    }
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.filterProducts();
    }
  }

  getPagesArray(): number[] {
    return Array(this.totalPages).fill(0).map((x, i) => i + 1);
  }

  addToCart(product: Product) {
    this.cartService.addToCart(product, 1);
  }

  // CRUD UI State
  isModalOpen: boolean = false;
  editingProduct: Product | null = null;
  productForm = {
    name: '',
    description: '',
    price: 0,
    category: '',
    stock: 0,
    image: ''
  };

  openAddModal() {
    this.editingProduct = null;
    this.productForm = { name: '', description: '', price: 0, category: 'General', stock: 1, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=200' };
    this.isModalOpen = true;
  }

  openEditModal(product: Product) {
    this.editingProduct = product;
    this.productForm = { ...product };
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }

  saveProduct() {
    if (this.editingProduct) {
      const updatedProduct = { ...this.editingProduct, ...this.productForm };
      this.productService.updateProduct(updatedProduct).subscribe(() => {
        const index = this.products.findIndex(p => p.id === updatedProduct.id);
        if (index > -1) this.products[index] = updatedProduct;
        this.filterProducts();
        this.closeModal();
      });
    } else {
      const newProduct = { ...this.productForm, id: 0 as any };
      this.productService.addProduct(newProduct).subscribe(product => {
        this.products.push(product);
        this.productService.getCategories().subscribe(cats => this.categories = cats);
        this.filterProducts();
        this.closeModal();
      });
    }
  }

  deleteProduct(id: string | number) {
    this.productService.deleteProduct(id).subscribe(success => {
      if (success) {
        this.products = this.products.filter(p => p.id !== id);
        this.filterProducts();
      }
    });
  }
}
