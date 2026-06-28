# Project Instructions

We are building an Admissions + Programme Landing Pages + LMS platform.

Technology:
- React + Vite
- TypeScript
- Tailwind CSS
- Supabase Auth
- Supabase PostgreSQL
- Supabase Storage
- Paystack payment integration

Programmes:
1. Postgraduate Diploma in Technology Management
2. Professional Masters in Technology Management
3. Professional Master in Nanoscience/Nanotechnology

Business flow:
- Visitor views programme landing page.
- Visitor applies.
- Applicant pays ₦5,000 application fee.
- Admissions team reviews application within 5 to 10 business days.
- Accepted applicant pays tuition fee.
- After verified tuition payment, applicant becomes student.
- Student gets LMS access.

Important rules:
- Do not hardcode programme content.
- Admin must be able to update landing page content.
- Admin must manage programmes, applications, payments, LMS courses, modules, lessons, quizzes, and certificates.
- Never expose secret keys in frontend code.
- Do not grant access based only on frontend payment success.
- Verify Paystack payments securely before updating application/enrollment status.
- Use role-based access control.
- Add loading, empty, success, and error states.
- Keep the design modern, premium, responsive, and professional.
- Implement one phase at a time.
- After every phase, summarize changed files and testing steps.