const jsonResponse = (description: string) => ({
  description,
  content: {
    "application/json": {
      schema: { type: "object", additionalProperties: true },
    },
  },
});

const requestBody = (schema: string) => ({
  required: true,
  content: {
    "application/json": {
      schema: { $ref: `#/components/schemas/${schema}` },
    },
  },
});

const commonErrors = {
  "400": jsonResponse("The request is invalid."),
  "401": jsonResponse("Authentication is missing or invalid."),
  "404": jsonResponse("The requested resource was not found."),
  "429": jsonResponse("The gateway request limit was exceeded."),
  "500": jsonResponse("An internal server error occurred."),
};

const authenticated = [{ bearerAuth: [] }];

const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Ecommerce Microservice API",
    version: "1.0.0",
    description:
      "API reference for the ecommerce microservices exposed through the gateway.",
  },
  servers: [{ url: `http://localhost:${process.env.PORT || 8081}` }],
  tags: [
    { name: "Health" },
    { name: "Authentication" },
    { name: "Products" },
    { name: "Inventory" },
    { name: "Users" },
    { name: "Cart" },
    { name: "Email" },
    { name: "Orders" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Check gateway health",
        operationId: "getHealth",
        responses: {
          "200": jsonResponse("The gateway is running."),
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Log in",
        description: "Authenticate with an email address and password.",
        operationId: "login",
        requestBody: requestBody("LoginRequest"),
        responses: {
          "200": jsonResponse("Login succeeded and an access token is returned."),
          ...commonErrors,
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Authentication"],
        summary: "Register an account",
        description:
          "Create an account. A verification code is sent to the supplied email address.",
        operationId: "register",
        requestBody: requestBody("RegisterRequest"),
        responses: {
          "201": jsonResponse("The account was created."),
          ...commonErrors,
        },
      },
    },
    "/api/auth/verify-token": {
      post: {
        tags: ["Authentication"],
        summary: "Verify an access token",
        operationId: "verifyToken",
        requestBody: requestBody("VerifyTokenRequest"),
        responses: {
          "200": jsonResponse("The token is valid; user details are returned."),
          ...commonErrors,
        },
      },
    },
    "/api/auth/verify-email": {
      post: {
        tags: ["Authentication"],
        summary: "Verify an email address",
        description: "Verify an account using the email address and verification code.",
        operationId: "verifyEmail",
        requestBody: requestBody("VerifyEmailRequest"),
        responses: {
          "200": jsonResponse("The email address was verified."),
          ...commonErrors,
        },
      },
    },
    "/api/products": {
      get: {
        tags: ["Products"],
        summary: "List products",
        operationId: "getProducts",
        security: authenticated,
        responses: {
          "200": jsonResponse("The product list was returned."),
          ...commonErrors,
        },
      },
      post: {
        tags: ["Products"],
        summary: "Create a product",
        operationId: "createProduct",
        security: authenticated,
        requestBody: requestBody("CreateProductRequest"),
        responses: {
          "201": jsonResponse("The product was created."),
          ...commonErrors,
        },
      },
    },
    "/api/products/{id}": {
      get: {
        tags: ["Products"],
        summary: "Get product details",
        operationId: "getProductDetails",
        security: authenticated,
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" },
            description: "Product identifier.",
          },
        ],
        responses: {
          "200": jsonResponse("Product details and stock information were returned."),
          ...commonErrors,
        },
      },
    },
    "/api/inventorys/{id}": {
      put: {
        tags: ["Inventory"],
        summary: "Adjust inventory quantity",
        description: "Record an inbound or outbound inventory adjustment.",
        operationId: "updateInventory",
        security: authenticated,
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" },
            description: "Inventory identifier.",
          },
        ],
        requestBody: requestBody("UpdateInventoryRequest"),
        responses: {
          "200": jsonResponse("The inventory quantity was updated."),
          ...commonErrors,
        },
      },
    },
    "/api/inventorys/{id}/details": {
      get: {
        tags: ["Inventory"],
        summary: "Get inventory details and history",
        operationId: "getInventoryDetails",
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" },
            description: "Inventory identifier.",
          },
        ],
        responses: {
          "200": jsonResponse("Inventory details and adjustment history were returned."),
          ...commonErrors,
        },
      },
    },
    "/api/users": {
      post: {
        tags: ["Users"],
        summary: "Create a user profile",
        operationId: "createUser",
        requestBody: requestBody("CreateUserRequest"),
        responses: {
          "201": jsonResponse("The user profile was created."),
          ...commonErrors,
        },
      },
    },
    "/api/users/{id}": {
      get: {
        tags: ["Users"],
        summary: "Get a user profile",
        description:
          "The identifier is interpreted as a profile ID unless field=authUserId is supplied.",
        operationId: "getUser",
        security: authenticated,
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" },
            description: "User or authentication user identifier.",
          },
          {
            in: "query",
            name: "field",
            required: false,
            schema: { type: "string", enum: ["authUserId"] },
            description: "Set to authUserId to look up by the auth user ID.",
          },
        ],
        responses: {
          "200": jsonResponse("The user profile was returned."),
          ...commonErrors,
        },
      },
    },
    "/api/cart": {
      post: {
        tags: ["Cart"],
        summary: "Add an item to the cart",
        operationId: "addToCart",
        security: authenticated,
        parameters: [
          {
            in: "header",
            name: "x-cart-session-id",
            required: false,
            schema: { type: "string" },
            description:
              "Existing cart session identifier. A new session is created when omitted.",
          },
        ],
        requestBody: requestBody("CartItemRequest"),
        responses: {
          "200": jsonResponse("The item was added; the cart session identifier is returned."),
          ...commonErrors,
        },
      },
    },
    "/api/cart/me": {
      get: {
        tags: ["Cart"],
        summary: "Get the current cart",
        operationId: "getMyCart",
        security: authenticated,
        parameters: [
          {
            in: "header",
            name: "x-cart-session-id",
            required: true,
            schema: { type: "string" },
            description: "Cart session identifier returned when an item is added.",
          },
        ],
        responses: {
          "200": jsonResponse("The cart items were returned."),
          ...commonErrors,
        },
      },
    },
    "/api/cart/clear": {
      get: {
        tags: ["Cart"],
        summary: "Clear the current cart",
        operationId: "clearCart",
        security: authenticated,
        parameters: [
          {
            in: "header",
            name: "x-cart-session-id",
            required: true,
            schema: { type: "string" },
            description: "Cart session identifier to clear.",
          },
        ],
        responses: {
          "200": jsonResponse("The cart was cleared."),
          ...commonErrors,
        },
      },
    },
    "/api/email/send": {
      post: {
        tags: ["Email"],
        summary: "Send an email",
        operationId: "sendEmail",
        security: authenticated,
        requestBody: requestBody("SendEmailRequest"),
        responses: {
          "200": jsonResponse("The email was sent."),
          ...commonErrors,
        },
      },
    },
    "/api/emails": {
      get: {
        tags: ["Email"],
        summary: "List sent emails",
        operationId: "getEmails",
        security: authenticated,
        parameters: [
          {
            in: "query",
            name: "limit",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 100, default: 20 },
            description: "Maximum number of emails to return.",
          },
          {
            in: "query",
            name: "offset",
            required: false,
            schema: { type: "integer", minimum: 0, default: 0 },
            description: "Number of emails to skip.",
          },
        ],
        responses: {
          "200": jsonResponse("The email list was returned."),
          ...commonErrors,
        },
      },
    },
    "/api/orders/checkout": {
      post: {
        tags: ["Orders"],
        summary: "Place an order",
        operationId: "checkout",
        security: authenticated,
        requestBody: requestBody("CheckoutRequest"),
        responses: {
          "201": {
            description: "The order was placed.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["message", "order"],
                  properties: {
                    message: { type: "string", example: "Order placed successfully" },
                    order: {
                      type: "object",
                      description: "The created order, including its order items.",
                      additionalProperties: true,
                    },
                  },
                },
              },
            },
          },
          ...commonErrors,
        },
      },
    },
    "/api/orders": {
      get: {
        tags: ["Orders"],
        summary: "List orders",
        operationId: "getOrders",
        security: authenticated,
        responses: {
          "200": jsonResponse("The authenticated user's orders were returned newest first."),
          ...commonErrors,
        },
      },
    },
    "/api/orders/{id}": {
      get: {
        tags: ["Orders"],
        summary: "Get an order",
        operationId: "getOrder",
        security: authenticated,
        parameters: [
          {
            in: "path",
            name: "id",
            required: true,
            schema: { type: "string" },
            description: "Order identifier.",
          },
        ],
        responses: {
          "200": jsonResponse("The order was returned if it belongs to the authenticated user."),
          ...commonErrors,
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string" },
        },
      },
      RegisterRequest: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string", minLength: 3, maxLength: 100 },
          email: { type: "string", format: "email" },
          password: { type: "string", maxLength: 100 },
        },
      },
      VerifyTokenRequest: {
        type: "object",
        required: ["token"],
        properties: {
          token: { type: "string", description: "JWT access token." },
        },
      },
      VerifyEmailRequest: {
        type: "object",
        required: ["email", "code"],
        properties: {
          email: { type: "string", format: "email" },
          code: { type: "string", minLength: 5, maxLength: 5 },
        },
      },
      CreateProductRequest: {
        type: "object",
        required: ["sku", "name"],
        properties: {
          sku: { type: "string", minLength: 3, maxLength: 10 },
          name: { type: "string", minLength: 3, maxLength: 255 },
          description: { type: "string", maxLength: 100 },
          price: { type: "number", default: 0 },
          status: { type: "string", default: "DRAFT" },
        },
      },
      UpdateInventoryRequest: {
        type: "object",
        required: ["quantity", "actionType"],
        properties: {
          quantity: { type: "integer" },
          actionType: { type: "string", enum: ["IN", "OUT"] },
        },
      },
      CreateUserRequest: {
        type: "object",
        required: ["authUserId", "name", "email"],
        properties: {
          authUserId: { type: "string" },
          name: { type: "string" },
          email: { type: "string", format: "email" },
          phone: { type: "string" },
          address: { type: "string" },
        },
      },
      CartItemRequest: {
        type: "object",
        required: ["productId", "inventoryId", "quantity"],
        properties: {
          productId: { type: "string" },
          inventoryId: { type: "string" },
          quantity: { type: "number", minimum: 1 },
        },
      },
      SendEmailRequest: {
        type: "object",
        required: ["recipient", "subject", "body", "source"],
        properties: {
          recipient: { type: "string", format: "email" },
          subject: { type: "string" },
          body: { type: "string" },
          source: { type: "string" },
          sender: { type: "string", format: "email" },
        },
      },
      CheckoutRequest: {
        type: "object",
        required: [
          "userId",
          "userName",
          "userEmail",
          "userPhone",
          "userAddress",
          "cartSessionId",
        ],
        properties: {
          userId: { type: "string" },
          userName: { type: "string" },
          userEmail: { type: "string", format: "email" },
          userPhone: { type: "string" },
          userAddress: { type: "string" },
          cartSessionId: { type: "string" },
        },
      },
    },
  },
};

export default openApiSpec;
