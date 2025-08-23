# E-commerce Discount Demo

This project implements a simple e-commerce store with cart, checkout, and discount code functionalities, including admin APIs for generating discount codes and viewing sales statistics. It consists of a Node.js/Express backend and a React frontend.

## Features

### Backend (Node.js/Express)
- Add items to cart
- Checkout with optional discount code
- Admin API: Generate discount codes for every Nth order
- Admin API: View sales statistics (items purchased, total amounts, discount ledger)
- In-memory data store (no persistent database required)
- Zod for request validation
- Comprehensive unit and integration tests

### Frontend (React)
- Product listing
- Cart view
- Checkout process
- Input for discount codes
- Admin panel to generate codes and view stats

## Project Structure

- `server/`: Contains the Node.js/Express backend application.
- `web/`: Contains the React frontend application.
- `requrement.md`: The original assignment requirements.

## Setup and Running the Project

To set up and run the project locally, follow these steps:

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd uniblox-interview
```

### 2. Backend Setup

Navigate to the `server` directory and install dependencies:

```bash
cd server
npm install # or yarn install
```

Create a `.env` file in the `server` directory with the following content (you can adjust values as needed):

```
PORT=4000
DISCOUNT_EVERY_N=3
CORS_ORIGIN=http://localhost:5173 # Or your frontend URL
```

Start the backend server:

```bash
npm start # or yarn start
```

The backend API will be running at `http://localhost:4000`.

### 3. Frontend Setup

Open a new terminal, navigate to the `web` directory, and install dependencies:

```bash
cd web
npm install # or yarn install
```

Start the frontend development server:

```bash
npm run dev # or yarn dev
```

The frontend application will be running at `http://localhost:5173` (or another port if 5173 is in use).

### 4. Using the Application

- Open your browser to the frontend URL (e.g., `http://localhost:5173`).
- Add products to your cart.
- Proceed to checkout.
- Use the Admin Panel to generate discount codes and view statistics.

## Running Tests

### Backend Tests

Navigate to the `server` directory and run the tests:

```bash
cd server
npm test # or yarn test
```

## Dockerization

Both the backend and frontend applications can be containerized using Docker. `Dockerfile`s are provided in their respective directories (`server/Dockerfile` and `web/Dockerfile`).

To build and run the Docker images:

```bash
# Build backend image
cd server
docker build -t ecommerce-backend .

# Run backend container
docker run -p 4000:4000 --name ecommerce-backend-app ecommerce-backend

# Build frontend image
cd ../web
docker build -t ecommerce-frontend .

# Run frontend container
docker run -p 80:80 --name ecommerce-frontend-app ecommerce-frontend
```

For a more integrated approach, you can use `docker-compose` to manage both services.

## CI/CD Pipeline Suggestion (e.g., GitHub Actions)

For automated testing and deployment, a CI/CD pipeline can be set up. Below is a conceptual example using GitHub Actions:

```yaml
# .github/workflows/main.yml
name: CI/CD Pipeline

on: [push, pull_request]

jobs:
  build-and-test-backend:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Use Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '20'
    - name: Install dependencies
      run: yarn install
      working-directory: ./server
    - name: Run tests
      run: yarn test
      working-directory: ./server

  build-frontend:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Use Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '20'
    - name: Install dependencies
      run: yarn install
      working-directory: ./web
    - name: Build frontend
      run: yarn build
      working-directory: ./web

  # deploy:
  #   needs: [build-and-test-backend, build-frontend]
  #   runs-on: ubuntu-latest
  #   steps:
  #   - name: Deploy to production
  #     run: echo "Deployment steps here"
```

## Future Improvements

- **Persistent Storage:** Integrate with a database (e.g., MongoDB, PostgreSQL) for persistent data storage.
- **Authentication/Authorization:** Implement user authentication and role-based authorization for API endpoints and admin panel.
- **Enhanced Error Handling:** More granular error responses and logging.
- **UI/UX Enhancements:** Improve cart management (edit quantities, remove items), add loading states, and refine overall styling.
- **API Documentation:** Generate OpenAPI/Swagger documentation for the backend API.

