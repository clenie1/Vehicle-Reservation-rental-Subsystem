const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const session = require("express-session");

const app = express();
const port = 5000;

// Middleware
app.use(bodyParser.json());
app.use(express.json());

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Session setup
app.use(
  session({
    secret: "mysessionsecret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      maxAge: 1000 * 60 * 60,
    },
  })
);

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "vrs",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Database connection error:", err);
    process.exit(1);
  } else {
    console.log("✅ Database Connected Successfully");
  }
});

// ==================== AUTHENTICATION ENDPOINTS ====================

// REGISTER
app.post("/api/Create_account", async (req, res) => {
  console.log("📝 Registration request:", req.body);
  
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ 
      success: false,
      message: "Username and password are required" 
    });
  }

  if (password.length < 4) {
    return res.status(400).json({ 
      success: false,
      message: "Password must be at least 4 characters" 
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const checkSql = "SELECT * FROM users WHERE user_name = ?";
    db.query(checkSql, [username], (checkErr, checkResult) => {
      if (checkErr) {
        console.error("❌ Check error:", checkErr);
        return res.status(500).json({ 
          success: false,
          message: "Database error" 
        });
      }
      
      if (checkResult.length > 0) {
        return res.status(400).json({ 
          success: false,
          message: "Username already taken" 
        });
      }
      
      const sql = "INSERT INTO users (user_name, password, role) VALUES (?, ?, ?)";
      
      db.query(sql, [username, hashedPassword, role || "staff"], (err, result) => {
        if (err) {
          console.error("❌ Insert error:", err);
          return res.status(500).json({ 
            success: false,
            message: "Database error: " + err.message
          });
        }
        
        console.log("✅ User created successfully:", username);
        res.status(201).json({ 
          success: true,
          message: "Account created successfully! Please login." 
        });
      });
    });
  } catch (error) {
    console.error("❌ Server error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error during registration" 
    });
  }
});

// LOGIN
app.post("/api/login", async (req, res) => {
  console.log("🔐 Login attempt:", req.body.username);
  
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ 
      success: false,
      message: "Username and password are required" 
    });
  }

  const sql = "SELECT * FROM users WHERE user_name = ?";

  db.query(sql, [username], async (err, result) => {
    if (err) {
      console.error("❌ Database error:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }

    if (result.length === 0) {
      return res.status(401).json({ 
        success: false,
        message: "Invalid Username or Password" 
      });
    }

    const user = result[0];
    
    try {
      const isValidPassword = await bcrypt.compare(password, user.password);
      
      if (isValidPassword) {
        req.session.user = {
          username: user.user_name,
          role: user.role
        };

        console.log("✅ Login successful:", username);
        res.json({ 
          success: true,
          message: "Login Successful",
          user: {
            username: user.user_name,
            role: user.role
          }
        });
      } else {
        res.status(401).json({ 
          success: false,
          message: "Invalid Username or Password" 
        });
      }
    } catch (error) {
      console.error("❌ Password comparison error:", error);
      res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
  });
});

// LOGOUT
app.post("/api/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ 
        success: false,
        message: "Logout failed" 
      });
    }
    res.json({ 
      success: true,
      message: "Logged out successfully" 
    });
  });
});

// GET current user
app.get("/api/me", (req, res) => {
  if (req.session.user) {
    res.json({ 
      success: true,
      user: req.session.user 
    });
  } else {
    res.status(401).json({ 
      success: false,
      message: "Not logged in" 
    });
  }
});

// GET all users
app.get("/api/users", (req, res) => {
  const sql = "SELECT user_name, role FROM users ORDER BY user_name";
  
  db.query(sql, (err, result) => {
    if (err) {
      console.error("❌ Error fetching users:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    res.json({ 
      success: true,
      data: result 
    });
  });
});

// ==================== CUSTOMER CRUD ====================

app.get("/api/customers", (req, res) => {
  const sql = "SELECT * FROM customer ORDER BY full_name";
  
  db.query(sql, (err, result) => {
    if (err) {
      console.error("❌ Error fetching customers:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    res.json({ 
      success: true,
      data: result 
    });
  });
});

app.get("/api/customers/:id", (req, res) => {
  const sql = "SELECT * FROM customer WHERE national_id = ?";
  
  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.error("❌ Error fetching customer:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    if (result.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Customer not found" 
      });
    }
    res.json({ 
      success: true,
      data: result[0] 
    });
  });
});

app.post("/api/customers", (req, res) => {
  const { national_id, full_name, phone, email, address } = req.body;
  
  if (!national_id || !full_name || !phone) {
    return res.status(400).json({ 
      success: false,
      message: "national_id, full_name, and phone are required" 
    });
  }
  
  const sql = "INSERT INTO customer (national_id, full_name, phone, email, address) VALUES (?, ?, ?, ?, ?)";
  
  db.query(sql, [national_id, full_name, phone, email, address], (err, result) => {
    if (err) {
      console.error("❌ Error creating customer:", err);
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ 
          success: false,
          message: "Customer with this national_id already exists" 
        });
      }
      return res.status(500).json({ 
        success: false,
        message: "Database error" 
      });
    }
    res.status(201).json({ 
      success: true,
      message: "Customer created successfully", 
      national_id 
    });
  });
});

app.put("/api/customers/:id", (req, res) => {
  const { full_name, phone, email, address } = req.body;
  const sql = "UPDATE customer SET full_name = ?, phone = ?, email = ?, address = ? WHERE national_id = ?";
  
  db.query(sql, [full_name, phone, email, address, req.params.id], (err, result) => {
    if (err) {
      console.error("❌ Error updating customer:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Customer not found" 
      });
    }
    res.json({ 
      success: true,
      message: "Customer updated successfully" 
    });
  });
});

app.delete("/api/customers/:id", (req, res) => {
  const sql = "DELETE FROM customer WHERE national_id = ?";
  
  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.error("❌ Error deleting customer:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Customer not found" 
      });
    }
    res.json({ 
      success: true,
      message: "Customer deleted successfully" 
    });
  });
});

// ==================== VEHICLES CRUD ====================

app.get("/api/vehicles", (req, res) => {
  const sql = "SELECT * FROM vehicles ORDER BY brand, model";
  
  db.query(sql, (err, result) => {
    if (err) {
      console.error("❌ Error fetching vehicles:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    res.json({ 
      success: true,
      data: result 
    });
  });
});

app.get("/api/vehicles/available", (req, res) => {
  const sql = `
    SELECT v.* FROM vehicles v
    WHERE v.plate_number NOT IN (
      SELECT DISTINCT vehicle_plate FROM reservation_rental 
      WHERE rental_status = 'Active'
    )
  `;
  
  db.query(sql, (err, result) => {
    if (err) {
      console.error("❌ Error fetching available vehicles:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    res.json({ 
      success: true,
      data: result 
    });
  });
});

app.get("/api/vehicles/:plate", (req, res) => {
  const sql = "SELECT * FROM vehicles WHERE plate_number = ?";
  
  db.query(sql, [req.params.plate], (err, result) => {
    if (err) {
      console.error("❌ Error fetching vehicle:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    if (result.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Vehicle not found" 
      });
    }
    res.json({ 
      success: true,
      data: result[0] 
    });
  });
});

app.post("/api/vehicles", (req, res) => {
  const { plate_number, brand, model, year, vehicle_type, purchase_price_status } = req.body;
  
  if (!plate_number || !brand || !model) {
    return res.status(400).json({ 
      success: false,
      message: "plate_number, brand, and model are required" 
    });
  }
  
  const sql = "INSERT INTO vehicles (plate_number, brand, model, year, vehicle_type, purchase_price_status) VALUES (?, ?, ?, ?, ?, ?)";
  
  db.query(sql, [plate_number, brand, model, year, vehicle_type, purchase_price_status], (err, result) => {
    if (err) {
      console.error("❌ Error creating vehicle:", err);
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({ 
          success: false,
          message: "Vehicle with this plate_number already exists" 
        });
      }
      return res.status(500).json({ 
        success: false,
        message: "Database error" 
      });
    }
    res.status(201).json({ 
      success: true,
      message: "Vehicle created successfully", 
      plate_number 
    });
  });
});

app.put("/api/vehicles/:plate", (req, res) => {
  const { brand, model, year, vehicle_type, purchase_price_status } = req.body;
  const sql = "UPDATE vehicles SET brand = ?, model = ?, year = ?, vehicle_type = ?, purchase_price_status = ? WHERE plate_number = ?";
  
  db.query(sql, [brand, model, year, vehicle_type, purchase_price_status, req.params.plate], (err, result) => {
    if (err) {
      console.error("❌ Error updating vehicle:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Vehicle not found" 
      });
    }
    res.json({ 
      success: true,
      message: "Vehicle updated successfully" 
    });
  });
});

app.delete("/api/vehicles/:plate", (req, res) => {
  const sql = "DELETE FROM vehicles WHERE plate_number = ?";
  
  db.query(sql, [req.params.plate], (err, result) => {
    if (err) {
      console.error("❌ Error deleting vehicle:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Vehicle not found" 
      });
    }
    res.json({ 
      success: true,
      message: "Vehicle deleted successfully" 
    });
  });
});

// ==================== RESERVATION CRUD ====================

// GET all reservations - WITH customer and vehicle details
app.get("/api/reservations", (req, res) => {
  const sql = `
    SELECT 
      r.*,
      c.full_name as customer_name,
      c.national_id as customer_id,
      c.phone as customer_phone,
      v.plate_number as vehicle_plate,
      v.brand as vehicle_brand,
      v.model as vehicle_model,
      v.year as vehicle_year,
      v.vehicle_type,
      u.user_name as recorded_by
    FROM reservation_rental r
    LEFT JOIN customer c ON r.customer_id = c.national_id
    LEFT JOIN vehicles v ON r.vehicle_plate = v.plate_number
    LEFT JOIN users u ON r.user_name = u.user_name
    ORDER BY r.reservation_date DESC
  `;
  
  db.query(sql, (err, result) => {
    if (err) {
      console.error("❌ Error fetching reservations:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error",
        error: err.message 
      });
    }
    res.json({ 
      success: true,
      data: result 
    });
  });
});

// GET single reservation
app.get("/api/reservations/:id", (req, res) => {
  const sql = `
    SELECT 
      r.*,
      c.full_name as customer_name,
      c.national_id as customer_id,
      c.phone as customer_phone,
      v.plate_number as vehicle_plate,
      v.brand as vehicle_brand,
      v.model as vehicle_model,
      v.year as vehicle_year,
      v.vehicle_type,
      u.user_name as recorded_by
    FROM reservation_rental r
    LEFT JOIN customer c ON r.customer_id = c.national_id
    LEFT JOIN vehicles v ON r.vehicle_plate = v.plate_number
    LEFT JOIN users u ON r.user_name = u.user_name
    WHERE r.reservation_rental_id = ?
  `;
  
  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.error("❌ Error fetching reservation:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error" 
      });
    }
    if (result.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Reservation not found" 
      });
    }
    res.json({ 
      success: true,
      data: result[0] 
    });
  });
});

// CREATE reservation - FIXED: Don't include reservation_rental_id (auto-increment)
app.post("/api/reservations", (req, res) => {
  console.log("📝 Received reservation data:", req.body);
  
  const {
    customer_id,
    vehicle_plate,
    user_name,
    reservation_date,
    start_date,
    end_date,
    reservation_status,
    rental_date,
    return_date,
    rental_fee,
    rental_status
  } = req.body;
  
  // Validate required fields
  if (!customer_id || !vehicle_plate || !user_name) {
    console.log("❌ Missing required fields");
    return res.status(400).json({ 
      success: false,
      message: "customer_id, vehicle_plate, and user_name are required" 
    });
  }
  
  // First, verify the customer exists
  db.query("SELECT national_id FROM customer WHERE national_id = ?", [customer_id], (err, customerResult) => {
    if (err) {
      console.error("❌ Error checking customer:", err);
      return res.status(500).json({ 
        success: false,
        message: "Database error checking customer"
      });
    }
    
    if (customerResult.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: `Customer with ID '${customer_id}' does not exist` 
      });
    }
    
    // Verify the vehicle exists
    db.query("SELECT plate_number FROM vehicles WHERE plate_number = ?", [vehicle_plate], (err, vehicleResult) => {
      if (err) {
        console.error("❌ Error checking vehicle:", err);
        return res.status(500).json({ 
          success: false,
          message: "Database error checking vehicle"
        });
      }
      
      if (vehicleResult.length === 0) {
        return res.status(400).json({ 
          success: false,
          message: `Vehicle with plate '${vehicle_plate}' does not exist` 
        });
      }
      
      // Verify the user exists
      db.query("SELECT user_name FROM users WHERE user_name = ?", [user_name], (err, userResult) => {
        if (err) {
          console.error("❌ Error checking user:", err);
          return res.status(500).json({ 
            success: false,
            message: "Database error checking user"
          });
        }
        
        if (userResult.length === 0) {
          return res.status(400).json({ 
            success: false,
            message: `User '${user_name}' does not exist. Please login first.` 
          });
        }
        
        // Insert the reservation - DO NOT include reservation_rental_id (auto-increment)
        const sql = `
          INSERT INTO reservation_rental 
          (customer_id, vehicle_plate, user_name, reservation_date, start_date, 
           end_date, reservation_status, rental_date, return_date, rental_fee, rental_status) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const values = [
          customer_id, 
          vehicle_plate, 
          user_name, 
          reservation_date || null,
          start_date || null,
          end_date || null,
          reservation_status || "Pending",
          rental_date || null,
          return_date || null,
          parseFloat(rental_fee) || 0,
          rental_status || "Pending"
        ];
        
        console.log("📝 Inserting reservation with values:", values);
        
        db.query(sql, values, (err, result) => {
          if (err) {
            console.error("❌ Error creating reservation:", err);
            return res.status(500).json({ 
              success: false,
              message: "Database error: " + err.message,
              sqlError: err.sqlMessage
            });
          }
          
          console.log("✅ Reservation created successfully, ID:", result.insertId);
          res.status(201).json({ 
            success: true,
            message: "Reservation created successfully", 
            reservation_rental_id: result.insertId 
          });
        });
      });
    });
  });
});

// UPDATE reservation
app.put("/api/reservations/:id", (req, res) => {
  console.log("📝 Updating reservation ID:", req.params.id);
  console.log("📝 Update data:", req.body);
  
  const {
    customer_id,
    vehicle_plate,
    user_name,
    reservation_date,
    start_date,
    end_date,
    reservation_status,
    rental_date,
    return_date,
    rental_fee,
    rental_status
  } = req.body;
  
  const sql = `
    UPDATE reservation_rental 
    SET customer_id = ?, vehicle_plate = ?, user_name = ?, reservation_date = ?, 
        start_date = ?, end_date = ?, reservation_status = ?, rental_date = ?, 
        return_date = ?, rental_fee = ?, rental_status = ?
    WHERE reservation_rental_id = ?
  `;
  
  db.query(sql, [
    customer_id, vehicle_plate, user_name, reservation_date,
    start_date, end_date, reservation_status, rental_date,
    return_date, rental_fee, rental_status, req.params.id
  ], (err, result) => {
    if (err) {
      console.error("❌ Error updating reservation:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error",
        error: err.message 
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Reservation not found" 
      });
    }
    console.log("✅ Reservation updated successfully");
    res.json({ 
      success: true,
      message: "Reservation updated successfully" 
    });
  });
});

// DELETE reservation
app.delete("/api/reservations/:id", (req, res) => {
  console.log("📝 Deleting reservation ID:", req.params.id);
  
  const sql = "DELETE FROM reservation_rental WHERE reservation_rental_id = ?";
  
  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.error("❌ Error deleting reservation:", err);
      return res.status(500).json({ 
        success: false,
        message: "Server Error",
        error: err.message 
      });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: "Reservation not found" 
      });
    }
    console.log("✅ Reservation deleted successfully");
    res.json({ 
      success: true,
      message: "Reservation deleted successfully" 
    });
  });
});

// ==================== DASHBOARD STATISTICS ====================

app.get("/api/stats", (req, res) => {
  const queries = {
    total_customers: "SELECT COUNT(*) as count FROM customer",
    total_vehicles: "SELECT COUNT(*) as count FROM vehicles",
    total_reservations: "SELECT COUNT(*) as count FROM reservation_rental",
    active_rentals: "SELECT COUNT(*) as count FROM reservation_rental WHERE rental_status = 'Active'",
    total_revenue: "SELECT COALESCE(SUM(rental_fee), 0) as total FROM reservation_rental WHERE rental_status = 'Completed'"
  };
  
  Promise.all([
    new Promise((resolve, reject) => {
      db.query(queries.total_customers, (err, result) => {
        if (err) reject(err);
        else resolve(result[0].count);
      });
    }),
    new Promise((resolve, reject) => {
      db.query(queries.total_vehicles, (err, result) => {
        if (err) reject(err);
        else resolve(result[0].count);
      });
    }),
    new Promise((resolve, reject) => {
      db.query(queries.total_reservations, (err, result) => {
        if (err) reject(err);
        else resolve(result[0].count);
      });
    }),
    new Promise((resolve, reject) => {
      db.query(queries.active_rentals, (err, result) => {
        if (err) reject(err);
        else resolve(result[0].count);
      });
    }),
    new Promise((resolve, reject) => {
      db.query(queries.total_revenue, (err, result) => {
        if (err) reject(err);
        else resolve(result[0].total);
      });
    })
  ])
  .then(([total_customers, total_vehicles, total_reservations, active_rentals, total_revenue]) => {
    res.json({
      success: true,
      data: {
        total_customers,
        total_vehicles,
        total_reservations,
        active_rentals,
        total_revenue
      }
    });
  })
  .catch(err => {
    console.error("❌ Error fetching stats:", err);
    res.status(500).json({ 
      success: false,
      message: "Server Error" 
    });
  });
});

// Health check
app.get("/api/health", (req, res) => {
  db.query("SELECT 1", (err, result) => {
    if (err) {
      res.status(500).json({ 
        status: "ERROR", 
        database: "Not connected",
        error: err.message
      });
    } else {
      res.json({ 
        status: "OK", 
        database: "Connected",
        timestamp: new Date().toISOString()
      });
    }
  });
});

// Start server
app.listen(port, () => {
  console.log(`\n🚀 ========================================`);
  console.log(`✅ Server Running On Port ${port}`);
  console.log(`📍 Frontend: http://localhost:5173`);
  console.log(`🔗 API Base: http://localhost:${port}/api`);
  console.log(`🏥 Health: http://localhost:${port}/api/health`);
  console.log(`========================================\n`);
});