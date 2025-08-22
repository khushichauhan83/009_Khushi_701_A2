const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));
app.use(session({ secret: 'secret123', resave: true, saveUninitialized: true }));

mongoose.connect('mongodb://127.0.0.1:27017/shoppingDB', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// Schemas
const userSchema = new mongoose.Schema({ name: String, email: String, password: String, role: String });
const categorySchema = new mongoose.Schema({ name: String, parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null } });
const productSchema = new mongoose.Schema({ name: String, price: Number, category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' } });
const cartSchema = new mongoose.Schema({ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }, quantity: Number }] });

const User = mongoose.model('User', userSchema);
const Category = mongoose.model('Category', categorySchema);
const Product = mongoose.model('Product', productSchema);
const Cart = mongoose.model('Cart', cartSchema);

// ---------- ROUTES ----------

// Admin Login (Static)
app.post('/login-admin', (req, res) => {
    const { email, password } = req.body;  // must match form input name
    if(email === 'admin@gmail.com' && password === 'admin123'){
        req.session.user = { type: 'admin', name: 'Admin' };
        res.send('Admin logged in successfully');
    } else {
        res.send('Invalid admin credentials');
    }
});


// User Registration
app.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    try {
        await User.create({ name, email, password: hashed, role: 'user' });
        res.send('Registration successful. Please login.');
    } catch(err){
        res.send('Email already registered');
    }
});

// User Login
app.post('/login-user', async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if(!user) return res.send('User not found');
    const match = await bcrypt.compare(password, user.password);
    if(match){
        req.session.user = { type: 'user', id: user._id, name: user.name };
        res.send('User logged in successfully');
    } else {
        res.send('Wrong password');
    }
});

// Add Category (Admin)
app.post('/add-category', async (req,res)=>{
    const { name, parentId } = req.body;
    await Category.create({ name, parent: parentId || null });
    res.send('Category added');
});

// Add Product (Admin)
app.post('/add-product', async (req,res)=>{
    const { name, price, categoryId } = req.body;
    await Product.create({ name, price, category: categoryId });
    res.send('Product added');
});

// View Categories
app.get('/categories', async (req,res)=>{
    const categories = await Category.find().populate('parent', 'name');
    res.json(categories);
});

// View Products
app.get('/products', async (req,res)=>{
    const products = await Product.find().populate('category', 'name');
    res.json(products);
});

// Add to Cart
app.post('/add-to-cart', async (req,res)=>{
    const userId = req.session.user.id;
    const { productId, quantity } = req.body;

    let cart = await Cart.findOne({ user: userId });
    if(!cart){
        cart = await Cart.create({ user: userId, items: [{ product: productId, quantity }] });
    } else {
        const itemIndex = cart.items.findIndex(i => i.product.toString() === productId);
        if(itemIndex > -1) cart.items[itemIndex].quantity += Number(quantity);
        else cart.items.push({ product: productId, quantity });
        await cart.save();
    }
    res.send('Added to cart');
});


// View Cart

app.get('/view-cart', async (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ error: 'User not logged in' });
    }
    const userId = req.session.user.id;
    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    res.json(cart ? cart.items : []);
});



app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Logout
app.get('/logout', (req,res)=>{
    req.session.destroy();
    res.send('Logged out');
});

// Update Category
app.put('/update-category/:id', async (req,res)=>{
    const { name, parentId } = req.body;
    await Category.findByIdAndUpdate(req.params.id, { name, parent: parentId || null });
    res.send('Category updated');
});

// Delete Category
app.delete('/delete-category/:id', async (req,res)=>{
    await Category.findByIdAndDelete(req.params.id);
    res.send('Category deleted');
});


// Update Product
app.put('/update-product/:id', async (req,res)=>{
    const { name, price, categoryId } = req.body;
    await Product.findByIdAndUpdate(req.params.id, { name, price, category: categoryId });
    res.send('Product updated');
});

// Delete Product
app.delete('/delete-product/:id', async (req,res)=>{
    await Product.findByIdAndDelete(req.params.id);
    res.send('Product deleted');
});


// Update cart item quantity
app.put('/update-cart/:itemId', async (req,res)=>{
    const { quantity } = req.body;
    const userId = req.session.user.id;
    let cart = await Cart.findOne({ user: userId });
    const item = cart.items.id(req.params.itemId);
    if(item){
        item.quantity = quantity;
        await cart.save();
        res.send('Cart updated');
    } else {
        res.send('Item not found');
    }
});

app.delete('/delete-cart/:itemId', async (req,res)=>{
    const userId = req.session.user.id;
    const itemId = req.params.itemId;

    let cart = await Cart.findOne({ user: userId });
    if(!cart) return res.status(404).send('Cart not found');

    // Remove item using pull
    cart.items.pull({ _id: itemId });
    await cart.save();

    res.send('Item removed from cart');
});








app.listen(3000, ()=> console.log('Server running on port 3000'));
