# SwiftStore – Smart Campus Queue Management & Pre-Ordering System

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5.7-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-orange.svg)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

> **SwiftStore** is a Smart Pre-Order and Queue Management System designed specifically for college canteens and campus stores. It eliminates the chaotic 20-minute break rush, prevents payment confusion and unpaid item distribution, and streamlines kitchen dispatch operations.

---

## 1. Problem & Solution

### The Campus Problem
During short college breaks (such as the 20-minute morning break), hundreds of students rush to the campus canteen simultaneously. This creates:
* Bottlenecks and long, exhausting queues.
* Order mix-ups and delayed meal preparation.
* Payment chaos and items handed over without verified payments.
* Lost break time for students.

### The SwiftStore Solution
1. **Pre-Order Before the Bell**: Students select their favorite snacks, beverages, and meals from their phone before the break, choose their scheduled pickup slot, and complete payment.
2. **Kitchen Preparation in Advance**: The shopkeeper receives orders organized by break slot on their live kitchen dispatch screen, prepares them fresh, and packs them before the bell rings.
3. **Instant QR Counter Pickup**: During the break, students walk up to the express counter, present their digital QR receipt or token (e.g., `#TK-101`), the shopkeeper verifies it in 2 seconds, and hands over the warm meal.

---

## 2. Campus Break Schedule

The system is configured around campus break timings:

| Break Slot | Scheduled Time | Order Cutoff Buffer |
| :--- | :--- | :--- |
| **Morning Break** | `10:50 AM – 11:10 AM` | 10 minutes before start (10:40 AM) |
| **Lunch Break** | `01:00 PM – 02:00 PM` | 15 minutes before start (12:45 PM) |

*All timings and cutoff margins are dynamically configurable by the shopkeeper.*

---

## 3. Key Features

### Student Interface (Mobile-First)
* **Live Campus Break Status**: Instant visibility into the upcoming break timing and whether pre-ordering is currently open.
* **Categorized Food Menu**:
  * 🥨 **Snacks** (Samosas, Kathi Rolls, Sandwiches)
  * 🧃 **Beverages** (Cold Coffee, Masala Chai, Coolers)
  * 🍜 **Instant Noodles** (Cheese Maggi, Ramen)
  * 🥐 **Bakery** (Puffs, Patties, Brownies)
  * 🍱 **Meals** (Mini Thalis, Rice Combos)
  * 🍫 **Other Items** (Chocolates, Energy Bars)
* **Dynamic Cart & Slot Selection**: Automatic server price validation and slot reservation.
* **Secure Payment Gateway**: Integrates Razorpay with cryptographic backend signature verification and local sandbox verification mode.
* **Digital Order Receipt with QR Code**:
  * Unique Order ID and high-contrast Queue Token (e.g. `#TK-101`).
  * Cryptographic QR code generated using zero-dependency vector SVG.
  * Real-time 5-stage live tracking:
    1. `Order Placed`
    2. `Payment Confirmed`
    3. `Preparing in Kitchen`
    4. `Ready for Pickup`
    5. `Collected`

### Shopkeeper Dashboard (Kitchen Command Center)
* **Live Kitchen Dispatch Kanban**:
  * 4 Columns: `New Orders`, `Preparing`, `Ready at Counter`, `Completed`.
  * Visual delay indicators for orders waiting > 10 minutes.
  * Action pipeline buttons: `Start Preparing` ➔ `Mark Ready` ➔ `Mark Collected`.
* **Express QR & Token Counter Scanner**:
  * Fast validation of student's QR code or token number.
  * Verifies payment is completed (`PAID`).
  * Atomically marks order as `COLLECTED` with timestamp.
  * **Strict anti-duplicate collection protection**.
* **Live Analytics & Leaderboard**:
  * Real-time today's revenue, order counts, in-kitchen count, ready count.
  * Leaderboard of today's top-selling items.
* **Break Schedules & Inventory Manager**:
  * Live stock quantity editing and instant `In Stock` / `Sold Out` toggles.
  * Add new food items with photo uploads and prep time estimates.

---

## 4. Technology Stack

* **Frontend**: React 19, React Router v7, Vite 7, Axios, CSS Design System.
* **Backend**: Java 21 / 17, Spring Boot 3.5.7 (Spring Web, Spring Data JPA, Spring Security).
* **Database**: MySQL 8.0 with relational entities.
* **Security**: JWT Authentication (`io.jsonwebtoken`), BCrypt password hashing.

---

## 5. How to Run Locally

### Prerequisites
* **Java**: JDK 17 or 21
* **Node.js**: v18+ and npm
* **MySQL**: running on `localhost:3306` with database `swiftstore`

### Step 1: Backend Setup
```powershell
cd swiftstore-backend

# Set JAVA_HOME if not already configured:
$env:JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-17.0.15.6-hotspot"

# Free port 8080 if previously used:
Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }

# Run Spring Boot application:
.\mvnw.cmd spring-boot:run
```
The backend initializes the database schema, seeds the campus break schedules (`10:50-11:10` and `1:00-2:00`), and seeds the canteen food menu.

### Step 2: Frontend Setup
```powershell
cd swiftstore-frontend

# Start Vite development server:
npm run dev
```
Open your browser at: **`http://localhost:5173/`**

---

## 6. Demo Accounts

* **Campus Student**:
  * Email: `student@swiftstore.com`
  * Password: `student123`
  * Role: `STUDENT`
* **Canteen Shopkeeper**:
  * Email: `admin@swiftstore.com`
  * Password: `admin123`
  * Role: `SHOPKEEPER` / `ADMIN`
