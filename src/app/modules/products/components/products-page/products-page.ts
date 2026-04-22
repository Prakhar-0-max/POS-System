import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ProductService } from '../../../../core/services/product';
import { CartService } from '../../../../core/services/cart';
import { Product } from '../../../../core/models/product.model';
import { ToastService } from '../../../../core/services/toast';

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

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    // Fetch from backend strictly
    this.fetchProducts();
  }

  fetchProducts() {
    this.productService.getProducts().subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          console.log('Products fetched from API:', data);
          this.handleData(data);
        } else {
          this.handleData([]); // Support empty states properly
        }
      },
      error: (e) => {
        console.error('API failed to fetch products.', e);
        this.handleData([]);
      }
    });
  }

  handleData(data: Product[]) {
    this.products = data;
    const cats = data.map(p => p.category);
    this.categories = ['All', ...Array.from(new Set(cats))];
    this.selectedCategory = 'All';
    this.filterProducts();
    this.cdr.detectChanges(); // Explicitly force angular to update UI with API state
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
    if (!this.productForm.name || !this.productForm.price || !this.productForm.stock || !this.productForm.category) {
      this.toastService.showWarning('Please fill out all required fields.', 'Validation Error');
      return;
    }

    if (this.editingProduct) {
      const updatedProduct = { ...this.editingProduct, ...this.productForm };
      this.productService.updateProduct(updatedProduct).subscribe({
        next: () => {
          this.toastService.showInfo(`Product "${updatedProduct.name}" was updated.`, 'Product Updated');
          this.fetchProducts();
          this.closeModal();
        },
        error: (err) => this.toastService.showError('Failed to update product: ' + err.message)
      });
    } else {
      const newProduct = { ...this.productForm, id: undefined as any }; // Let backend generate ID
      this.productService.addProduct(newProduct).subscribe({
        next: (product) => {
          this.toastService.showSuccess(`Product "${product.name}" added successfully.`, 'Product Added');
          this.fetchProducts();
          this.closeModal();
        },
        error: (err) => this.toastService.showError('Failed to add product: ' + err.message)
      });
    }
  }

  deleteProduct(id: string | number) {
    const productToDelete = this.products.find(p => p.id === id);
    this.productService.deleteProduct(id).subscribe(success => {
      if (success) {
        this.products = this.products.filter(p => p.id !== id);
        this.filterProducts();
        
        if (productToDelete) {
           this.toastService.showWarning(`Product "${productToDelete.name}" deleted.`, 'Product Deleted');
        }
      } else {
        this.toastService.showError('Failed to delete product.');
      }
    });
  }
}
