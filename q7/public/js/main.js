// ---------------- LOGIN ----------------
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const loginType = document.getElementById('loginType').value;
        const data = new FormData(loginForm);
        const obj = Object.fromEntries(data.entries());

        fetch(loginType === 'admin' ? '/login-admin' : '/login-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(obj)
        })
        .then(res => res.text())
        .then(msg => {
            if (msg.includes('successfully')) {
                alert(msg);
                // Redirect to respective dashboard
                if (loginType === 'admin') {
                    window.location.href = 'admin-dashboard.html';
                } else {
                    window.location.href = 'user-dashboard.html';
                }
            } else {
                alert(msg); // show error message
            }
        });
    });
}




// ---------------- REGISTER ----------------
const registerForm = document.getElementById('registerForm');
if(registerForm){
    registerForm.addEventListener('submit', function(e){
        e.preventDefault();
        const data = new FormData(registerForm);
        const obj = Object.fromEntries(data.entries());

        fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type':'application/json' },
            body: JSON.stringify(obj)
        })
        .then(res => res.text())
        .then(msg => alert(msg));
    });
}

// ---------------- ADD CATEGORY (Admin) ----------------
const categoryForm = document.getElementById('categoryForm');
if(categoryForm){
    categoryForm.addEventListener('submit', function(e){
        e.preventDefault();
        const data = new FormData(categoryForm);
        const obj = Object.fromEntries(data.entries());

        fetch('/add-category', {
            method: 'POST',
            headers: { 'Content-Type':'application/json' },
            body: JSON.stringify(obj)
        })
        .then(res => res.text())
        .then(msg => alert(msg));
    });
}

// ---------------- ADD PRODUCT (Admin) ----------------
const productForm = document.getElementById('productForm');
if(productForm){
    productForm.addEventListener('submit', function(e){
        e.preventDefault();
        const data = new FormData(productForm);
        const obj = Object.fromEntries(data.entries());

        fetch('/add-product', {
            method: 'POST',
            headers: { 'Content-Type':'application/json' },
            body: JSON.stringify(obj)
        })
        .then(res => res.text())
        .then(msg => alert(msg));
    });
}

// ---------------- ADD TO CART (User) ----------------
const addCartButtons = document.querySelectorAll('.add-to-cart');
addCartButtons.forEach(btn => {
    btn.addEventListener('click', function(){
        const productId = btn.dataset.productId;
        const quantity = btn.previousElementSibling.value || 1;

        fetch('/add-to-cart', {
            method: 'POST',
            headers: { 'Content-Type':'application/json' },
            body: JSON.stringify({ productId, quantity })
        })
        .then(res => res.text())
        .then(msg => alert(msg));
    });
});

// ---------------- VIEW CART (User) ----------------
// Load cart items for logged-in user
// Load cart items and display total
async function loadCart() {
    try {
        const res = await fetch('/view-cart');
        if (!res.ok) throw new Error('Failed to fetch cart');

        const items = await res.json();
        const cartDiv = document.getElementById('cartItems');
        cartDiv.innerHTML = '';

        if(items.length === 0){
            cartDiv.innerHTML = '<p>Your cart is empty</p>';
            return;
        }

        let total = 0;

        items.forEach(item => {
            const subtotal = item.product.price * item.quantity;
            total += subtotal;

            const div = document.createElement('div');
            div.innerHTML = `
                <strong>${item.product.name}</strong> - $${item.product.price} 
                | Quantity: ${item.quantity} 
                | Subtotal: $${subtotal}
                <button onclick="removeCartItem('${item._id}')">Remove</button>
                <hr>
            `;
            cartDiv.appendChild(div);
        });

        // Show total
        const totalDiv = document.createElement('div');
        totalDiv.innerHTML = `<strong>Total Amount: $${total}</strong>`;
        cartDiv.appendChild(totalDiv);

    } catch(err) {
        console.error('Error loading cart:', err);
        document.getElementById('cartItems').innerHTML = '<p>Error loading cart</p>';
    }
}

// Remove item from cart
function removeCartItem(itemId) {
    fetch(`/delete-cart/${itemId}`, { method: 'DELETE' })
        .then(res => res.text())
        .then(msg => {
            alert(msg);
            loadCart(); // Refresh cart after deletion
        });
}





// Call loadCart on view-cart.html
if(document.getElementById('cartItems')){
    loadCart();
}

//logout

function logout() {
    fetch('/logout')
        .then(res => res.text())
        .then(msg => {
            alert(msg);
            window.location.href = 'login.html';
        });
}

// Categories
function editCategory(id, name, parentId){
    const newName = prompt('New category name:', name);
    if(newName !== null){
        fetch(`/update-category/${id}`, {
            method: 'PUT',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({name: newName, parentId: parentId})
        }).then(()=> loadData());
    }
}

function deleteCategory(id){
    if(confirm('Delete this category?')){
        fetch(`/delete-category/${id}`, {method:'DELETE'}).then(()=> loadData());
    }
}

// Products
function editProduct(id, name, price, categoryId){
    const newName = prompt('New product name:', name);
    const newPrice = prompt('New product price:', price);
    if(newName && newPrice){
        fetch(`/update-product/${id}`, {
            method:'PUT',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify({name:newName, price:Number(newPrice), categoryId})
        }).then(()=> loadData());
    }
}

function deleteProduct(id){
    if(confirm('Delete this product?')){
        fetch(`/delete-product/${id}`, {method:'DELETE'}).then(()=> loadData());
    }
}


