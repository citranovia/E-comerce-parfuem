// Initial Products Data
let products = [
    {id: 1, name: "Chanel No. 5", price: 2500000, desc: "Parfum klasik dengan aroma bunga yang elegan", image: "Chanel No. 5.jpeg"},
    {id: 2, name: "Dior Sauvage", price: 1800000, desc: "Aroma maskulin yang segar dan berani", image: "Dior Sauvage.jpeg"},
    {id: 3, name: "Versace Eros", price: 1500000, desc: "Kombinasi mint, green apple, dan vanilla", image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=400"},
    {id: 4, name: "YSL Black Opium", price: 2200000, desc: "Aroma kopi dan vanilla yang menggoda", image: "YSL Black Opium.jpeg"},
    {id: 5, name: "Hermes", price: 3500000, desc: "Aroma kayu oud yang mewah dan eksotis", image: "hermes.jpeg"},
];

let cart = [];
let selectedPayment = null;
let nextProductId = 7;

// Navigation
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update active nav link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
}

// Display Products
function displayProducts() {
    const container = document.getElementById('products');
    container.innerHTML = products.map(p => `
        <div class="product-card">
            <button class="delete-btn" onclick="deleteProduct(${p.id})">🗑️ Hapus</button>
            <div class="product-image">
                <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/400x300?text=Parfum'">
            </div>
            <div class="product-name">${p.name}</div>
            <div class="product-desc">${p.desc}</div>
            <div class="product-price">Rp ${p.price.toLocaleString('id-ID')}</div>
            <button class="add-btn" onclick="addToCart(${p.id})">Tambah ke Keranjang</button>
        </div>
    `).join('');
}

// Toggle Admin Panel
function toggleAdminPanel() {
    const panel = document.getElementById('adminPanel');
    panel.classList.toggle('active');
}

// Add New Product
function addNewProduct(event) {
    event.preventDefault();
    
    const name = document.getElementById('productName').value;
    const price = parseInt(document.getElementById('productPrice').value);
    const desc = document.getElementById('productDesc').value;
    const image = document.getElementById('productImage').value;
    
    const newProduct = {
        id: nextProductId++,
        name: name,
        price: price,
        desc: desc,
        image: image || 'https://via.placeholder.com/400x300?text=Parfum'
    };
    
    products.push(newProduct);
    displayProducts();
    
    // Reset form and close panel
    document.getElementById('addProductForm').reset();
    toggleAdminPanel();
    
    alert('Produk berhasil ditambahkan!');
}

// Delete Product
function deleteProduct(productId) {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini?')) {
        products = products.filter(p => p.id !== productId);
        displayProducts();
        alert('Produk berhasil dihapus!');
    }
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
        existing.qty++;
    } else {
        cart.push({...product, qty: 1});
    }
    
    updateCartCount();
    alert(product.name + ' ditambahkan ke keranjang!');
}

// Update Cart Count
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cartCount').textContent = count;
}

// Open Cart Modal
function openCart() {
    displayCart();
    document.getElementById('cartModal').classList.add('active');
}

// Close Cart Modal
function closeCart() {
    document.getElementById('cartModal').classList.remove('active');
}

// Display Cart
function displayCart() {
    const container = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart">Keranjang masih kosong</div>';
        document.getElementById('cartTotal').textContent = 'Rp 0';
        return;
    }

    container.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">Rp ${item.price.toLocaleString('id-ID')}</div>
            </div>
            <div class="qty-control">
                <button class="qty-btn" onclick="changeQty(${index}, -1)">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="changeQty(${index}, 1)">+</button>
                <button class="remove-btn" onclick="removeItem(${index})">Hapus</button>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    document.getElementById('cartTotal').textContent = 'Rp ' + total.toLocaleString('id-ID');
}

// Change Quantity
function changeQty(index, change) {
    cart[index].qty += change;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    updateCartCount();
    displayCart();
}

// Remove Item
function removeItem(index) {
    cart.splice(index, 1);
    updateCartCount();
    displayCart();
}

// Select Payment Method
function selectPayment(method) {
    selectedPayment = method;
    
    const options = document.querySelectorAll('.payment-option');
    options.forEach(opt => {
        opt.classList.remove('selected');
    });
    
    event.currentTarget.classList.add('selected');
    
    const radios = document.querySelectorAll('input[name="payment"]');
    radios.forEach(radio => {
        radio.checked = (radio.value === method);
    });
    
    document.getElementById('checkoutBtn').disabled = false;
}

// Checkout
function checkout() {
    if (!selectedPayment || cart.length === 0) return;

    const paymentNames = {
        'transfer': 'Transfer Bank',
        'ewallet': 'E-Wallet',
        'cod': 'Cash on Delivery'
    };

    const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const now = new Date();
    const receiptNumber = 'INV' + now.getTime();

    const receiptHTML = `
        <div class="receipt-header">
            <h2>LUXE PARFUM</h2>
            <p>Toko Parfum Premium</p>
            <p style="font-size: 0.9em;">Jl. Mewah Raya No. 123, Jakarta Selatan</p>
        </div>
        
        <div class="receipt-info">
            <div>No. Struk: <strong>${receiptNumber}</strong></div>
            <div>Tanggal: <strong>${now.toLocaleDateString('id-ID')} ${now.toLocaleTimeString('id-ID')}</strong></div>
            <div>Metode Pembayaran: <strong>${paymentNames[selectedPayment]}</strong></div>
        </div>

        <div class="receipt-items">
            <h3>Detail Pembelian:</h3>
            ${cart.map(item => `
                <div class="receipt-item">
                    <div>
                        <div>${item.name}</div>
                        <div style="font-size: 0.9em; color: #718096;">${item.qty} x Rp ${item.price.toLocaleString('id-ID')}</div>
                    </div>
                    <div><strong>Rp ${(item.price * item.qty).toLocaleString('id-ID')}</strong></div>
                </div>
            `).join('')}
        </div>

        <div class="receipt-total">
            <div>TOTAL PEMBAYARAN:</div>
            <div>Rp ${total.toLocaleString('id-ID')}</div>
        </div>

        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 2px dashed #cbd5e0; color: #718096;">
            <p>Terima kasih atas pembelian Anda!</p>
            <p style="font-size: 0.9em;">Barang akan dikirim dalam 1-3 hari kerja</p>
        </div>
    `;

    document.getElementById('receipt').innerHTML = receiptHTML;
    closeCart();
    document.getElementById('receiptModal').classList.add('active');

    // Reset cart
    cart = [];
    updateCartCount();
    selectedPayment = null;
}

// Close Receipt Modal
function closeReceipt() {
    document.getElementById('receiptModal').classList.remove('active');
}

// Send Message (Contact Form)
function sendMessage(event) {
    event.preventDefault();
    alert('Pesan Anda berhasil dikirim! Kami akan segera menghubungi Anda.');
    event.target.reset();
}

// Initialize
displayProducts();
updateCartCount();