# Department Digital Form Management System

A comprehensive digital form management system designed for departments to efficiently manage material requests, repair orders, and approvals with role-based access control and audit logging.

## Overview

The Department Digital Form Management System is a full-stack web application built with **Laravel** (backend) and **Vue.js/TypeScript** (frontend) that streamlines the process of submitting, managing, and approving various forms within departments.

## Features

- **Material Request Management**: Submit and track material requests with approval workflows
- **Repair Order System**: Create and manage repair orders for equipment and facilities
- **Approval Workflow**: Multi-level approval process with customizable workflows
- **Role-Based Access Control**: Department-specific permissions and user roles
- **Audit Logging**: Complete audit trail of all form submissions and approvals
- **Nepali Date Support**: Built-in support for Nepali calendar dates
- **User Management**: Comprehensive user and department management system
- **Site Settings**: Configurable system settings for site customization

## Tech Stack

### Backend
- **Framework**: Laravel 11
- **Language**: PHP 8.2+
- **Database**: MySQL/PostgreSQL
- **Package Manager**: Composer

### Frontend
- **Framework**: Vue.js 3
- **Language**: TypeScript
- **Build Tool**: Vite
- **Package Manager**: npm

## Project Structure

```
├── app/
│   ├── Http/Controllers/      # API controllers
│   ├── Models/                # Eloquent models
│   ├── Services/              # Business logic
│   ├── Helpers/               # Helper functions
│   └── Providers/             # Service providers
├── config/                    # Configuration files
├── database/
│   ├── migrations/            # Database migrations
│   ├── factories/             # Model factories
│   └── seeders/               # Database seeders
├── routes/                    # API and web routes
├── resources/                 # Views and assets
├── frontend/                  # Vue.js TypeScript frontend
│   ├── src/                   # Source code
│   ├── public/                # Static assets
│   └── vite.config.ts         # Vite configuration
└── storage/                   # Application storage
```

## Installation

### Prerequisites
- PHP 8.2 or higher
- Node.js 18+ and npm
- Composer
- MySQL/PostgreSQL

### Backend Setup

1. Clone the repository:
```bash
git clone https://github.com/sitalmahato00/Department-Digital-Form-Management-System.git
cd Department-Digital-Form-Management-System
```

2. Install PHP dependencies:
```bash
composer install
```

3. Copy environment file:
```bash
cp .env.example .env
```

4. Generate application key:
```bash
php artisan key:generate
```

5. Run migrations:
```bash
php artisan migrate
```

6. Seed the database (optional):
```bash
php artisan db:seed
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

## Running the Application

### Development

1. Start Laravel development server:
```bash
php artisan serve
```

2. In another terminal, start the frontend dev server:
```bash
cd frontend
npm run dev
```

3. Access the application at `http://localhost:5173`

### Production

1. Build frontend:
```bash
cd frontend
npm run build
```

2. Start Laravel with:
```bash
php artisan serve --env=production
```

## Database Models

- **User**: System users with roles and permissions
- **Department**: Department information and hierarchy
- **MaterialRequest**: Material request submissions
- **MaterialRequestItem**: Individual items in material requests
- **RepairOrder**: Repair order submissions
- **RepairOrderItem**: Individual repair items
- **Approval**: Approval records and workflows
- **AuditLog**: Audit trail for tracking changes
- **SiteSetting**: System configuration settings

## Testing

Run tests with:
```bash
php artisan test
```

## Configuration

Key configuration files:
- `config/app.php` - Application settings
- `config/database.php` - Database connection
- `config/auth.php` - Authentication settings
- `config/permission.php` - Permission configuration

## Support

For issues and questions, please open an issue on GitHub or contact the development team.

## License

This project is licensed under the MIT License - see the LICENSE file for details.
