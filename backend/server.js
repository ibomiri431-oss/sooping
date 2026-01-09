require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' })); 

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'bloodauth_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
});

db.getConnection((err, connection) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Connected to MySQL Database');
    connection.release();
  }
});

// AUTH
app.post('/api/auth/login', (req, res) => {
  const { nickname, password } = req.body;
  const sql = 'SELECT * FROM users WHERE email = ? AND password = ?';
  db.query(sql, [nickname, password], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) {
      res.json(results[0]);
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });
});

app.post('/api/auth/signup', (req, res) => {
  const { nickname, password } = req.body;
  const checkSql = 'SELECT * FROM users WHERE email = ?';
  db.query(checkSql, [nickname], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) return res.status(400).json({ error: 'User already exists' });

    const sql = 'INSERT INTO users (email, password, role) VALUES (?, ?, ?)';
    db.query(sql, [nickname, password, 'user'], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, email: nickname, role: 'user', balance: 0 });
    });
  });
});

// PRODUCTS
app.get('/api/products', (req, res) => {
  db.query('SELECT * FROM products ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    const products = results.map(p => ({
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      price: parseFloat(p.price),
      images: [p.image1, p.image2, p.image3, p.image4, p.image5].filter(Boolean)
    }));
    res.json(products);
  });
});

app.post('/api/products', (req, res) => {
  const { name, description, category, price, images } = req.body;
  const [img1, img2, img3, img4, img5] = [0,1,2,3,4].map(i => images[i] || null);

  const sql = 'INSERT INTO products (name, description, category, price, image1, image2, image3, image4, image5) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
  db.query(sql, [name, description, category, price, img1, img2, img3, img4, img5], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, message: 'Product created' });
  });
});

app.delete('/api/products/:id', (req, res) => {
  db.query('DELETE FROM products WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Product deleted' });
  });
});

// ORDERS
app.get('/api/orders', (req, res) => {
  const { user_id, role } = req.query;
  let sql = 'SELECT * FROM orders ORDER BY created_at DESC';
  
  db.query(sql, (err, orders) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // Simplistic handling of items to avoid deep nesting callback hell in this single file demo
    // Ideally use promises or async/await with mysql2/promise
    const promises = orders.map(order => {
      return new Promise((resolve) => {
        db.query('SELECT * FROM order_items WHERE order_id = ?', [order.id], (err, items) => {
           order.items = items ? items.map(i => ({
             id: i.product_id,
             name: i.product_name,
             quantity: i.quantity,
             price: parseFloat(i.price)
           })) : [];
           order.orderCode = order.order_code;
           order.totalPrice = parseFloat(order.total_price);
           order.bonusUsed = parseFloat(order.bonus_used);
           order.phoneNumber = order.phone_number;
           order.userId = order.user_nickname;
           resolve(order);
        });
      });
    });

    Promise.all(promises).then(allOrders => {
      if (role !== 'admin' && user_id) {
         allOrders = allOrders.filter(o => o.user_nickname === user_id);
      }
      res.json(allOrders);
    });
  });
});

app.post('/api/orders', (req, res) => {
  const { userId, phoneNumber, items, totalPrice, bonusUsed, orderCode } = req.body;
  
  db.getConnection((err, conn) => {
    if (err) return res.status(500).json({ error: err.message });
    conn.beginTransaction(err => {
        if (err) { conn.release(); return res.status(500).json({error: err.message}); }

        conn.query('SELECT id FROM users WHERE email = ?', [userId], (err, users) => {
             if (err || users.length === 0) { 
                 conn.rollback(() => conn.release());
                 return res.status(400).json({error: 'User not found'});
             }
             const fUserId = users[0].id;

             const sqlOrder = 'INSERT INTO orders (user_id, user_nickname, phone_number, total_price, bonus_used, order_code, status) VALUES (?, ?, ?, ?, ?, ?, ?)';
             conn.query(sqlOrder, [fUserId, userId, phoneNumber, totalPrice, bonusUsed, orderCode, 'pending'], (err, result) => {
                if (err) { conn.rollback(() => conn.release()); return res.status(500).json({error: err.message}); }
                const orderId = result.insertId;
                
                const itemValues = items.map(item => [orderId, item.id || 0, item.name, item.quantity, item.price]);
                if (itemValues.length === 0) { // Should not happen but safe handling
                     conn.commit(err => { conn.release(); });
                     return res.json({ id: orderId });
                }

                conn.query('INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES ?', [itemValues], (err) => {
                    if (err) { conn.rollback(() => conn.release()); return res.status(500).json({error: err.message}); }
                    
                     if (bonusUsed > 0) {
                         conn.query('UPDATE users SET balance = balance - ? WHERE id = ?', [bonusUsed, fUserId], (err) => {
                             if (err) { conn.rollback(() => conn.release()); return res.status(500).json({error: err.message}); }
                             conn.commit(err => { conn.release(); res.json({ message: 'Order created', id: orderId }); });
                         });
                     } else {
                         conn.commit(err => { conn.release(); res.json({ message: 'Order created', id: orderId }); });
                     }
                });
             });
        });
    });
  });
});

app.put('/api/orders/:id/status', (req, res) => {
  const { status } = req.body;
  const orderId = req.params.id;
  
  db.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.query('SELECT * FROM orders WHERE id = ?', [orderId], (err, results) => {
        const order = results[0];
        if (!order) return res.json({ message: 'Updated' });

        const price = parseFloat(order.total_price);
        const bonus = parseFloat(order.bonus_used);

        if (status === 'approved') {
            const reward = price * 0.01;
            db.query('UPDATE users SET balance = balance + ? WHERE id = ?', [reward, order.user_id]);
        } else if (status === 'rejected' && bonus > 0) {
            db.query('UPDATE users SET balance = balance + ? WHERE id = ?', [bonus, order.user_id]);
        }
        res.json({ message: 'Status updated' });
    });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
