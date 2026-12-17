Kiosk Project Setup Guide

Prerequisites
Ensure the following dependencies are installed before running the project:
- Node.js (Latest LTS version recommended)
- NPM (Comes with Node.js)
- PostgreSQL Database: Hosted on [Neon DB] - https://neon.tech/


Installation & Setup

Step 1: Install Dependencies in all the folder 
Navigate to each project directory (`KIOSK-ADMIN-FRONTEND`, `KIOSK-FRONTEND`, and `KIOSK-BACKEND`) and run: npm i

Step 2: Create `.env` Files only in KIOSK-BACKEND Folder 
Navigate to the `KIOSK-BACKEND` folder and create a `.env` file with the following content:
DATABASE_URL="postgresql://<username>:<password>@<host>:<port>/<database_name>"

Step 3: Start the Development Server 
To start the development server: npm run dev

Step 4: Run Database Migrations (If Required)  
- If there are database migrations, run:
npx prisma migrate dev

Additional Notes:
- Ensure the PostgreSQL database in Neon DB is created and accessible.
- If using additional environment variables, add them to the `.env` file.
- Make sure all required services and APIs are running before launching the application.
- If using a database, ensure the connection is properly configured in the `.env` file.
- Refer to the project documentation for further configurations and API setup.

This provides to guide developers in setting up the project 🚀.