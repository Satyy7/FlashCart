# 🚀 FlashCart – High-Scale Flash Sale System

FlashCart is a production-grade flash sale e-commerce platform built using the MERN stack. It is engineered specifically to handle extreme concurrency scenarios where thousands of users attempt to purchase products simultaneously during flash sales.

This is not a basic CRUD project. It is a system-design-focused application that solves real-world distributed system challenges such as overselling, race conditions, bot attacks, cache stampede, and duplicate payment handling.

---

# 🌐 Live Application

Frontend: https://flashcartapp.vercel.app  
Backend: https://flashcart-backend.onrender.com  
Repository: https://github.com/Satyy7/FlashCart

---

# 🧠 System Design Goals

FlashCart is designed to:

- Prevent overselling during flash sales
- Maintain atomic stock consistency
- Handle thousands of concurrent users
- Prevent bot abuse
- Prevent duplicate order processing
- Reduce database load using caching
- Maintain low latency under heavy traffic

---

# 🛠 Tech Stack

## Frontend
- React.js
- Redux Toolkit
- RTK Query
- Framer Motion (animations)
- Razorpay Integration

## Backend
- Node.js
- Express.js
- MongoDB
- Redis (Upstash - Serverless Redis)
- JWT (Cookie-based authentication)

## Infrastructure
- Vercel (Frontend Deployment)
- Render (Backend Deployment)
- Upstash (Redis Cloud)

---

# ⚡ High-Scale Engineering Features

## 1️⃣ HashMap-Based Cart (O(1) Operations)

Cart operations are implemented using a HashMap-style structure to ensure:
- O(1) item lookup
- O(1) quantity updates
- Efficient state mutation under heavy load

---

## 2️⃣ Redis Caching Layer (Upstash)

Product data is cached using Redis to:
- Reduce MongoDB read pressure
- Improve response latency
- Handle high read concurrency during flash sales

---

## 3️⃣ Redis Distributed Lock (Dogpile Prevention)

Implemented Redis-based distributed locking to prevent:
- Cache stampede
- Dogpile effect
- Concurrent stock mutation race conditions

Ensures only one process recalculates critical resources at a time.

---

## 4️⃣ Atomic Stock Validation (Oversell Prevention)

Stock is validated atomically during checkout to prevent:
- Double spending
- Negative inventory states
- Race condition overselling

Guarantees strict inventory consistency.

---

## 5️⃣ Per-User Purchase Limits

Each product enforces a quantity limit per user to:
- Prevent bot hoarding
- Ensure fair product distribution
- Maintain flash sale integrity

---

## 6️⃣ Idempotency Key System

Checkout requests support idempotency keys to prevent duplicate order creation caused by:
- Network retries
- Payment retries
- Double-click submissions

Ensures safe and repeatable transactions.

---

## 7️⃣ Redis-Based Sliding Window Rate Limiter

Distributed sliding window rate limiter implemented using Redis to prevent:
- Bot attacks
- API abuse
- Checkout spamming

Works across distributed server instances.

---

## 8️⃣ Graph-Based Related Product Modeling

Products are modeled using a Graph data structure to enable:
- Intelligent recommendations
- Relationship-based product traversal
- Efficient "You May Also Like" suggestions

---

# 🔐 Authentication Architecture

FlashCart uses secure cookie-based JWT authentication:

- httpOnly cookies
- secure: true (HTTPS only)
- sameSite: "none" (cross-domain support)
- CORS with credentials enabled
- Express proxy trust enabled for production

Frontend sends requests with:
credentials: "include"

---

# 💳 Payment Integration

Integrated Razorpay with:

- Secure server-side order creation
- Signature verification
- Idempotent order confirmation
- Duplicate request handling

---

# 📂 Project Structure

FlashCart/

├── frontend/  
│   ├── src/  
│   ├── public/  
│   ├── vercel.json  
│   └── package.json  

├── backend/  
│   ├── config/  
│   ├── controllers/  
│   ├── routes/  
│   ├── middleware/  
│   ├── models/  
│   ├── utils/  
│   └── package.json  

---

# 🧪 Local Development Setup

## 1️⃣ Clone Repository

```
git clone https://github.com/Satyy7/FlashCart.git
cd FlashCart
```

---

## 2️⃣ Backend Setup

```
cd backend
npm install
```

Create `.env` file inside backend folder:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
RAZORPAY_KEY_ID=your_key
RAZORPAY_KEY_SECRET=your_secret
REDIS_URL=your_upstash_redis_url
```

Start backend:

```
npm run dev
```

---

## 3️⃣ Frontend Setup

```
cd frontend
npm install
```

Create `.env` file inside frontend folder:

```
VITE_API_URL=http://localhost:5000
```

Start frontend:

```
npm run dev
```

---

# 🚀 Deployment Configuration

## Vercel (Frontend)

Add `vercel.json` in frontend root:

```
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

Add Environment Variable in Vercel:

```
VITE_API_URL=https://flashcart-backend.onrender.com
```

---

## Render (Backend)

Set environment variables:

```
MONGO_URI
JWT_SECRET
RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET
REDIS_URL
```

Enable CORS:

```
app.use(cors({
  origin: ["https://flashcartapp.vercel.app"],
  credentials: true
}));
```

Enable proxy trust:

```
app.set("trust proxy", 1);
```

Cookie configuration:

```
res.cookie("jwt", token, {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  maxAge: 30 * 24 * 60 * 60 * 1000
});
```

---

# 📈 Scalability Strategy

FlashCart handles high concurrency using:

- Redis caching
- Atomic inventory validation
- Distributed locking
- Sliding window rate limiting
- Idempotent order handling
- Optimized database queries

This ensures safe handling of flash sale traffic spikes.

---

# 🔥 Engineering Challenges Solved

- Race condition during stock deduction
- Cross-domain cookie authentication setup
- Cache stampede prevention
- Bot rate limiting
- Idempotent checkout logic
- Production CORS and cookie configuration

---

# 🚀 Future Improvements

- Horizontal scaling with load balancer
- Event-driven order processing
- Kafka-based inventory updates
- Multi-region Redis replication
- Real-time flash sale synchronization

---

# 👨‍💻 Author

Sai Satya Vardhan  
BTech Computer Science  
Distributed Systems & System Design Enthusiast

---

# ⭐ Final Note

FlashCart is built as a high-scale flash sale simulation system demonstrating practical distributed systems principles implemented within a MERN architecture.
