# Server (Backend) Application

This directory contains the Node.js/Express backend application for the e-commerce demo. It provides RESTful APIs for managing carts, processing checkouts, and administrative functions related to discount codes and sales statistics.

## Technologies Used

- **Node.js**: JavaScript runtime environment.
- **Express.js**: Fast, unopinionated, minimalist web framework for Node.js.
- **TypeScript**: Superset of JavaScript that adds static types.
- **Zod**: TypeScript-first schema declaration and validation library.
- **Supertest**: A library for testing HTTP servers.
- **Jest**: JavaScript testing framework.
- **Cors**: Node.js package for providing a Connect/Express middleware that can be used to enable CORS with various options.
- **Dotenv**: Loads environment variables from a `.env` file.

## API Endpoints

All API endpoints are prefixed with `/api`.

### Health Check
- `GET /api/health`
  - Returns `ok: true`, `nextOrderNumber`, and `discountEveryN`.

### Cart Management
- `GET /api/cart/:userId`
  - Retrieves the cart for a specific user.
- `POST /api/cart/add`
  - Adds an item to the user's cart. Idempotent: if the item already exists, its quantity is updated.
  - Request Body:
    ```json
    {
      "userId": "string",
      "item": {
        "id": "string",
        "name": "string",
        "price": "number",
        "quantity": "number"
      }
    }
    ```
- `POST /api/cart/clear`
  - Clears the cart for a specific user.
  - Request Body:
    ```json
    {
      "userId": "string"
    }
    ```

### Checkout
- `POST /api/checkout`
  - Processes the checkout for a user's cart. Validates and applies discount codes if provided and eligible.
  - Request Body:
    ```json
    {
      "userId": "string",
      "discountCode": "string" (optional)
    }
    ```
  - Response:
    ```json
    {
      "id": "string",
      "userId": "string",
      "items": [],
      "subtotal": "number",
      "discountCodeApplied": "string" (optional),
      "discountAmount": "number",
      "total": "number",
      "createdAt": "string"
    }
    ```

### Admin APIs
- `POST /api/admin/discounts/generate`
  - Generates a new discount code if the `nextOrderNumber` is an eligible Nth order (as defined by `DISCOUNT_EVERY_N`).
  - Returns a 400 error if not eligible or if an active code already exists for the upcoming Nth order.
- `GET /api/admin/stats`
  - Provides sales statistics including total items purchased, total purchase amounts (gross and net), total discount amount, and a list of all discount codes.

## Environment Variables

Create a `.env` file in the `server` directory:

```
PORT=4000
DISCOUNT_EVERY_N=3
CORS_ORIGIN=http://localhost:5173
```

- `PORT`: The port on which the server will listen.
- `DISCOUNT_EVERY_N`: The 'N' value for generating discount codes (every Nth order).
- `CORS_ORIGIN`: The origin allowed for CORS requests (e.g., your frontend URL).

## Running Tests

To run the backend tests, navigate to the `server` directory and execute:

```bash
npm test
```

This will run all tests located in the `src/tests` directory.
