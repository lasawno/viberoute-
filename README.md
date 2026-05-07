# VibeRoute - Smart Truck Routing with Live Traffic Alerts

A real-time truck routing application with live traffic alerts, truck-specific route optimization, and smart navigation features.

## Features

- **Live Traffic Alerts**: Real-time notifications for accidents, congestion, and road hazards
- **Truck-Specific Routing**: Route optimization based on vehicle dimensions, weight, and cargo restrictions
- **Real-time Map**: Interactive Mapbox map with traffic layer and incident overlays
- **Smart Alerts**: Severity-based alert system (critical, warning, info)
- **Socket.io Integration**: Real-time WebSocket communication for instant alert updates
- **Truck Profile Management**: Create and manage multiple truck profiles with different constraints

## Project Structure

```
viberoute-/
├── backend/                 # Node.js + Express backend
│   ├── src/
│   │   ├── config/         # Database and config files
│   │   ├── models/         # MongoDB schemas
│   │   ├── services/       # Business logic services
│   │   ├── routes/         # API endpoints
│   │   ├── socket/         # Socket.io handlers
│   │   └── server.ts       # Main server file
│   └── package.json
│
└── frontend/                # React + TypeScript frontend
    ├── src/
    │   ├── pages/          # Page components
    │   ├── components/     # Reusable UI components
    │   ├── services/       # API and WebSocket services
    │   ├── store/          # Zustand state management
    │   ├── hooks/          # Custom React hooks
    │   ├── types/          # TypeScript interfaces
    │   ├── styles/         # Global CSS
    │   ├── App.tsx         # Main app component
    │   └── main.tsx        # React entry point
    ├── index.html
    └── package.json
```

## Prerequisites

- Node.js 16+ 
- npm or yarn
- MongoDB (local or Atlas)
- Mapbox Account (free tier available)

## Setup Instructions

### 1. Backend Setup

```bash
cd backend
npm install

# Create .env file from template
cp .env.example .env

# Add your Mapbox tokens to .env
# MAPBOX_ACCESS_TOKEN=your_token_here
```

### 2. Frontend Setup

```bash
cd frontend
npm install

# Create .env file from template
cp .env.example .env

# Add configuration to .env
# VITE_MAPBOX_TOKEN=your_token_here
```

### 3. MongoDB Setup

If using MongoDB locally:
```bash
mongod
```

Or use MongoDB Atlas: https://www.mongodb.com/cloud/atlas

### 4. Get Mapbox Token

1. Sign up at https://account.mapbox.com/auth/signup/
2. Go to Account > Tokens
3. Create a new token with `public` scope
4. Add to both `.env` files

## Running the Application

### Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Backend will start at `http://localhost:3001`

### Terminal 2 - Frontend:
```bash
cd frontend
npm run dev
```

Frontend will start at `http://localhost:5173`

## Key Features

### Live Alerts
- Real-time incident detection from Mapbox
- Alert deduplication and caching
- Severity-based filtering (critical, warning, info)
- Auto-expiration after 2 hours

### Truck Restrictions
- Bridge clearance height validation
- Weight limit checking
- Hazmat route restrictions
- Toll road awareness

### Real-time Communication
- Socket.io for instant alert broadcast
- Location-based alert subscription
- Multi-client synchronization

## Building for Production

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
```

## Tech Stack

**Backend:**
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- Socket.io
- Mapbox API

**Frontend:**
- React 18
- TypeScript
- Vite
- Mapbox GL JS
- Zustand (state management)
- Axios (HTTP client)
- Tailwind CSS

## License

MIT