// ========== MENU DATA ==========
const menuData = [
    { id: 1, name: "Chicken Tikka", category: "bbq", price: 450, desc: "Boneless chicken marinated in secret spices, grilled to perfection", icon: "🍗" },
    { id: 2, name: "Seekh Kabab", category: "bbq", price: 400, desc: "Minced meat with traditional herbs and spices", icon: "🥩" },
    { id: 3, name: "Malai Boti", category: "bbq", price: 480, desc: "Creamy tender chicken pieces", icon: "🍢" },
    { id: 4, name: "Chicken Karahi", category: "curries", price: 850, desc: "Traditional Pakistani curry with tomatoes and ginger", icon: "🍛" },
    { id: 5, name: "Mutton Karahi", category: "curries", price: 1200, desc: "Tender mutton cooked in authentic spices", icon: "🍲" },
    { id: 6, name: "Daal Makhani", category: "curries", price: 350, desc: "Creamy black lentils simmered overnight", icon: "🥘" },
    { id: 7, name: "Chicken Biryani", category: "rice", price: 350, desc: "Fragrant basmati rice with chicken", icon: "🍚" },
    { id: 8, name: "Mutton Biryani", category: "rice", price: 450, desc: "Aromatic rice with tender mutton", icon: "🍚" },
    { id: 9, name: "Plain Rice", category: "rice", price: 150, desc: "Steamed basmati rice", icon: "🍚" },
    { id: 10, name: "Garlic Naan", category: "bread", price: 60, desc: "Soft naan with garlic butter", icon: "🥙" },
    { id: 11, name: "Butter Naan", category: "bread", price: 50, desc: "Soft butter naan", icon: "🥙" },
    { id: 12, name: "Roti", category: "bread", price: 20, desc: "Whole wheat bread", icon: "🥖" },
    { id: 13, name: "Spring Rolls", category: "appetizers", price: 250, desc: "Crispy vegetable rolls with dip", icon: "🌯" },
    { id: 14, name: "Samosa", category: "appetizers", price: 120, desc: "Crispy pastry with potato filling", icon: "🥟" },
    { id: 15, name: "Mango Lassi", category: "drinks", price: 180, desc: "Sweet yogurt drink with mango", icon: "🥤" },
    { id: 16, name: "Soft Drink", category: "drinks", price: 80, desc: "Coke / Sprite / Fanta / 7Up", icon: "🥤" }
];

// ========== GLOBAL VARIABLES ==========
let cart = [];
let recentOrders = [];
let currentCategory = "all";

// ========== LOAD DATA FROM LOCALSTORAGE ==========
function loadData() {
    const savedCart = localStorage.getItem('spicegarden_cart');
    const savedOrders = localStorage.getItem('spicegarden_orders');
    
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
    if (savedOrders) {
        recentOrders = JSON.parse(savedOrders);
    }
    
    updateAllCartDisplays();
    renderOrderHistory();
}

// ========== SAVE DATA ==========
function saveCart() {
    localStorage.setItem('spicegarden_cart', JSON.stringify(cart));
}

function saveOrders() {
    localStorage.setItem('spicegarden_orders', JSON.stringify(recentOrders));
}

// ========== RENDER MENU ==========
function renderMenu() {
    const menuGrid = document.getElementById('menuGrid');
    
    let filteredItems = menuData;
    if (currentCategory !== "all") {
        filteredItems = menuData.filter(item => item.category === currentCategory);
    }
    
    menuGrid.innerHTML = filteredItems.map(item => `
        <div class="menu-card">
            <div class="menu-img">
                ${item.icon}
            </div>
            <div class="menu-details">
                <h3>${item.name}</h3>
                <p class="desc">${item.desc}</p>
                <div class="price-add">
                    <span class="price">PKR ${item.price}</span>
                    <button class="add-to-cart" onclick="addToCart(${item.id})">
                        <i class="fas fa-plus"></i> Add
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// ========== ADD TO CART ==========
function addToCart(itemId) {
    const item = menuData.find(i => i.id === itemId);
    const existingItem = cart.find(i => i.id === itemId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: 1,
            icon: item.icon
        });
    }
    
    saveCart();
    updateAllCartDisplays();
    showNotification(`${item.name} added to cart!`);
}

// ========== UPDATE CART QUANTITY ==========
function updateQuantity(itemId, change) {
    const item = cart.find(i => i.id === itemId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== itemId);
        }
    }
    
    saveCart();
    updateAllCartDisplays();
}

// ========== REMOVE FROM CART ==========
function removeFromCart(itemId) {
    cart = cart.filter(i => i.id !== itemId);
    saveCart();
    updateAllCartDisplays();
    showNotification("Item removed from cart");
}

// ========== UPDATE ALL CART DISPLAYS ==========
function updateAllCartDisplays() {
    updateCartItemsList();
    updateCartTotals();
    updateCartBadges();
}

// ========== UPDATE CART ITEMS LIST ==========
function updateCartItemsList() {
    const cartContainer = document.getElementById('cartItemsList');
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                    <p>Cart is empty</p>
                    <small>Add items from the menu</small>
                </div>
            `;
        return;
    }
    
    cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.icon} ${item.name}</h4>
                <p class="cart-item-price">PKR ${item.price} each</p>
            </div>
            <div class="cart-item-actions">
                <button onclick="updateQuantity(${item.id}, -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity(${item.id}, 1)">+</button>
                <button class="remove-item" onclick="removeFromCart(${item.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

// ========== UPDATE CART TOTALS ==========
function updateCartTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;
    
    document.getElementById('subtotal').innerHTML = `PKR ${subtotal}`;
    document.getElementById('tax').innerHTML = `PKR ${tax}`;
    document.getElementById('total').innerHTML = `PKR ${total}`;
}

// ========== UPDATE CART BADGES ==========
function updateCartBadges() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const mobileBadge = document.getElementById('mobileCartBadge');
    const floatingBadge = document.getElementById('floatingCartBadge');
    
    if (mobileBadge) mobileBadge.textContent = totalItems;
    if (floatingBadge) floatingBadge.textContent = totalItems;
}

// ========== PLACE ORDER ==========
function placeOrder() {
    if (cart.length === 0) {
        alert("Your cart is empty! Please add items first.");
        return;
    }
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;
    
    const order = {
        id: Date.now(),
        items: [...cart],
        subtotal: subtotal,
        tax: tax,
        total: total,
        time: new Date().toLocaleString(),
        orderNumber: `ORD-${Math.floor(Math.random() * 10000)}`
    };
    
    recentOrders.unshift(order);
    if (recentOrders.length > 5) recentOrders.pop();
    
    saveOrders();
    
    alert(`✅ Order Placed Successfully!\n\nOrder #: ${order.orderNumber}\nTotal: PKR ${total}\n\nThank you for ordering from Spice Garden!`);
    
    cart = [];
    saveCart();
    updateAllCartDisplays();
    renderOrderHistory();
    closeCart();
    
    updateBusinessStats();
}

// ========== RENDER ORDER HISTORY ==========
function renderOrderHistory() {
    const historyContainer = document.getElementById('orderHistoryList');
    
    if (recentOrders.length === 0) {
        historyContainer.innerHTML = '<p class="no-orders">No orders yet</p>';
        return;
    }
    
    historyContainer.innerHTML = recentOrders.map(order => `
        <div class="order-item">
            <strong>#${order.orderNumber}</strong>
            <div class="order-time">${order.time}</div>
            <div>Items: ${order.items.length} | Total: PKR ${order.total}</div>
        </div>
    `).join('');
}

// ========== UPDATE BUSINESS STATS ==========
function updateBusinessStats() {
    const todayOrders = recentOrders.filter(order => {
        const orderDate = new Date(order.time).toDateString();
        const today = new Date().toDateString();
        return orderDate === today;
    });
    
    const liveOrdersElement = document.getElementById('liveOrders');
    if (liveOrdersElement) {
        liveOrdersElement.textContent = todayOrders.length;
    }
}

// ========== NOTIFICATION ==========
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 80px;
        right: 20px;
        background: #2ed573;
        color: white;
        padding: 12px 20px;
        border-radius: 10px;
        z-index: 1001;
        animation: slideIn 0.3s ease;
        font-size: 0.9rem;
    `;
    notification.innerHTML = `✓ ${message}`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 2000);
}

// ========== CART FUNCTIONS ==========
function openCart() {
    document.getElementById('cartPanel').classList.add('open');
    document.getElementById('overlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    document.getElementById('cartPanel').classList.remove('open');
    document.getElementById('overlay').classList.remove('active');
    document.body.style.overflow = 'auto';
}

// ========== CATEGORY FILTER ==========
function setupCategoryFilters() {
    const buttons = document.querySelectorAll('.category-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            renderMenu();
        });
    });
}

// ========== INITIALIZE ==========
function init() {
    renderMenu();
    loadData();
    setupCategoryFilters();
    updateBusinessStats();
    
    setInterval(() => {
        const todayOrders = recentOrders.filter(order => {
            const orderDate = new Date(order.time).toDateString();
            const today = new Date().toDateString();
            return orderDate === today;
        });
        const liveOrdersElement = document.getElementById('liveOrders');
        if (liveOrdersElement) liveOrdersElement.textContent = todayOrders.length;
    }, 60000);
}

// Add animation style
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
`;
document.head.appendChild(style);

// Start the app
init();