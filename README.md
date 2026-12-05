# Loan Sales & Call Centre CRM

A web-based Customer Relationship Management (CRM) system that helps manage loan leads, staff assignments, customer follow-ups, document verification, and loan applications.

## Technology Stack

- Frontend: React.js, Vite, CSS
- Backend: Node.js, Express.js
- Database: MySQL
- Authentication: JWT and bcryptjs
- API Testing: Postman
- Version Control: Git and GitHub

## Main Features

### Admin Portal
- Dashboard and performance reports
- Employee and user management
- Lead creation, bulk CSV upload, and assignment
- Customer and follow-up management
- Document verification
- Bank and loan scheme management
- Loan application tracking and approval
- Employee call targets and performance monitoring

### Staff Portal
- View assigned leads
- Update call status and remarks
- Schedule and complete follow-ups
- Upload customer documents
- Create and track loan applications
- View personal performance

### Mobile Admin Interface
A mobile-friendly Admin interface is available at `/admin/mobile`.

## Project Structure

```text
loan-crm/
├── backend/
│   ├── config/
│   ├── routes/
│   ├── scripts/
│   ├── uploads/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   ├── .env.example
│   └── package.json
└── database/
    └── loan_crm.sql


## Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/bibinamt123/loan-sales-call-center-crm.git
cd loan-sales-call-center-crm

```

### 2. Set up the database

- Open MySQL Workbench.
- Create a database named `loan_crm`.
- Import `database/loan_crm.sql`.

### 3. Configure the backend

Create `backend/.env` using `backend/.env.example` as a template. Add your MySQL credentials, JWT secret, and demo account variables.

### 4. Install and start the backend

```bash
cd backend
npm install
node scripts/createAdmin.js
node scripts/createStaff.js
npm start
```

Backend URL: `http://localhost:5000`

### 5. Configure and start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` using `frontend/.env.example` as a template.

Add:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173`

Mobile Admin URL: `http://localhost:5173/admin/mobile`

## Production Build

From the frontend folder:

```bash
npm run build
```

Production files are generated in `frontend/dist`.

## Demo Credentials

Admin and Staff demo accounts are created using backend environment variables. Use dedicated test credentials for evaluation.

## Security Notes

- Never commit `.env` files.
- Use a strong JWT secret in production.
- Use dedicated test accounts for evaluation.
- Configure the deployed frontend URL in the backend environment.

## Repository

https://github.com/bibinamt123/loan-sales-call-center-crm
```
