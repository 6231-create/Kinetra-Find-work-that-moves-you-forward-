import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import CandidateProfile from '../models/CandidateProfile.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import Report from '../models/Report.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const createSamplePdf = (filename, titleText) => {
  const resumeDir = path.resolve(__dirname, '../uploads/resumes');
  if (!fs.existsSync(resumeDir)) {
    fs.mkdirSync(resumeDir, { recursive: true });
  }
  const safeText = titleText.replace(/[()\\]/g, '');
  const stream = `BT /F1 16 Tf 50 740 Td (${safeText}) Tj 0 -28 Td /F1 11 Tf (Sample Capstone Demo Resume PDF - Kinetra Portal) Tj ET`;
  const pdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length ${stream.length} >> stream
${stream}
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000400 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
470
%%EOF`;
  fs.writeFileSync(path.join(resumeDir, filename), pdf);
  return `/uploads/resumes/${filename}`;
};

const createSampleLogo = (filename, bgHex, fgHex, accentHex, mark) => {
  const logoDir = path.resolve(__dirname, '../uploads/logos');
  if (!fs.existsSync(logoDir)) {
    fs.mkdirSync(logoDir, { recursive: true });
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" fill="none">
  <rect width="96" height="96" rx="18" fill="${bgHex}"/>
  <circle cx="72" cy="24" r="8" fill="${accentHex}"/>
  <text x="24" y="62" font-family="system-ui, -apple-system, sans-serif" font-size="38" font-weight="700" fill="${fgHex}">${mark}</text>
</svg>`;
  fs.writeFileSync(path.join(logoDir, filename), svg);
  return `/uploads/logos/${filename}`;
};

const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      CandidateProfile.deleteMany({}),
      Company.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      Notification.deleteMany({}),
      Report.deleteMany({}),
    ]);

    const adminHash = await User.hashPassword('Admin@123');
    const employerHash = await User.hashPassword('Employer@123');
    const candidateHash = await User.hashPassword('Candidate@123');

    const [admin, employer1, employer2, candidate1, candidate2] = await User.create([
      {
        name: 'Platform Administrator',
        email: 'admin@kinetra.dev',
        passwordHash: adminHash,
        role: 'admin',
      },
      {
        name: 'Meera Nair',
        email: 'recruiter@novatech.dev',
        passwordHash: employerHash,
        role: 'employer',
      },
      {
        name: 'Rohan Kapoor',
        email: 'hr@finpulse.dev',
        passwordHash: employerHash,
        role: 'employer',
      },
      {
        name: 'Aarav Sharma',
        email: 'aarav@student.dev',
        passwordHash: candidateHash,
        role: 'candidate',
      },
      {
        name: 'Priya Verma',
        email: 'priya@student.dev',
        passwordHash: candidateHash,
        role: 'candidate',
      },
    ]);

    const logo1Url = createSampleLogo('novatech-logo.svg', '#183B32', '#F7F5EF', '#F07845', 'N');
    const logo2Url = createSampleLogo('finpulse-logo.svg', '#DCE6DC', '#183B32', '#F07845', 'F');

    const [company1, company2] = await Company.create([
      {
        ownerId: employer1._id,
        name: 'NovaTech Cloud Systems',
        description:
          'NovaTech builds developer infrastructure, observability dashboards, and scalable cloud-native SaaS products used by engineering teams across India and Europe.',
        website: 'https://novatech.example.com',
        logoUrl: logo1Url,
        industry: 'Cloud & SaaS',
        location: 'Bengaluru, India',
        size: '51-200',
        recruiterTitle: 'Head of Campus & Engineering Hiring',
        verificationStatus: 'verified',
      },
      {
        ownerId: employer2._id,
        name: 'FinPulse Labs',
        description:
          'FinPulse Labs is an early-stage fintech startup building real-time expense analytics and UPI reconciliation tools for small businesses.',
        website: 'https://finpulse.example.com',
        logoUrl: logo2Url,
        industry: 'FinTech',
        location: 'Mumbai, India',
        size: '11-50',
        recruiterTitle: 'Talent Partner',
        verificationStatus: 'pending',
      },
    ]);

    const resume1Url = createSamplePdf('aarav-sharma-demo.pdf', 'Aarav Sharma - Full Stack Developer');
    const resume2Url = createSamplePdf('priya-verma-demo.pdf', 'Priya Verma - Product & Data Analyst');

    await CandidateProfile.create([
      {
        userId: candidate1._id,
        headline: 'Final-Year B.Tech CS | MERN Stack & Cloud Enthusiast',
        phone: '+91 98765 43210',
        location: 'Bengaluru, India',
        bio: 'Computer Science undergraduate passionate about building accessible full-stack web apps with React, Node.js, and MongoDB. Solved 300+ DSA problems and shipped 4 production-style projects.',
        skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS', 'TypeScript', 'Git'],
        education: [
          {
            institution: 'National Institute of Technology',
            degree: 'B.Tech in Computer Science',
            fieldOfStudy: 'Computer Science & Engineering',
            startYear: '2023',
            endYear: '2027',
            grade: '8.9 CGPA',
          },
        ],
        experience: [
          {
            title: 'Web Development Intern',
            company: 'PixelCraft Studio',
            location: 'Remote',
            duration: 'May 2026 - Jul 2026',
            description: 'Built reusable React dashboard components and integrated REST APIs.',
          },
        ],
        links: {
          portfolio: 'https://aarav-portfolio.example.com',
          github: 'https://github.com/aarav-demo',
          linkedin: 'https://linkedin.com/in/aarav-demo',
        },
        resumeUrl: resume1Url,
        resumeOriginalName: 'Aarav_Sharma_Resume.pdf',
      },
      {
        userId: candidate2._id,
        headline: 'UI/UX & Frontend Engineering Student | React & Figma',
        phone: '+91 91234 56789',
        location: 'Pune, India',
        bio: 'Detail-oriented frontend developer and designer focused on clean interfaces, performance, and data visualization.',
        skills: ['React', 'JavaScript', 'Figma', 'CSS3', 'Python', 'SQL'],
        education: [
          {
            institution: 'Pune Institute of Computer Technology',
            degree: 'B.E. in Information Technology',
            fieldOfStudy: 'Information Technology',
            startYear: '2023',
            endYear: '2027',
            grade: '9.1 CGPA',
          },
        ],
        experience: [],
        links: {
          portfolio: 'https://priya-design.example.com',
          github: 'https://github.com/priya-demo',
          linkedin: 'https://linkedin.com/in/priya-demo',
        },
        resumeUrl: resume2Url,
        resumeOriginalName: 'Priya_Verma_Resume.pdf',
      },
    ]);

    const jobs = await Job.create([
      {
        companyId: company1._id,
        postedBy: employer1._id,
        title: 'Full-Stack Engineering Intern (MERN)',
        description:
          'Join our core product team to build responsive web interfaces in React and scalable REST services in Node.js and MongoDB. Ideal for final-year students looking for hands-on mentorship and pre-placement offers.',
        responsibilities: [
          'Develop and test modular React components with Tailwind CSS',
          'Build and document RESTful Express APIs backed by MongoDB',
          'Participate in weekly code reviews and sprint demos',
        ],
        type: 'Internship',
        workMode: 'Hybrid',
        location: 'Bengaluru, India',
        compensation: { min: 25000, max: 35000, currency: 'INR', period: 'month', label: '₹25,000 - ₹35,000 / month' },
        skills: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS', 'REST APIs'],
        experienceLevel: 'Fresher / Entry',
        eligibility: 'B.Tech / B.E. / MCA final-year students graduating in 2027',
        openings: 4,
        deadline: daysFromNow(30),
        status: 'published',
        applicantsCount: 2,
      },
      {
        companyId: company1._id,
        postedBy: employer1._id,
        title: 'Junior Backend Developer (Node.js)',
        description:
          'Design resilient microservices, authentication flows, and database schemas powering NovaTech customer portals.',
        responsibilities: [
          'Implement secure JWT authentication and role-based middleware',
          'Optimize Mongoose queries and MongoDB indexes',
          'Write integration tests and API documentation',
        ],
        type: 'Full-Time',
        workMode: 'On-Site',
        location: 'Bengaluru, India',
        compensation: { min: 700000, max: 1000000, currency: 'INR', period: 'year', label: '₹7 - ₹10 LPA' },
        skills: ['Node.js', 'Express', 'MongoDB', 'JWT', 'Docker'],
        experienceLevel: '0-2 Years',
        eligibility: 'Graduates with strong Node.js and database fundamentals',
        openings: 2,
        deadline: daysFromNow(45),
        status: 'published',
        applicantsCount: 1,
      },
      {
        companyId: company1._id,
        postedBy: employer1._id,
        title: 'Frontend UI Engineer',
        description:
          'Craft fast, accessible design systems and interactive analytics views for developer teams.',
        responsibilities: [
          'Translate Figma prototypes into pixel-accurate React UIs',
          'Ensure cross-browser responsiveness and WCAG accessibility',
        ],
        type: 'Full-Time',
        workMode: 'Remote',
        location: 'Remote (India)',
        compensation: { min: 800000, max: 1200000, currency: 'INR', period: 'year', label: '₹8 - ₹12 LPA' },
        skills: ['React', 'TypeScript', 'Tailwind CSS', 'Figma'],
        experienceLevel: '0-2 Years',
        eligibility: 'Strong portfolio of React web applications',
        openings: 2,
        deadline: daysFromNow(40),
        status: 'published',
        applicantsCount: 0,
      },
      {
        companyId: company2._id,
        postedBy: employer2._id,
        title: 'Product Engineering Intern',
        description:
          'Work directly with FinPulse founders to ship new merchant onboarding workflows and automated invoice reconciliation features.',
        responsibilities: [
          'Build end-to-end features across frontend and backend',
          'Analyze user feedback and iterate rapidly on UX',
        ],
        type: 'Internship',
        workMode: 'Remote',
        location: 'Remote',
        compensation: { min: 20000, max: 28000, currency: 'INR', period: 'month', label: '₹20,000 - ₹28,000 / month' },
        skills: ['JavaScript', 'React', 'Node.js', 'SQL'],
        experienceLevel: 'Fresher / Entry',
        eligibility: 'Available for 3 to 6 months internship',
        openings: 3,
        deadline: daysFromNow(25),
        status: 'published',
        applicantsCount: 1,
      },
      {
        companyId: company2._id,
        postedBy: employer2._id,
        title: 'Data Analytics Associate',
        description:
          'Turn raw transaction logs into actionable dashboards and anomaly alerts for small-business finance teams.',
        responsibilities: [
          'Write clean SQL/Mongo aggregation pipelines',
          'Build weekly KPI reporting summaries',
        ],
        type: 'Full-Time',
        workMode: 'Hybrid',
        location: 'Mumbai, India',
        compensation: { min: 600000, max: 850000, currency: 'INR', period: 'year', label: '₹6 - ₹8.5 LPA' },
        skills: ['Python', 'SQL', 'Data Visualization', 'Excel'],
        experienceLevel: '0-2 Years',
        eligibility: 'Degree in CS, Statistics, or related quantitative field',
        openings: 1,
        deadline: daysFromNow(35),
        status: 'published',
        applicantsCount: 0,
      },
      {
        companyId: company1._id,
        postedBy: employer1._id,
        title: 'QA & Automation Contract Specialist',
        description:
          'Help establish end-to-end API and UI regression test suites ahead of our Q2 enterprise release.',
        responsibilities: [
          'Author Postman and Playwright regression suites',
          'Triage bug reports with engineering leads',
        ],
        type: 'Contract',
        workMode: 'Remote',
        location: 'Remote',
        compensation: { min: 45000, max: 60000, currency: 'INR', period: 'month', label: '₹45,000 - ₹60,000 / month' },
        skills: ['Postman', 'JavaScript', 'Playwright', 'REST APIs'],
        experienceLevel: '2-5 Years',
        eligibility: 'Prior QA automation experience required',
        openings: 1,
        deadline: daysFromNow(20),
        status: 'published',
        applicantsCount: 0,
      },
    ]);

    await Application.create([
      {
        jobId: jobs[0]._id,
        candidateId: candidate1._id,
        resumeSnapshot: { url: resume1Url, originalName: 'Aarav_Sharma_Resume.pdf' },
        coverLetter:
          'I have built multiple MERN stack applications and recently completed a summer internship building React dashboards. Excited to contribute to NovaTech!',
        status: 'shortlisted',
        recruiterNotes: 'Strong MERN portfolio and clean GitHub projects. Schedule technical screen.',
      },
      {
        jobId: jobs[1]._id,
        candidateId: candidate1._id,
        resumeSnapshot: { url: resume1Url, originalName: 'Aarav_Sharma_Resume.pdf' },
        coverLetter: 'Applying for the Junior Backend Developer role; experienced in Express, JWT auth, and Mongoose.',
        status: 'applied',
      },
      {
        jobId: jobs[0]._id,
        candidateId: candidate2._id,
        resumeSnapshot: { url: resume2Url, originalName: 'Priya_Verma_Resume.pdf' },
        coverLetter: 'Strong UI/UX and React foundation; would love to collaborate on NovaTech web apps.',
        status: 'interview',
        recruiterNotes: 'Great portfolio design sense. Interview scheduled with frontend lead.',
        interviewDate: daysFromNow(5),
      },
      {
        jobId: jobs[3]._id,
        candidateId: candidate2._id,
        resumeSnapshot: { url: resume2Url, originalName: 'Priya_Verma_Resume.pdf' },
        coverLetter: 'Interested in building merchant onboarding flows at FinPulse Labs.',
        status: 'applied',
      },
    ]);

    await Notification.create([
      {
        userId: candidate1._id,
        title: 'Application Shortlisted',
        message: 'Your application for "Full-Stack Engineering Intern (MERN)" has been updated to: Shortlisted.',
        type: 'application_status',
        relatedUrl: '/candidate/applications',
      },
      {
        userId: candidate2._id,
        title: 'Interview Scheduled',
        message: 'Your application for "Full-Stack Engineering Intern (MERN)" has been updated to: Interview Scheduled.',
        type: 'application_status',
        relatedUrl: '/candidate/applications',
      },
      {
        userId: employer1._id,
        title: 'New Application Received',
        message: 'Aarav Sharma applied for "Junior Backend Developer (Node.js)".',
        type: 'new_application',
        relatedUrl: `/employer/jobs/${jobs[1]._id}/applicants`,
      },
    ]);

    await Report.create({
      reporterId: candidate1._id,
      jobId: jobs[5]._id,
      reason: 'Expired / Duplicate',
      details: 'Sample moderation report for admin dashboard demonstration.',
      status: 'open',
    });

    console.log('Seed completed successfully!');
    console.log('Demo Accounts:');
    console.log('  Admin:     admin@kinetra.dev          / Admin@123');
    console.log('  Employer:  recruiter@novatech.dev   / Employer@123');
    console.log('  Employer2: hr@finpulse.dev          / Employer@123');
    console.log('  Candidate: aarav@student.dev        / Candidate@123');
    console.log('  Candidate: priya@student.dev        / Candidate@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedDatabase();
