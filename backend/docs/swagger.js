import swaggerAutogen from 'swagger-autogen';
import { env } from '../config/env.js';

const doc = {
  info: {
    title: 'AscentIQ API',
    description: 'Multi-tenant, multi-app SaaS backend',
    version: '1.0.0',
    contact: { name: 'AscentIQ Team', email: 'support@ascentiqtechno.com' },
  },
  servers: [
    { url: `http://localhost:${env.port}`, description: 'Local dev' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  tags: [
    // Core
    { name: 'Auth', description: 'Authentication & sessions' },
    { name: 'OTP', description: 'One-time password verification' },
    { name: 'Password', description: 'Password reset & change' },
    { name: 'Sessions', description: 'Active session management' },
    { name: 'Tenants', description: 'Tenant management' },
    { name: 'Apps', description: 'App activation per tenant' },
    { name: 'Members', description: 'Tenant staff management' },
    { name: 'Products', description: 'Product & category management' },
    { name: 'Categories', description: 'Product categories' },
    { name: 'CMS', description: 'Homepage content management' },
    { name: 'Public', description: 'Public config & data' },
    { name: 'Health', description: 'API health' },

    // Builder App
    { name: 'Builder', description: 'Web App Builder' },
    { name: 'Builder Sites', description: 'Manage generated sites' },
    { name: 'Builder Versions', description: 'Site version history & downloads' },

    // HRMS App
    { name: 'HRMS - Dashboard', description: 'HRMS dashboard stats' },
    { name: 'HRMS - Employees', description: 'Employee management' },
    { name: 'HRMS - Departments', description: 'Department management' },
    { name: 'HRMS - Attendance', description: 'Attendance tracking' },
    { name: 'HRMS - Leaves', description: 'Leave management' },
    { name: 'HRMS - Payroll', description: 'Payroll processing' },
    { name: 'HRMS - Salary Slips', description: 'Salary slip generation' },
    { name: 'HRMS - Settings', description: 'HRMS configuration' },
  ],
};

const outputFile = './docs/swagger.json';

// Scan BOTH core and app routes
const endpointsFiles = [
  './routes/index.js',
  './routes/core/**/*.js',
  './routes/apps/**/*.js',
];

swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc).then(() => {
  console.log('✅ Swagger JSON regenerated -> docs/swagger.json');
  console.log('   Files scanned:');
  endpointsFiles.forEach((f) => console.log('     • ' + f));
});
