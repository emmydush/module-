# Smart Inventory Management System

A comprehensive inventory management system built with Node.js, Express, PostgreSQL, and EJS.

## Features

- User Authentication (Login, Signup, Password Reset)
- Product Management (Create, Read, Update, Delete)
- Sales Point of Sale (POS) System
- Purchase Management
- Supplier and Customer Management
- Expense Tracking
- Reporting System
- Settings and Configuration

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript, Bootstrap 5
- **Backend**: Node.js, Express.js
- **Authentication**: JWT
- **Database**: PostgreSQL
- **Template Engine**: EJS

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm (v6 or higher)

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd smart-inventory
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up the database:
   - Make sure PostgreSQL is installed and running
   - Connect to PostgreSQL: `psql -U postgres`
   - Create the database: `CREATE DATABASE smart_inventory;`
   - Connect to the database: `\c smart_inventory`

4. Set up environment variables:
   Create a `.env` file in the root directory and configure the following variables:
   ```
   PORT=3000
   JWT_SECRET=your_jwt_secret_key
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=smart_inventory
   DB_USER=your_db_username
   DB_PASSWORD=your_db_password
   ```

5. Run database migrations:
   ```bash
   npm run migrate
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

7. Visit `http://localhost:3000` in your browser

## Project Structure

```
smart-inventory/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── middleware/      # Custom middleware
├── migrations/      # Database migration scripts
├── models/          # Database models
├── public/          # Static assets (CSS, JS, Images)
│   ├── css/         # Stylesheets
│   ├── js/          # JavaScript files
│   └── images/      # Image assets
├── routes/          # Route definitions
├── scripts/         # Utility scripts
├── views/           # EJS templates
│   ├── auth/        # Authentication views
│   ├── dashboard/   # Dashboard views
│   ├── products/    # Product management views
│   └── layouts/     # Layout templates
├── .env             # Environment variables
├── package.json     # Project dependencies
└── server.js        # Entry point
```

## Authentication Flow

1. **Login Page** - Users enter email and password
2. **Signup Page** - Admin-only registration for new businesses
3. **Forgot Password** - Password reset functionality
4. **Reset Password** - Set new password with token

## Main Application Modules

1. **Dashboard** - Overview of key metrics
2. **Product Management** - Manage inventory items
3. **POS System** - Process sales transactions
4. **Sales History** - View past transactions
5. **Purchase Management** - Track supplier orders
6. **Supplier Management** - Maintain supplier information
7. **Customer Management** - Manage customer database
8. **Expense Tracking** - Record business expenses
9. **Reporting** - Generate sales and inventory reports
10. **Settings** - Configure system preferences

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

This project is licensed under the MIT License.