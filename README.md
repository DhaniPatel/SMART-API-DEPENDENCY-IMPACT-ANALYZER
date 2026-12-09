# Smart API Dependency Impact Analyzer

An enterprise-grade application for discovering Express APIs, mapping their dependencies, and assessing the impact of API changes.

## Prerequisites

- Node.js 20 or later
- npm 10 or later
- MongoDB Community Edition or a MongoDB Atlas connection

## Installation

1. Copy `server/.env.example` to `server/.env` and supply secure values.
2. Install dependencies with `npm run install:all`.
3. Start MongoDB.
4. Start the backend with `npm run dev:server`.
5. Start the frontend with `npm run dev:client`.

The client runs on `http://localhost:5173` and the API listens on `http://localhost:5000` by default.

## Current phase

Phase 1 project setup is complete. Domain modules and business workflows are intentionally not implemented yet.
