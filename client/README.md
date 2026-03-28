# QanoonBridge Client (Next.js + TypeScript)

This is the modernized frontend for QanoonBridge, migrated from React (Vite) to Next.js 16 (App Router) with TypeScript.

## 🚀 Key Features
- **Modern UI**: Built with Tailwind CSS, Framer Motion, and Lucide Icons for a premium, high-fidelity experience.
- **TypeScript**: Fully typed interfaces for all API response and application states.
- **App Router**: Optimized routing and performance using Next.js App Router.
- **Geofencing Ready**: Integrated support for location-aware lawyer matching.
- **Multi-Tenant Support**: Built-in architecture for tenant isolation and role-based access control.

## 📁 Project Structure
- `src/app/`: App Router pages and layouts.
- `src/components/`: Reusable UI primitives and layout components.
- `src/context/`: Global state management (Auth, etc.).
- `src/services/api.ts`: API communication layer using Axios.
- `src/types/`: Centralized TypeScript interfaces aligned with the backend.
- `src/utils/`: Utility functions like conditional class merging (`cn`).

## 🛠 Tech Stack
- **Framework**: [Next.js](https://nextjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Forms**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Notifications**: [React Hot Toast](https://react-hot-toast.com/)

## 🔌 API Integration
The client is configured to connect to the backend at `http://localhost:5000/api/v1` (configurable via `.env`).

## 🚦 Getting Started
1. Install dependencies: `npm install`
2. Run development server: `npm run dev`
3. Build for production: `npm run build`
