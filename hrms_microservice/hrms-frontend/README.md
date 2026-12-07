# PeopleOS HRMS frontend

Standalone React + Vite frontend for the HRMS microservices in this repository. The frontend lives in its own folder; the backend service files are not changed.

## Run locally

```sh
npm install
npm run dev
```

In development, Vite proxies API calls to `http://localhost:8080` to avoid browser cross-origin issues. Set `VITE_API_URL` to use a different gateway URL (also for production deployments). Start the Eureka server, attendance service, payroll service, and API gateway before using API-backed screens.

## Connected backend routes

- Employee registration and lookup: `/v1/user/api/addemp`, `/v1/user/api/findbyid/{empid}`
- Login request: `/v1/user/api/login?empid=…&password=…`
- Attendance: `/v1/user/api/attendance/markattendance` and `/v1/user/api/attendance/employee/{empId}/monthly`
- Payroll: `/api/payroll/structure`, `/api/payroll/history/{employeeId}`, and `/api/payroll/calculate-from-attendance`

The current login controller returns an empty string and does not authenticate credentials. The UI calls it and then looks up the employee record; this is not secure authentication. The monthly attendance API returns a count only, so the UI does not claim to show specific present dates.
