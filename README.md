# Loan Sales & Call Centre CRM

A web-based Customer Relationship Management (CRM) system designed to manage loan leads, staff assignments, customer follow-ups, document verification, and loan applications.

## Technology Stack

- **Frontend:** React.js, Vite, CSS
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JWT and bcryptjs
- **API Testing:** Postman
- **Version Control:** Git and GitHub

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

A mobile-friendly Admin interface is available at:

`http://localhost:5173/admin/mobile`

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
├── database/
│   └── loan_crm.sql
└── README.md
```

## Local Installation

### 1. Clone the Repository

```bash
git clone https://github.com/bibinamt123/loan-sales-call-center-crm.git
cd loan-sales-call-center-crm
```

### 2. Set Up the Database

1. Open MySQL Workbench.
2. Create a database named `loan_crm`.
3. Import the `database/loan_crm.sql` file into the database.

### 3. Configure the Backend

Create a `.env` file inside the `backend` folder using `backend/.env.example` as a template.

Add your MySQL connection details, JWT secret, and demo account credentials.

### 4. Install and Start the Backend

Open a terminal in the project folder:

```bash
cd backend
npm install
```

Create the demo Admin and Staff accounts:

```bash
node scripts/createAdmin.js
node scripts/createStaff.js
```

Start the backend server:

```bash
npm start
```

Backend URL: `http://localhost:5000`

### 5. Configure and Start the Frontend

Open another terminal in the project folder:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder and add:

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

From the frontend folder, run:

```bash
npm run build
```

Production files are generated in `frontend/dist`.

## Demo Credentials

Admin and Staff demo accounts are created using the credentials configured in the backend environment variables.

Use the dedicated test credentials provided separately for evaluation.

## Security Notes

- Never commit `.env` files to the public repository.
- Use a strong JWT secret.
- Use dedicated test accounts for evaluation.
- Configure the deployed frontend URL in the backend environment when deploying.

## Repository

[GitHub Repository](https://github.com/bibinamt123/loan-sales-call-center-crm)
