# Real Estate Frontend

## Overview

Modern web application built with **Next.js 14** and **TypeScript** for managing real estate properties. Features an design with full CRUD operations, reservation system, and Spanish language UI.

## Technologies Used

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS 3** - Utility-first CSS framework
- **Lucide React** - Modern icon library
- **React 18** - UI library

## Features

- property listing with category filters
- Property detail pages with image gallery
- Reservation system with availability calendar
- Owner management with CRUD operations
- Price history tracking
- Responsive design for all devices
- Spanish language UI

## Project Structure

```
web/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx            # Home page (property listing)
│   │   ├── layout.tsx          # Root layout with navbar/footer
│   │   ├── owners/
│   │   │   └── page.tsx        # Owner management
│   │   ├── properties/
│   │   │   ├── new/
│   │   │   │   └── page.tsx    # Create property form
│   │   │   └── [id]/
│   │   │       ├── page.tsx    # Property detail & reservations
│   │   │       └── edit/
│   │   │           └── page.tsx # Edit property form
│   │   └── analytics/
│   │       └── page.tsx        # Analytics dashboard
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx      # Navigation bar
│   │   │   └── Footer.tsx      # Site footer
│   │   └── ui/
│   │       ├── PropertyCard.tsx # Property card with carousel
│   │       ├── FilterPanel.tsx  # Category filter pills
│   │       └── ConfirmModal.tsx # Confirmation modal
│   │
│   ├── services/
│   │   ├── propertyService.ts  # Property API calls
│   │   ├── ownerService.ts     # Owner API calls
│   │   ├── reservationService.ts # Reservation API calls
│   │   └── index.ts            # Barrel export
│   │
│   ├── types/
│   │   └── index.ts            # TypeScript interfaces
│   │
│   └── lib/
│       └── utils.ts            # Utility functions
│
├── public/                     # Static assets
├── next.config.mjs             # Next.js configuration
├── tailwind.config.ts          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Home page with hero search and property grid |
| `/owners` | Owner management with cards and modals |
| `/properties/new` | Create new property form |
| `/properties/[id]` | Property detail with gallery and reservations |
| `/properties/[id]/edit` | Edit property form |
| `/analytics` | Analytics dashboard |

## Local Setup

### Prerequisites

- Node.js 18+ (recommended: 20+)
- npm or yarn
- Backend API running on port 3000

### Step 1: Navigate to Frontend Directory

```bash
cd web
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure API Connection

The frontend connects to the backend API via proxy. Configuration is in `next.config.mjs`:

```javascript
async rewrites() {
  return [
    {
      source: '/api/:path*',
      destination: 'http://localhost:3000/api/:path*',
    },
  ];
}
```

### Step 4: Run Development Server

```bash
npm run dev -- -p 5000 -H 0.0.0.0
```

### Step 5: Open in Browser

Navigate to: `http://localhost:5000`

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Production Build

```bash
# Build the application
npm run build

# Start production server
npm run start -- -p 5000 -H 0.0.0.0
```

## API Services

### Property Service (`services/propertyService.ts`)

```typescript
// Available methods
getAll(filters?)      // List properties with filters
getById(id)           // Get single property
create(data)          // Create new property
update(id, data)      // Update property
changePrice(id, price) // Update price (creates trace)
addImage(id, imageData) // Add image to property
```

### Owner Service (`services/ownerService.ts`)

```typescript
// Available methods
getAll()              // List all owners
getById(id)           // Get single owner
create(data)          // Create new owner
update(id, data)      // Update owner
delete(id)            // Delete owner
```

### Reservation Service (`services/reservationService.ts`)

```typescript
// Available methods
getByProperty(propertyId)           // Get property reservations
create(propertyId, data)            // Create reservation
cancel(propertyId, reservationId)   // Cancel reservation
```

## TypeScript Interfaces

```typescript
interface Property {
  idProperty: string;
  name: string;
  address: string;
  price: number;
  codeInternal: string;
  year: number;
  idOwner: string;
  owner?: Owner;
  images?: PropertyImage[];
}

interface Owner {
  idOwner: string;
  name: string;
  address: string;
  photo?: string;
  birthday: string;
}

interface Reservation {
  idReservation: string;
  idProperty: string;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
}
```

## Design System

### Colors 

- **Primary**: `#FF5A5F`
- **Text**: `#222222` (Dark gray)
- **Background**: `#FFFFFF` (White)
- **Border**: `#DDDDDD` (Light gray)

### Typography

- **Font**: System font stack (San Francisco, Segoe UI, etc.)
- **Headings**: Bold, dark gray
- **Body**: Regular weight, readable size

### Currency

All prices are displayed in **Colombian Pesos (COP)** using:
```typescript
new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0
}).format(price)
```

## Responsive Design

The UI is fully responsive:
- **Mobile**: Single column layout, touch-friendly
- **Tablet**: 2-column property grid
- **Desktop**: 3-4 column property grid

## Browser Support

- Chrome 90+
- Firefox 90+
- Safari 14+
- Edge 90+

## Author

Developed as part of a technical demonstration for Senior .NET Developer position.
