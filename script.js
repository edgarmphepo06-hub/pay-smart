// Shop Management System JavaScript

// Data Storage
let products = JSON.parse(localStorage.getItem('shopProducts')) || [];
let tailors = JSON.parse(localStorage.getItem('shopTailors')) || [];
let nextProductId = parseInt(localStorage.getItem('nextProductId')) || 1001;
let nextTailorId = parseInt(localStorage.getItem('nextTailorId')) || 2001;

// DOM Elements
const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav-link');
const totalProductsEl = document.getElementById('total-products');
const totalTailorsEl = document.getElementById('total-tailors');
const activeIdsEl = document.getElementById('active-ids');
const productGrid = document.getElementById('product-grid');
const tailorGrid = document.getElementById('tailor-grid');
const productSearch = document.getElementById('product-search');
const tailorSearch = document.getElementById('tailor-search');
const salesProductGrid = document.getElementById('sales-product-grid');
const salesSearch = document.getElementById('sales-search');
const salesTailorSelect = document.getElementById('sales-tailor');
const cartItems = document.getElementById('cart-items');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartTax = document.getElementById('cart-tax');
const cartDiscount = document.getElementById('cart-discount');
const cartTotal = document.getElementById('cart-total');
const discountInput = document.getElementById('discount-input');
const paymentInput = document.getElementById('payment-input');
const changeDisplay = document.getElementById('change-display');

// Modals
const productModal = document.getElementById('product-modal');
const editProductModal = document.getElementById('edit-product-modal');
const tailorModal = document.getElementById('tailor-modal');
const idCardModal = document.getElementById('id-card-modal');

// Buttons
const addProductBtn = document.getElementById('add-product-btn');
const registerTailorBtn = document.getElementById('register-tailor-btn');
const clearDataBtn = document.getElementById('clear-data-btn');
const exportDataBtn = document.getElementById('export-data-btn');

// Forms
const productForm = document.getElementById('product-form');
const editProductForm = document.getElementById('edit-product-form');
const tailorForm = document.getElementById('tailor-form');

// Admin Elements
const adminProductsEl = document.getElementById('admin-products');
const adminTailorsEl = document.getElementById('admin-tailors');
const storageUsedEl = document.getElementById('storage-used');

// Event Listeners
document.addEventListener('DOMContentLoaded', init);
navLinks.forEach(link => link.addEventListener('click', switchSection));
addProductBtn.addEventListener('click', openProductModal);
registerTailorBtn.addEventListener('click', openTailorModal);
clearDataBtn.addEventListener('click', clearAllData);
exportDataBtn.addEventListener('click', exportData);

// Modal Close Events
document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal');
        modal.style.display = 'none';
    });
});

window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

// Form Submissions
productForm.addEventListener('submit', handleProductSubmit);
editProductForm.addEventListener('submit', handleEditProductSubmit);
tailorForm.addEventListener('submit', handleTailorSubmit);

// Search Events
productSearch.addEventListener('input', filterProducts);
tailorSearch.addEventListener('input', filterTailors);

// Cancel Buttons
document.getElementById('cancel-product').addEventListener('click', () => productModal.style.display = 'none');
document.getElementById('cancel-edit-product').addEventListener('click', () => editProductModal.style.display = 'none');
document.getElementById('cancel-tailor').addEventListener('click', () => tailorModal.style.display = 'none');

// ID Card Modal Events
document.getElementById('print-id-btn').addEventListener('click', printIDCard);
document.getElementById('download-id-btn').addEventListener('click', downloadIDCard);

// Photo Preview
document.getElementById('tailor-photo').addEventListener('change', previewPhoto);

// Initialization
function init() {
    renderDashboard();
    renderProducts();
    renderTailors();
    updateAdminStats();
    initSales();
}

// Sales/POS System
function initSales() {
    renderSalesProducts();
    populateTailorSelector();
    setupSalesEvents();
    loadCart();
}

function renderSalesProducts(filteredProducts = products) {
    salesProductGrid.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        salesProductGrid.innerHTML = '<div class="no-data">No products available</div>';
        return;
    }
    
    filteredProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'sales-product-card';
        productCard.innerHTML = `
            <div class="sales-product-info">
                <div>
                    <div class="sales-product-name">${product.name}</div>
                    <div class="sales-product-category">${product.category}</div>
                </div>
                <div class="sales-product-price">MWK ${product.price.toLocaleString()}</div>
            </div>
            <div class="sales-product-actions">
                <input type="number" class="qty-input" value="1" min="1" max="${product.quantity}">
                <button class="btn btn-primary add-to-cart" data-id="${product.id}">Add to Cart</button>
            </div>
        `;
        salesProductGrid.appendChild(productCard);
    });
    
    // Add event listeners for add to cart buttons
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => addToCart(e.target.getAttribute('data-id')));
    });
}

function populateTailorSelector() {
    salesTailorSelect.innerHTML = '<option value="">Select Tailor</option>';
    tailors.forEach(tailor => {
        const option = document.createElement('option');
        option.value = tailor.id;
        option.textContent = `${tailor.name} (${tailor.id})`;
        salesTailorSelect.appendChild(option);
    });
}

function setupSalesEvents() {
    salesSearch.addEventListener('input', filterSalesProducts);
    document.getElementById('clear-cart-btn').addEventListener('click', clearCart);
    document.getElementById('apply-discount-btn').addEventListener('click', applyDiscount);
    document.getElementById('calculate-change-btn').addEventListener('click', calculateChange);
    document.getElementById('checkout-btn').addEventListener('click', completeSale);
    
    // Update cart when discount changes
    discountInput.addEventListener('input', updateCartDisplay);
    paymentInput.addEventListener('input', calculateChange);
}

// Cart Management
let cart = JSON.parse(localStorage.getItem('shopCart')) || [];

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const qtyInput = event.target.parentElement.querySelector('.qty-input');
    const quantity = parseInt(qtyInput.value);
    
    if (quantity > product.quantity) {
        alert(`Only ${product.quantity} items available in stock`);
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        if (existingItem.quantity + quantity > product.quantity) {
            alert(`Cannot add ${quantity} more. Only ${product.quantity - existingItem.quantity} items available`);
            return;
        }
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity
        });
    }
    
    saveCart();
    updateCartDisplay();
    renderSalesProducts();
    qtyInput.value = '1';
}

function updateCartDisplay() {
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="no-data">Cart is empty</div>';
        updateCartTotals();
        return;
    }
    
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-subtotal">MWK ${(item.price * item.quantity).toLocaleString()}</div>
            </div>
            <div class="cart-item-qty">
                <input type="number" value="${item.quantity}" min="1" data-id="${item.id}">
            </div>
            <div class="cart-item-price">MWK ${item.price.toLocaleString()}</div>
            <div class="cart-item-actions">
                <button class="btn btn-danger remove-item" data-id="${item.id}">Remove</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    // Add event listeners for cart item controls
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => removeFromCart(e.target.getAttribute('data-id')));
    });
    
    document.querySelectorAll('.cart-item-qty input').forEach(input => {
        input.addEventListener('change', (e) => updateCartItemQuantity(e.target.getAttribute('data-id'), parseInt(e.target.value)));
    });
    
    updateCartTotals();
}

function updateCartTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discountPercent = parseFloat(discountInput.value) || 0;
    const discountAmount = (subtotal * discountPercent) / 100;
    const tax = (subtotal - discountAmount) * 0.16; // 16% tax
    const total = subtotal - discountAmount + tax;
    
    cartSubtotal.textContent = `MWK ${subtotal.toLocaleString()}`;
    cartTax.textContent = `MWK ${tax.toLocaleString()}`;
    cartDiscount.textContent = `MWK ${discountAmount.toLocaleString()}`;
    cartTotal.textContent = `MWK ${total.toLocaleString()}`;
    
    // Update change calculation if payment is entered
    if (paymentInput.value) {
        calculateChange();
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartDisplay();
    renderSalesProducts();
}

function updateCartItemQuantity(productId, newQuantity) {
    const product = products.find(p => p.id === productId);
    const cartItem = cart.find(item => item.id === productId);
    
    if (!cartItem) return;
    
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    if (newQuantity > product.quantity) {
        alert(`Only ${product.quantity} items available in stock`);
        cartItem.quantity = product.quantity;
    } else {
        cartItem.quantity = newQuantity;
    }
    
    saveCart();
    updateCartDisplay();
    renderSalesProducts();
}

function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        saveCart();
        updateCartDisplay();
        renderSalesProducts();
        discountInput.value = '0';
        paymentInput.value = '';
        changeDisplay.textContent = 'Change: MWK 0.00';
    }
}

function applyDiscount() {
    updateCartDisplay();
}

function calculateChange() {
    const total = parseFloat(cartTotal.textContent.replace(/[^\d.]/g, ''));
    const payment = parseFloat(paymentInput.value) || 0;
    const change = payment - total;
    
    if (change < 0) {
        changeDisplay.style.color = '#e74c3c';
        changeDisplay.textContent = `Insufficient: MWK ${Math.abs(change).toLocaleString()}`;
    } else {
        changeDisplay.style.color = '#27ae60';
        changeDisplay.textContent = `Change: MWK ${change.toLocaleString()}`;
    }
}

function completeSale() {
    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }
    
    const total = parseFloat(cartTotal.textContent.replace(/[^\d.]/g, ''));
    const payment = parseFloat(paymentInput.value) || 0;
    
    if (payment < total) {
        alert('Insufficient payment amount');
        return;
    }
    
    // Update inventory
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) {
            product.quantity -= item.quantity;
        }
    });
    
    saveProducts();
    
    // Generate receipt
    const receipt = generateReceipt();
    printReceipt(receipt);
    
    // Clear cart and reset form
    cart = [];
    saveCart();
    updateCartDisplay();
    renderSalesProducts();
    renderDashboard();
    discountInput.value = '0';
    paymentInput.value = '';
    changeDisplay.textContent = 'Change: MWK 0.00';
    
    alert('Sale completed successfully!');
}

function generateReceipt() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discountPercent = parseFloat(discountInput.value) || 0;
    const discountAmount = (subtotal * discountPercent) / 100;
    const tax = (subtotal - discountAmount) * 0.16;
    const total = subtotal - discountAmount + tax;
    const payment = parseFloat(paymentInput.value) || 0;
    const change = payment - total;
    
    const tailorId = salesTailorSelect.value;
    const tailor = tailorId ? tailors.find(t => t.id === tailorId) : null;
    
    return {
        date: new Date().toLocaleString(),
        cashier: tailor ? tailor.name : 'Unknown',
        items: cart,
        subtotal: subtotal,
        discount: discountAmount,
        tax: tax,
        total: total,
        payment: payment,
        change: change
    };
}

function printReceipt(receipt) {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
            <head>
                <title>Receipt</title>
                <style>
                    body { font-family: monospace; width: 300px; margin: 0 auto; }
                    .header { text-align: center; margin-bottom: 20px; }
                    .receipt-item { display: flex; justify-content: space-between; margin-bottom: 5px; }
                    .total-row { border-top: 1px solid #000; margin-top: 10px; padding-top: 10px; font-weight: bold; }
                    .footer { text-align: center; margin-top: 20px; font-size: 0.8em; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2>ShopSmart Receipt</h2>
                    <p>Date: ${receipt.date}</p>
                    <p>Cashier: ${receipt.cashier}</p>
                </div>
                <hr>
                ${receipt.items.map(item => `
                    <div class="receipt-item">
                        <span>${item.name} x${item.quantity}</span>
                        <span>MWK ${(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                `).join('')}
                <hr>
                <div class="receipt-item">
                    <span>Subtotal:</span>
                    <span>MWK ${receipt.subtotal.toLocaleString()}</span>
                </div>
                <div class="receipt-item">
                    <span>Discount:</span>
                    <span>- MWK ${receipt.discount.toLocaleString()}</span>
                </div>
                <div class="receipt-item">
                    <span>Tax (16%):</span>
                    <span>MWK ${receipt.tax.toLocaleString()}</span>
                </div>
                <div class="total-row">
                    <span>Total:</span>
                    <span>MWK ${receipt.total.toLocaleString()}</span>
                </div>
                <div class="receipt-item">
                    <span>Payment:</span>
                    <span>MWK ${receipt.payment.toLocaleString()}</span>
                </div>
                <div class="receipt-item">
                    <span>Change:</span>
                    <span>MWK ${receipt.change.toLocaleString()}</span>
                </div>
                <div class="footer">
                    <p>Thank you for your business!</p>
                    <p>ShopSmart Management System</p>
                </div>
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

function filterSalesProducts() {
    const searchTerm = salesSearch.value.toLowerCase();
    const filtered = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.id.toLowerCase().includes(searchTerm)
    );
    renderSalesProducts(filtered);
}

function saveCart() {
    localStorage.setItem('shopCart', JSON.stringify(cart));
}

function loadCart() {
    updateCartDisplay();
}

// Navigation
function switchSection(e) {
    e.preventDefault();
    const sectionId = e.target.getAttribute('data-section');
    
    // Update active navigation
    navLinks.forEach(link => link.classList.remove('active'));
    e.target.classList.add('active');
    
    // Show selected section
    sections.forEach(section => {
        if (section.id === sectionId) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });
}

// Dashboard Functions
function renderDashboard() {
    totalProductsEl.textContent = products.length;
    totalTailorsEl.textContent = tailors.length;
    activeIdsEl.textContent = tailors.filter(t => t.photo).length;
}

// Product Management
function renderProducts(filteredProducts = products) {
    productGrid.innerHTML = '';
    
    if (filteredProducts.length === 0) {
        productGrid.innerHTML = '<div class="no-data">No products found</div>';
        return;
    }
    
    filteredProducts.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-header">
                <div>
                    <h3 class="product-title">${product.name}</h3>
                    <span class="product-category">${product.category}</span>
                </div>
                <div class="product-actions">
                    <button class="btn btn-warning edit-product" data-id="${product.id}">Edit</button>
                    <button class="btn btn-danger delete-product" data-id="${product.id}">Delete</button>
                </div>
            </div>
            <div class="product-details">
                <div class="detail-item">
                    <span class="detail-label">Quantity</span>
                    <span class="detail-value ${getQuantityClass(product.quantity)}">${product.quantity}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Price</span>
                    <span class="detail-value">MWK ${product.price.toLocaleString()}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Total Value</span>
                    <span class="detail-value">MWK ${(product.price * product.quantity).toLocaleString()}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">ID</span>
                    <span class="detail-value">${product.id}</span>
                </div>
            </div>
        `;
        productGrid.appendChild(productCard);
    });
    
    // Add event listeners for edit and delete buttons
    document.querySelectorAll('.edit-product').forEach(btn => {
        btn.addEventListener('click', (e) => openEditProductModal(e.target.getAttribute('data-id')));
    });
    
    document.querySelectorAll('.delete-product').forEach(btn => {
        btn.addEventListener('click', (e) => deleteProduct(e.target.getAttribute('data-id')));
    });
}

function getQuantityClass(quantity) {
    if (quantity <= 5) return 'status-low';
    if (quantity <= 20) return 'status-medium';
    return 'status-high';
}

function openProductModal() {
    productModal.style.display = 'block';
    productForm.reset();
}

function handleProductSubmit(e) {
    e.preventDefault();
    
    const product = {
        id: 'PROD-' + nextProductId++,
        name: document.getElementById('product-name').value,
        quantity: parseInt(document.getElementById('product-quantity').value),
        price: parseFloat(document.getElementById('product-price').value),
        category: document.getElementById('product-category').value
    };
    
    products.push(product);
    saveProducts();
    renderProducts();
    renderDashboard();
    productModal.style.display = 'none';
    productForm.reset();
}

function openEditProductModal(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    document.getElementById('edit-product-id').value = product.id;
    document.getElementById('edit-product-name').value = product.name;
    document.getElementById('edit-product-quantity').value = product.quantity;
    document.getElementById('edit-product-price').value = product.price;
    document.getElementById('edit-product-category').value = product.category;
    
    editProductModal.style.display = 'block';
}

function handleEditProductSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('edit-product-id').value;
    const index = products.findIndex(p => p.id === id);
    
    if (index !== -1) {
        products[index] = {
            id: id,
            name: document.getElementById('edit-product-name').value,
            quantity: parseInt(document.getElementById('edit-product-quantity').value),
            price: parseFloat(document.getElementById('edit-product-price').value),
            category: document.getElementById('edit-product-category').value
        };
        
        saveProducts();
        renderProducts();
        renderDashboard();
        editProductModal.style.display = 'none';
    }
}

function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== id);
        saveProducts();
        renderProducts();
        renderDashboard();
    }
}

function filterProducts() {
    const searchTerm = productSearch.value.toLowerCase();
    const filtered = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm) ||
        product.id.toLowerCase().includes(searchTerm)
    );
    renderProducts(filtered);
}

// Tailor Management
function renderTailors(filteredTailors = tailors) {
    tailorGrid.innerHTML = '';
    
    if (filteredTailors.length === 0) {
        tailorGrid.innerHTML = '<div class="no-data">No tailors found</div>';
        return;
    }
    
    filteredTailors.forEach(tailor => {
        const tailorCard = document.createElement('div');
        tailorCard.className = 'tailor-card';
        tailorCard.innerHTML = `
            <div class="tailor-header">
                <div>
                    <h3 class="tailor-name">${tailor.name}</h3>
                    <span class="tailor-gender">${tailor.gender}</span>
                </div>
                <div class="tailor-actions">
                    ${tailor.photo ? 
                        `<button class="btn btn-primary view-id" data-id="${tailor.id}">View ID</button>` : 
                        `<button class="btn btn-warning add-photo" data-id="${tailor.id}">Add Photo</button>`
                    }
                    <button class="btn btn-danger delete-tailor" data-id="${tailor.id}">Delete</button>
                </div>
            </div>
            <div class="tailor-details">
                <div class="detail-item">
                    <span class="detail-label">ID Number</span>
                    <span class="detail-value">${tailor.id}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Contact</span>
                    <span class="detail-value">${tailor.contact}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Status</span>
                    <span class="detail-value ${tailor.photo ? 'status-high' : 'status-low'}">
                        ${tailor.photo ? 'Active' : 'Pending Photo'}
                    </span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Registered</span>
                    <span class="detail-value">${new Date(tailor.date).toLocaleDateString()}</span>
                </div>
            </div>
        `;
        tailorGrid.appendChild(tailorCard);
    });
    
    // Add event listeners
    document.querySelectorAll('.view-id').forEach(btn => {
        btn.addEventListener('click', (e) => showIDCard(e.target.getAttribute('data-id')));
    });
    
    document.querySelectorAll('.add-photo').forEach(btn => {
        btn.addEventListener('click', (e) => openAddPhotoModal(e.target.getAttribute('data-id')));
    });
    
    document.querySelectorAll('.delete-tailor').forEach(btn => {
        btn.addEventListener('click', (e) => deleteTailor(e.target.getAttribute('data-id')));
    });
}

function openTailorModal() {
    tailorModal.style.display = 'block';
    tailorForm.reset();
    document.getElementById('photo-preview').innerHTML = '';
}

function handleTailorSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('tailor-name').value;
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const contact = document.getElementById('tailor-contact').value;
    const photoInput = document.getElementById('tailor-photo');
    const photoFile = photoInput.files[0];
    
    if (!photoFile) {
        alert('Please select a photo');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const tailor = {
            id: 'TAILOR-' + nextTailorId++,
            name: name,
            gender: gender,
            contact: contact,
            photo: e.target.result,
            date: new Date().toISOString()
        };
        
        tailors.push(tailor);
        saveTailors();
        renderTailors();
        renderDashboard();
        tailorModal.style.display = 'none';
        tailorForm.reset();
        document.getElementById('photo-preview').innerHTML = '';
    };
    
    reader.readAsDataURL(photoFile);
}

function openAddPhotoModal(id) {
    const tailor = tailors.find(t => t.id === id);
    if (!tailor) return;
    
    tailorModal.style.display = 'block';
    document.getElementById('tailor-name').value = tailor.name;
    document.querySelector(`input[name="gender"][value="${tailor.gender}"]`).checked = true;
    document.getElementById('tailor-contact').value = tailor.contact;
    
    // Override form submit to handle photo update
    tailorForm.onsubmit = function(e) {
        e.preventDefault();
        const photoInput = document.getElementById('tailor-photo');
        const photoFile = photoInput.files[0];
        
        if (!photoFile) {
            alert('Please select a photo');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            tailor.photo = e.target.result;
            saveTailors();
            renderTailors();
            renderDashboard();
            tailorModal.style.display = 'none';
            tailorForm.reset();
            document.getElementById('photo-preview').innerHTML = '';
            tailorForm.onsubmit = handleTailorSubmit; // Reset to original handler
        };
        
        reader.readAsDataURL(photoFile);
    };
}

function showIDCard(id) {
    const tailor = tailors.find(t => t.id === id);
    if (!tailor) return;
    
    const idCardDisplay = document.getElementById('id-card-display');
    idCardDisplay.innerHTML = `
        <div class="id-card-header">
            <div class="id-card-logo">ShopSmart</div>
            <div class="id-card-id">ID: ${tailor.id}</div>
        </div>
        <div class="id-card-photo">
            ${tailor.photo ? `<img src="${tailor.photo}" alt="${tailor.name}">` : 
                `<i class="fas fa-user"></i>`}
        </div>
        <div class="id-card-info">
            <div class="id-card-name">${tailor.name}</div>
            <div class="id-card-gender">${tailor.gender}</div>
            <div style="margin-top: 20px; font-size: 0.9rem; opacity: 0.8;">
                Contact: ${tailor.contact}<br>
                Registered: ${new Date(tailor.date).toLocaleDateString()}
            </div>
        </div>
        <div class="id-card-footer">
            Valid ID Card - Shop Management System
        </div>
    `;
    
    idCardModal.style.display = 'block';
}

function deleteTailor(id) {
    if (confirm('Are you sure you want to delete this tailor?')) {
        tailors = tailors.filter(t => t.id !== id);
        saveTailors();
        renderTailors();
        renderDashboard();
    }
}

function filterTailors() {
    const searchTerm = tailorSearch.value.toLowerCase();
    const filtered = tailors.filter(tailor => 
        tailor.name.toLowerCase().includes(searchTerm) ||
        tailor.gender.toLowerCase().includes(searchTerm) ||
        tailor.id.toLowerCase().includes(searchTerm) ||
        tailor.contact.includes(searchTerm)
    );
    renderTailors(filtered);
}

// Photo Preview
function previewPhoto(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('photo-preview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '';
    }
}

// Admin Functions
function updateAdminStats() {
    adminProductsEl.textContent = products.length;
    adminTailorsEl.textContent = tailors.length;
    
    // Calculate storage used
    const productsSize = JSON.stringify(products).length;
    const tailorsSize = JSON.stringify(tailors).length;
    const totalSize = productsSize + tailorsSize;
    storageUsedEl.textContent = `${(totalSize / 1024).toFixed(2)} KB`;
}

function clearAllData() {
    if (confirm('This will delete all products and tailors. This action cannot be undone. Continue?')) {
        products = [];
        tailors = [];
        nextProductId = 1001;
        nextTailorId = 2001;
        localStorage.removeItem('shopProducts');
        localStorage.removeItem('shopTailors');
        localStorage.removeItem('nextProductId');
        localStorage.removeItem('nextTailorId');
        renderProducts();
        renderTailors();
        renderDashboard();
        updateAdminStats();
    }
}

function exportData() {
    const data = {
        products: products,
        tailors: tailors,
        exportDate: new Date().toISOString(),
        version: '1.0'
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `shop-management-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
}

// Print and Download ID Card
function printIDCard() {
    const printContents = document.getElementById('id-card-display').innerHTML;
    const originalContents = document.body.innerHTML;
    
    document.body.innerHTML = `
        <html>
            <head>
                <title>ID Card</title>
                <style>
                    body { font-family: Arial, sans-serif; }
                    .id-card { box-shadow: none; border: 1px solid #ddd; }
                </style>
            </head>
            <body>${printContents}</body>
        </html>
    `;
    
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
}

function downloadIDCard() {
    const element = document.getElementById('id-card-display');
    const opt = {
        margin: 1,
        filename: 'id-card.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    // This would require html2pdf.js library
    // For now, we'll create a simple download functionality
    alert('PDF download requires additional library. Please use the Print function instead.');
}

// Storage Functions
function saveProducts() {
    localStorage.setItem('shopProducts', JSON.stringify(products));
    localStorage.setItem('nextProductId', nextProductId.toString());
    updateAdminStats();
}

function saveTailors() {
    localStorage.setItem('shopTailors', JSON.stringify(tailors));
    localStorage.setItem('nextTailorId', nextTailorId.toString());
    updateAdminStats();
}

// Utility Functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-MW', {
        style: 'currency',
        currency: 'MWK'
    }).format(amount);
}