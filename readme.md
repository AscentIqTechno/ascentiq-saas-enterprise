# AscentiQ SaaS Platform

## 🚀 Live Environments
- **Frontend (Netlify):** [https://ascentiq-enterprise-saas.netlify.app](https://ascentiq-enterprise-saas.netlify.app)
- **Backend API (Render):** [https://ascentiq-saas-enterprise.onrender.com](https://ascentiq-saas-enterprise.onrender.com)
- **API Documentation (Swagger):** [https://ascentiq-saas-enterprise.onrender.com/api-docs](https://ascentiq-saas-enterprise.onrender.com/api-docs)

---

## 🔑 Default Credentials

### 1. Master Admin (Platform Level)
- **Email:** `ascentiqtechno@gmail.com`
- **Password:** `Test@12345`
- **Redirects to:** `/admin`

### 2. Tenant Admin (Test User)
- **Email:** `profile-test-1790970262@example.com`
- **Password:** `Test123abc`
- **Redirects to:** `/dashboard`

### 3. HRMS App Auth (Standalone)
- **URL:** `/apps/hrms/login`

---

## 💻 Local Development Setup

### 1. Start the Backend
Open a terminal and run:
```bash
cd backend
npm install
npm run dev

npx netlify-cli deploy --build --prod



Profile Tester's Workspace — HRMS logins
Email	Role	Password
kumarashutoshlkct@gmail.com	hrms_admin	ProfilePass123
one@gmail.com	hrms_employee	Test12345
Oracleeeee — HRMS login
Email	Role	Password
kumarashutoshlkct@gmail.com	hrms_admin	OraclePass123
