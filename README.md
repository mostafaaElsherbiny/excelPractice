# Excel Practice - Product Management System

A full-stack application for managing products with Excel import/export functionality.

## Features

- ✅ Create, Read, Update, Delete (CRUD) operations for products
- 📊 Import products from Excel files (.xlsx, .xls)
- 🔒 Unique product name validation
- ⚠️ Duplicate detection (in Excel file and database)
- 🎨 Modern, responsive UI built with React and Tailwind CSS
- 🚀 RESTful API built with ASP.NET Core

## Tech Stack

### Backend
- ASP.NET Core 10.0
- Entity Framework Core
- SQLite Database
- ClosedXML (Excel processing)

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Axios

## Getting Started

### Prerequisites
- .NET 10.0 SDK
- Node.js (v18 or higher)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd MyWebApi
```

2. Restore dependencies:
```bash
dotnet restore
```

3. Apply database migrations:
```bash
dotnet ef database update
```

4. Run the API:
```bash
dotnet run
```

The API will be available at `http://localhost:5299`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Excel Import Format

The Excel file should have the following format:

| Name | Price |
|------|-------|
| Product Name 1 | 10.99 |
| Product Name 2 | 25.50 |

- First row must contain headers (Name, Price)
- Product names must be unique
- Price should be a valid decimal number

## API Endpoints

- `GET /api/products` - Get all products
- `GET /api/products/{id}` - Get product by ID
- `POST /api/products` - Create new product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product
- `POST /api/products/import` - Import products from Excel file

## Project Structure

```
excelPractice/
├── MyWebApi/              # Backend API
│   ├── Controllers/       # API controllers
│   ├── Data/             # Database context
│   ├── Models/           # Data models
│   ├── Repositories/     # Data access layer
│   ├── Services/         # Business logic
│   └── Migrations/       # Database migrations
├── frontend/             # Frontend React app
│   ├── src/
│   │   ├── App.tsx      # Main application component
│   │   └── main.tsx     # Entry point
│   └── public/
└── products.xlsx         # Sample Excel file
```

## License

MIT
