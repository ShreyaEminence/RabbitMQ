# Mini E-Commerce Frontend

A modern, responsive e-commerce frontend built with Next.js, TypeScript, and Tailwind CSS.

## Features

- 🛍️ Product catalog display
- 💳 Order placement functionality
- 📱 Responsive design
- ⚡ Fast loading with Next.js
- 🎨 Modern UI with Tailwind CSS
- 🔧 TypeScript for type safety

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **State Management**: React Hooks

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3001](http://localhost:3001) in your browser.

## API Integration

This frontend connects to the following backend endpoints:

- `GET http://localhost:3000/products` - Fetch all products
- `POST http://localhost:3000/order` - Place an order

## Project Structure

```
src/
├── app/
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Main product store page
│   └── globals.css     # Global styles
├── components/
│   └── ProductCard.tsx # Product card component
└── types/
    └── index.ts        # TypeScript interfaces
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Environment Variables

No environment variables are required for basic functionality. The API endpoints are hardcoded to `localhost:3000`.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).