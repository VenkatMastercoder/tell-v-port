
# CodeX Backend API

🎉 **CodeX** is a backend service designed to handle code execution for programming challenges. It supports multiple languages and integrates with **Judge0** for real-time code execution. The system is built with **Express**, **Prisma ORM**, and **PostgreSQL**, offering a robust and scalable backend for coding platforms.

## 📑 Features

- User Authentication and Authorization
- Problem Management (Create, Read, Update, Delete Problems)
- Submission Management
- Code Execution with **Judge0** Integration
- Test Case Management
- Language Management
- Submission Tracking and Results
- Prisma ORM for Database Queries
- Role-Based Access Control (Admin, Users)
  
## 🚀 Getting Started

### Prerequisites

Ensure you have the following tools installed on your machine:

- **Node.js** (v14.x or higher)
- **npm**
- **PostgreSQL** (latest version)
- **Prisma CLI**: Install globally using `npm install -g prisma`
- **Judge0** API or Local Instance for code execution

### 🛠 Installation

1. **Clone the repository**:

   ```bash
   git clone https://github.com/VenkatMastercoder/codex-backend.git
   cd codex-backend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Set up environment variables**:
   
   Create a `.env` file in the root directory with the following content:

   ```bash
   DATABASE_URL="postgresql://youruser:yourpassword@localhost:5432/codexdb"
   JUDGE0_API_URL="https://api.judge0.com/submissions"
   JUDGE0_API_KEY="your_judge0_api_key" # If applicable
   JWT_SECRET="your_jwt_secret"
   PORT=5000
   ```

4. **Set up PostgreSQL database**:
   
   Make sure PostgreSQL is running locally or remotely, then run the Prisma migrations to set up the database schema:

   ```bash
   npx prisma migrate dev --name init
   ```

   After running the migration, generate the Prisma client:

   ```bash
   npx prisma generate
   ```

### 🏃 Running the Application

1. **Start the development server**:

   ```bash
   npm run dev
   ```

   The server should now be running at `http://localhost:5000`.

### 📂 Project Structure

```
├── node_modules/           # Node.js dependencies
├── prisma/                 # Prisma ORM-related files
│   ├── client/             # Generated Prisma client
│   ├── seed/               # Database seed scripts
│   └── schema.prisma       # Prisma schema file defining database models
├── src/                    # Main application source code
│   ├── api/                # API-specific logic
│   │   └── v1/             # Version 1 of the API
│   │       ├── controller/ # Request controllers
│   │       ├── interfaces/ # TypeScript interfaces for type definitions
│   │       ├── middleware/ # Middleware for request handling (e.g., auth)
│   │       ├── router/     # API route definitions
│   │       ├── service/    # Business logic services
│   │       ├── utils/      # Utility functions
│   │       ├── validations/ # Validation logic for requests
│   │       └── views/      # View-related logic (API response formatting)
│   └── app.ts              # Main app initialization
├── config/                 # Configuration files
│   └── server.ts           # Server configuration
├── .env                    # Environment variables (e.g., database URLs)
├── .gitignore              # Files and directories to ignore in version control
├── nodemon.json            # Configuration for nodemon (auto-restart in development)
├── package.json            # Project metadata and npm scripts
├── tsconfig.json           # TypeScript configuration
└── README.md               # Project documentation
```

### 🔧 Tech Stack

- **Node.js** + **Express**: Web framework for building APIs.
- **Prisma ORM**: Object-relational mapper for interacting with PostgreSQL.
- **PostgreSQL**: Relational database for storing problems, users, submissions, and more.
- **Judge0**: Code execution engine for handling programming language execution.
- **JWT**: Authentication and authorization using JSON Web Tokens.
- **Axios**: HTTP client for making requests to external services like Judge0.

### 🛠 API Endpoints

| **Method** | **Endpoint**               | **Description**                              |
|------------|----------------------------|----------------------------------------------|
| `POST`     | `/auth/register`           | Register a new user                          |
| `POST`     | `/auth/login`              | Login and receive a JWT                      |
| `GET`      | `/problems`                | Get all problems                             |
| `POST`     | `/problems`                | Create a new problem (Admin only)            |
| `POST`     | `/submissions`             | Submit code for execution                    |
| `GET`      | `/submissions/:id`         | Get submission status and results            |
| `GET`      | `/languages`               | Get supported programming languages          |

### 🛠 Key Features

#### **1. Code Execution with Judge0**
- Code is submitted to Judge0's API for execution in a safe and isolated environment.
- Submissions are tracked with unique tokens, allowing users to check the status and result of their code execution.

#### **2. Problem Management**
- Admins can create, update, and delete coding problems.
- Problems include descriptions, difficulty levels, test cases, and example solutions.

#### **3. Prisma ORM**
- Prisma is used for interacting with the PostgreSQL database, providing a type-safe and efficient query layer.
- Prisma migrations and the schema are located in the `prisma/` directory.

#### **4. User Authentication**
- User registration and login are handled with **JWT** (JSON Web Tokens), ensuring secure access to protected routes.

### 📦 Environment Variables

The project uses environment variables to configure the database, Judge0 API, and authentication. Ensure that the `.env` file contains the necessary variables:

```bash
DATABASE_URL="your_postgres_connection_string"
JUDGE0_API_URL="your_judge0_api_url"
JUDGE0_API_KEY="your_judge0_api_key"
JWT_SECRET="your_secret_key"
PORT=5000
```

### 🔗 External Services

- **Judge0**: For executing user-submitted code in multiple programming languages.
- **PostgreSQL**: Relational database for storing app data such as users, submissions, and problems.

### 🚨 Error Handling

All API responses follow a consistent structure, and errors are handled gracefully. Common error codes include:

- **400**: Bad Request (e.g., invalid input data).
- **401**: Unauthorized (e.g., when accessing protected routes without valid JWT).
- **404**: Not Found (e.g., when a requested resource doesn't exist).
- **500**: Internal Server Error (e.g., something went wrong on the server).

### 🛡 Security

- **JWT** authentication is implemented for secure API access.
- Only authenticated users can access problem-solving and submission functionalities.
- Admin-only routes are protected, ensuring only authorized personnel can manage problems and users.

### 🔍 Debugging

To debug in development, you can use the following command:

```bash
npm run dev
```

This will start the server using **nodemon**, which automatically reloads the app when changes are detected.

### 📊 Analytics and Monitoring

For a more robust production system, consider integrating **logging** and **monitoring** solutions (such as **Winston** for logging and **PM2** for process management).

---

### 🔄 Future Improvements

- **WebSockets**: Implement WebSocket integration for real-time code execution status updates.
- **Test Case Management**: Improve the admin panel for managing test cases.
- **Docker**: Add Docker support for easier deployment and scalability.

---

### 💡 Contributing

Feel free to open issues or submit pull requests for any improvements. Make sure to follow the [contributing guidelines](CONTRIBUTING.md).

---

### 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.