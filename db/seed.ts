import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { hash } from "bcryptjs";
import {
  users,
  colleges,
  courses,
  placements,
  reviews,
} from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle({ client: sql });

async function seed() {
  console.log("🌱 Seeding database...");

  // ── Clean existing data ──────────────────────────────
  await db.delete(reviews);
  await db.delete(placements);
  await db.delete(courses);
  await db.delete(colleges);
  await db.delete(users);

  // ── Users ────────────────────────────────────────────
  const adminPassword = await hash("admin123", 10);
  const studentPassword = await hash("student123", 10);

  const [adminUser] = await db
    .insert(users)
    .values({
      name: "Admin User",
      email: "admin@campuscompass.in",
      passwordHash: adminPassword,
      role: "admin",
    })
    .returning();

  const [student1] = await db
    .insert(users)
    .values({
      name: "Rahul Sharma",
      email: "rahul@example.com",
      passwordHash: studentPassword,
      role: "student",
    })
    .returning();

  const [student2] = await db
    .insert(users)
    .values({
      name: "Priya Patel",
      email: "priya@example.com",
      passwordHash: studentPassword,
      role: "student",
    })
    .returning();

  const [student3] = await db
    .insert(users)
    .values({
      name: "Arjun Mehta",
      email: "arjun@example.com",
      passwordHash: studentPassword,
      role: "student",
    })
    .returning();

  const studentUsers = [student1, student2, student3];

  console.log("✅ Users created");

  // ── Colleges ─────────────────────────────────────────
  const collegeData = [
    {
      slug: "iit-bombay",
      name: "Indian Institute of Technology Bombay",
      city: "Mumbai",
      state: "Maharashtra",
      type: "government" as const,
      establishedYear: 1958,
      affiliation: "UGC, AICTE, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/1/1d/IIT_Bombay_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1562774053-701939374585?w=1200",
      description:
        "IIT Bombay is one of India's premier engineering institutions, consistently ranked among the top technical universities in Asia. Known for its cutting-edge research, world-class faculty, and exceptional placement records, IIT Bombay offers a transformative educational experience.",
      website: "https://www.iitb.ac.in",
      feesMin: 200000,
      feesMax: 250000,
      ratingAvg: "4.7",
      ratingCount: 6,
      status: "approved" as const,
    },
    {
      slug: "iit-delhi",
      name: "Indian Institute of Technology Delhi",
      city: "New Delhi",
      state: "Delhi",
      type: "government" as const,
      establishedYear: 1961,
      affiliation: "UGC, AICTE, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/f/fd/IIT_Delhi_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200",
      description:
        "IIT Delhi is a premier engineering institute known for its rigorous academic programs, pioneering research, and outstanding alumni network. The campus houses world-class labs and fosters innovation.",
      website: "https://home.iitd.ac.in",
      feesMin: 210000,
      feesMax: 240000,
      ratingAvg: "4.6",
      ratingCount: 5,
      status: "approved" as const,
    },
    {
      slug: "bits-pilani",
      name: "Birla Institute of Technology and Science, Pilani",
      city: "Pilani",
      state: "Rajasthan",
      type: "deemed" as const,
      establishedYear: 1964,
      affiliation: "UGC, NAAC A",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/d/d3/BITS_Pilani-Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200",
      description:
        "BITS Pilani is a premier deemed university known for its unique practice school program and flexible academic structure. It attracts top talent from across the country.",
      website: "https://www.bits-pilani.ac.in",
      feesMin: 450000,
      feesMax: 520000,
      ratingAvg: "4.4",
      ratingCount: 5,
      status: "approved" as const,
    },
    {
      slug: "iim-ahmedabad",
      name: "Indian Institute of Management Ahmedabad",
      city: "Ahmedabad",
      state: "Gujarat",
      type: "government" as const,
      establishedYear: 1961,
      affiliation: "AACSB, EQUIS, AMBA",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/5/5c/IIM_Ahmedabad_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=1200",
      description:
        "IIM Ahmedabad is India's top-ranked business school, renowned for its rigorous MBA program, case-study pedagogy, and stellar placement records with top global firms.",
      website: "https://www.iima.ac.in",
      feesMin: 2300000,
      feesMax: 2500000,
      ratingAvg: "4.8",
      ratingCount: 4,
      status: "approved" as const,
    },
    {
      slug: "nit-trichy",
      name: "National Institute of Technology Tiruchirappalli",
      city: "Tiruchirappalli",
      state: "Tamil Nadu",
      type: "government" as const,
      establishedYear: 1964,
      affiliation: "UGC, AICTE, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/8/8e/NIT_Trichy_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1200",
      description:
        "NIT Trichy is one of the premier NITs in India, known for its strong engineering programs, vibrant campus culture, and consistent placement performance.",
      website: "https://www.nitt.edu",
      feesMin: 125000,
      feesMax: 200000,
      ratingAvg: "4.3",
      ratingCount: 5,
      status: "approved" as const,
    },
    {
      slug: "vit-vellore",
      name: "Vellore Institute of Technology",
      city: "Vellore",
      state: "Tamil Nadu",
      type: "private" as const,
      establishedYear: 1984,
      affiliation: "UGC, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/c/c0/VIT_University_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=1200",
      description:
        "VIT is a leading private university offering diverse engineering and management programs. It is known for its international collaborations and modern campus infrastructure.",
      website: "https://vit.ac.in",
      feesMin: 200000,
      feesMax: 400000,
      ratingAvg: "4.1",
      ratingCount: 6,
      status: "approved" as const,
    },
    {
      slug: "srm-chennai",
      name: "SRM Institute of Science and Technology",
      city: "Chennai",
      state: "Tamil Nadu",
      type: "deemed" as const,
      establishedYear: 1985,
      affiliation: "UGC, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/f/fe/Srmseal.png",
      bannerUrl: "https://images.unsplash.com/photo-1562774053-701939374585?w=1200",
      description:
        "SRM IST is a top deemed university in Chennai offering a wide range of undergraduate and postgraduate programs in engineering, management, medicine, and more.",
      website: "https://www.srmist.edu.in",
      feesMin: 250000,
      feesMax: 500000,
      ratingAvg: "3.9",
      ratingCount: 5,
      status: "approved" as const,
    },
    {
      slug: "jadavpur-university",
      name: "Jadavpur University",
      city: "Kolkata",
      state: "West Bengal",
      type: "government" as const,
      establishedYear: 1955,
      affiliation: "UGC, NAAC A",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/5/5b/Jadavpur_University_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1580537659466-0a9bfa916a54?w=1200",
      description:
        "Jadavpur University is a prestigious public university in Kolkata with strong engineering and arts programs. It is known for its vibrant student culture and research output.",
      website: "http://www.jaduniv.edu.in",
      feesMin: 15000,
      feesMax: 50000,
      ratingAvg: "4.2",
      ratingCount: 4,
      status: "approved" as const,
    },
    {
      slug: "manipal-institute",
      name: "Manipal Institute of Technology",
      city: "Manipal",
      state: "Karnataka",
      type: "private" as const,
      establishedYear: 1957,
      affiliation: "UGC, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/5/5a/Manipal_University_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=1200",
      description:
        "MIT Manipal is one of India's oldest and most reputed private engineering colleges, known for its excellent infrastructure, diverse student body, and strong industry connections.",
      website: "https://manipal.edu/mit.html",
      feesMin: 380000,
      feesMax: 480000,
      ratingAvg: "4.0",
      ratingCount: 5,
      status: "approved" as const,
    },
    {
      slug: "delhi-university",
      name: "University of Delhi",
      city: "New Delhi",
      state: "Delhi",
      type: "government" as const,
      establishedYear: 1922,
      affiliation: "UGC, NAAC A+",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/6/65/DU_logo.png",
      bannerUrl: "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=1200",
      description:
        "The University of Delhi is one of India's oldest and most prestigious universities, known for its diverse academic programs, historic campus, and vibrant student life.",
      website: "http://www.du.ac.in",
      feesMin: 20000,
      feesMax: 100000,
      ratingAvg: "4.1",
      ratingCount: 4,
      status: "approved" as const,
    },
    {
      slug: "iisc-bangalore",
      name: "Indian Institute of Science",
      city: "Bangalore",
      state: "Karnataka",
      type: "government" as const,
      establishedYear: 1909,
      affiliation: "UGC, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/d/d3/IISc_logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1562774053-701939374585?w=1200",
      description:
        "IISc Bangalore is India's foremost research institution, consistently ranked #1 in research output. It is renowned for its doctoral programs, cutting-edge labs, and contributions to science and engineering.",
      website: "https://iisc.ac.in",
      feesMin: 50000,
      feesMax: 100000,
      ratingAvg: "4.9",
      ratingCount: 3,
      status: "approved" as const,
    },
    {
      slug: "iit-madras",
      name: "Indian Institute of Technology Madras",
      city: "Chennai",
      state: "Tamil Nadu",
      type: "government" as const,
      establishedYear: 1959,
      affiliation: "UGC, AICTE, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/6/69/IIT_Madras_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200",
      description:
        "IIT Madras is ranked #1 among Indian universities by NIRF. It is known for its world-class research park, deep tech ecosystem, and exceptional alumni network in Silicon Valley.",
      website: "https://www.iitm.ac.in",
      feesMin: 200000,
      feesMax: 250000,
      ratingAvg: "4.8",
      ratingCount: 5,
      status: "approved" as const,
    },
    {
      slug: "christ-university",
      name: "Christ University",
      city: "Bangalore",
      state: "Karnataka",
      type: "deemed" as const,
      establishedYear: 1969,
      affiliation: "UGC, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/8/88/Christ_University_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200",
      description:
        "Christ University is a top deemed university in Bangalore known for its management, law, and humanities programs. It offers a disciplined academic environment with strong placement support.",
      website: "https://christuniversity.in",
      feesMin: 100000,
      feesMax: 350000,
      ratingAvg: "3.8",
      ratingCount: 4,
      status: "approved" as const,
    },
    {
      slug: "symbiosis-pune",
      name: "Symbiosis International University",
      city: "Pune",
      state: "Maharashtra",
      type: "deemed" as const,
      establishedYear: 1971,
      affiliation: "UGC, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/5/5e/Symbiosis_International_University_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=1200",
      description:
        "Symbiosis International University in Pune is renowned for its diverse academic offerings, international collaborations, and emphasis on experiential learning across management, law, and liberal arts.",
      website: "https://siu.edu.in",
      feesMin: 300000,
      feesMax: 600000,
      ratingAvg: "4.0",
      ratingCount: 4,
      status: "approved" as const,
    },
    {
      slug: "iiit-hyderabad",
      name: "International Institute of Information Technology Hyderabad",
      city: "Hyderabad",
      state: "Telangana",
      type: "deemed" as const,
      establishedYear: 1998,
      affiliation: "UGC, NAAC A++",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/0/0d/IIIT_Hyderabad_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=1200",
      description:
        "IIIT Hyderabad is a top research-oriented university focused on computer science, AI, and information technology. It is known for its entrepreneurial ecosystem and cutting-edge research labs.",
      website: "https://www.iiit.ac.in",
      feesMin: 350000,
      feesMax: 500000,
      ratingAvg: "4.5",
      ratingCount: 4,
      status: "approved" as const,
    },
    {
      slug: "anna-university",
      name: "Anna University",
      city: "Chennai",
      state: "Tamil Nadu",
      type: "government" as const,
      establishedYear: 1978,
      affiliation: "UGC, AICTE, NAAC A+",
      logoUrl: "https://upload.wikimedia.org/wikipedia/en/0/0e/Anna_University_Logo.svg",
      bannerUrl: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1200",
      description:
        "Anna University is one of the largest technical universities in India, affiliating hundreds of engineering colleges across Tamil Nadu. Known for its strong engineering programs and affordable education.",
      website: "https://www.annauniv.edu",
      feesMin: 50000,
      feesMax: 120000,
      ratingAvg: "3.6",
      ratingCount: 5,
      status: "approved" as const,
    },
  ];

  const insertedColleges = await db
    .insert(colleges)
    .values(collegeData)
    .returning();

  console.log(`✅ ${insertedColleges.length} colleges created`);

  // ── Courses ──────────────────────────────────────────
  const courseTemplates: Record<
    string,
    Array<{
      name: string;
      degreeLevel: "undergraduate" | "postgraduate" | "diploma" | "phd";
      durationYears: number;
      feesFactor: number;
      seats: number;
      eligibility: string;
    }>
  > = {
    engineering: [
      { name: "B.Tech Computer Science", degreeLevel: "undergraduate", durationYears: 4, feesFactor: 4, seats: 120, eligibility: "10+2 with PCM, JEE Main/Advanced" },
      { name: "B.Tech Electrical Engineering", degreeLevel: "undergraduate", durationYears: 4, feesFactor: 4, seats: 60, eligibility: "10+2 with PCM, JEE Main/Advanced" },
      { name: "B.Tech Mechanical Engineering", degreeLevel: "undergraduate", durationYears: 4, feesFactor: 4, seats: 60, eligibility: "10+2 with PCM, JEE Main/Advanced" },
      { name: "M.Tech Computer Science", degreeLevel: "postgraduate", durationYears: 2, feesFactor: 2, seats: 30, eligibility: "B.Tech with valid GATE score" },
      { name: "Ph.D. Computer Science", degreeLevel: "phd", durationYears: 5, feesFactor: 2, seats: 15, eligibility: "M.Tech or equivalent with GATE/NET" },
    ],
    management: [
      { name: "MBA", degreeLevel: "postgraduate", durationYears: 2, feesFactor: 2, seats: 180, eligibility: "Bachelor's degree, CAT/GMAT score" },
      { name: "BBA", degreeLevel: "undergraduate", durationYears: 3, feesFactor: 3, seats: 120, eligibility: "10+2 with min 60%" },
      { name: "Executive MBA", degreeLevel: "postgraduate", durationYears: 1, feesFactor: 1.5, seats: 60, eligibility: "Bachelor's degree with 5+ years work experience" },
    ],
    science: [
      { name: "B.Sc Computer Science", degreeLevel: "undergraduate", durationYears: 3, feesFactor: 3, seats: 90, eligibility: "10+2 with PCM" },
      { name: "M.Sc Physics", degreeLevel: "postgraduate", durationYears: 2, feesFactor: 2, seats: 40, eligibility: "B.Sc with Physics major" },
      { name: "B.Sc Data Science", degreeLevel: "undergraduate", durationYears: 3, feesFactor: 3, seats: 60, eligibility: "10+2 with Mathematics" },
    ],
    mixed: [
      { name: "B.Tech Computer Science", degreeLevel: "undergraduate", durationYears: 4, feesFactor: 4, seats: 120, eligibility: "10+2 with PCM, entrance exam" },
      { name: "MBA", degreeLevel: "postgraduate", durationYears: 2, feesFactor: 2, seats: 120, eligibility: "Bachelor's degree with entrance exam" },
      { name: "B.Tech Electronics", degreeLevel: "undergraduate", durationYears: 4, feesFactor: 4, seats: 60, eligibility: "10+2 with PCM, entrance exam" },
      { name: "BBA", degreeLevel: "undergraduate", durationYears: 3, feesFactor: 3, seats: 90, eligibility: "10+2 with min 60%" },
    ],
  };

  const collegeCourseMappings: Record<string, string> = {
    "iit-bombay": "engineering",
    "iit-delhi": "engineering",
    "bits-pilani": "engineering",
    "iim-ahmedabad": "management",
    "nit-trichy": "engineering",
    "vit-vellore": "mixed",
    "srm-chennai": "mixed",
    "jadavpur-university": "mixed",
    "manipal-institute": "mixed",
    "delhi-university": "science",
    "iisc-bangalore": "engineering",
    "iit-madras": "engineering",
    "christ-university": "mixed",
    "symbiosis-pune": "management",
    "iiit-hyderabad": "engineering",
    "anna-university": "engineering",
  };

  let totalCourses = 0;
  for (const college of insertedColleges) {
    const templateKey = collegeCourseMappings[college.slug] || "mixed";
    const templates = courseTemplates[templateKey];
    const courseValues = templates.map((t) => ({
      collegeId: college.id,
      name: t.name,
      degreeLevel: t.degreeLevel,
      durationYears: t.durationYears,
      feesTotal: Math.round((college.feesMax ?? 300000) * t.feesFactor),
      seats: t.seats,
      eligibility: t.eligibility,
    }));
    await db.insert(courses).values(courseValues);
    totalCourses += courseValues.length;
  }
  console.log(`✅ ${totalCourses} courses created`);

  // ── Placements ───────────────────────────────────────
  const recruiterPools = [
    ["Google", "Microsoft", "Amazon", "Meta", "Apple", "Goldman Sachs"],
    ["TCS", "Infosys", "Wipro", "Deloitte", "KPMG", "EY"],
    ["McKinsey", "BCG", "Bain", "JP Morgan", "Morgan Stanley"],
    ["Flipkart", "Razorpay", "Swiggy", "PhonePe", "CRED", "Zerodha"],
  ];

  let totalPlacements = 0;
  for (const college of insertedColleges) {
    const years = [2022, 2023, 2024];
    const baseAvg = 6 + Math.random() * 20;
    const recruiterPool =
      recruiterPools[Math.floor(Math.random() * recruiterPools.length)];

    for (const year of years) {
      const yearFactor = 1 + (year - 2022) * 0.08;
      const avgPkg = (baseAvg * yearFactor).toFixed(2);
      const highestPkg = (baseAvg * yearFactor * (2 + Math.random())).toFixed(2);
      const placementPct = (70 + Math.random() * 28).toFixed(2);
      const numRecruiters = 3 + Math.floor(Math.random() * 4);
      const topRecruiters = recruiterPool
        .sort(() => Math.random() - 0.5)
        .slice(0, numRecruiters);

      await db.insert(placements).values({
        collegeId: college.id,
        year,
        avgPackageLpa: avgPkg,
        highestPackageLpa: highestPkg,
        placementPercentage: placementPct,
        topRecruiters,
      });
      totalPlacements++;
    }
  }
  console.log(`✅ ${totalPlacements} placement records created`);

  // ── Reviews ──────────────────────────────────────────
  const reviewTemplates = [
    {
      rating: 5,
      title: "Excellent institution, life-changing experience",
      content: "My time here was truly transformative. The professors are world-class and the curriculum is rigorous but rewarding.",
      pros: "World-class faculty, excellent infrastructure, strong alumni network",
      cons: "Can be stressful, limited social life during exams",
      courseStudied: "B.Tech Computer Science",
    },
    {
      rating: 4,
      title: "Great college with solid placements",
      content: "Overall a great experience. The campus is beautiful and the placement cell works hard to bring top companies.",
      pros: "Good placements, diverse student body, modern labs",
      cons: "Some courses need curriculum update, hostel food could improve",
      courseStudied: "B.Tech Electrical Engineering",
    },
    {
      rating: 4,
      title: "Valuable education and networking",
      content: "The network you build here is invaluable. The case study method of teaching really prepares you for real-world challenges.",
      pros: "Strong peer group, industry connections, case-based learning",
      cons: "Very competitive environment, high pressure",
      courseStudied: "MBA",
    },
    {
      rating: 3,
      title: "Decent college but has room to grow",
      content: "The college has potential but some areas need improvement. Teaching quality varies by department.",
      pros: "Affordable fees, good location, decent library",
      cons: "Inconsistent teaching quality, outdated labs in some departments",
      courseStudied: "B.Sc Computer Science",
    },
    {
      rating: 5,
      title: "Top-notch research opportunities",
      content: "If you're interested in research, this is the place to be. The labs are state-of-the-art and professors encourage publication.",
      pros: "Research focus, funded projects, international exposure",
      cons: "Less industry interaction compared to peers",
      courseStudied: "M.Tech Computer Science",
    },
    {
      rating: 3,
      title: "Good for academics, average for extracurriculars",
      content: "Academics are strong but the extracurricular scene could be more vibrant. Location is great though.",
      pros: "Strong academics, good location, affordable",
      cons: "Limited clubs and activities, small campus",
      courseStudied: "BBA",
    },
    {
      rating: 4,
      title: "Worth every penny spent",
      content: "The ROI is incredible. The skills I gained and the network I built have been invaluable for my career growth.",
      pros: "High ROI, practical learning, mentorship programs",
      cons: "Fast-paced, can feel overwhelming initially",
      courseStudied: "MBA",
    },
    {
      rating: 2,
      title: "Expected more from the brand name",
      content: "The name recognition is good but the actual experience didn't match expectations. Infrastructure needs upgrade.",
      pros: "Brand name, location",
      cons: "Outdated infrastructure, poor administration, limited practical exposure",
      courseStudied: "B.Tech Mechanical Engineering",
    },
  ];

  let totalReviews = 0;
  for (const college of insertedColleges) {
    const numReviews = 3 + Math.floor(Math.random() * 4);
    const shuffledTemplates = [...reviewTemplates]
      .sort(() => Math.random() - 0.5)
      .slice(0, numReviews);

    for (const template of shuffledTemplates) {
      const reviewer =
        studentUsers[Math.floor(Math.random() * studentUsers.length)];
      await db.insert(reviews).values({
        collegeId: college.id,
        userId: reviewer.id,
        rating: template.rating,
        title: template.title,
        content: template.content,
        pros: template.pros,
        cons: template.cons,
        courseStudied: template.courseStudied,
        graduationYear: 2020 + Math.floor(Math.random() * 5),
      });
      totalReviews++;
    }
  }
  console.log(`✅ ${totalReviews} reviews created`);

  console.log("\n🎉 Seed completed successfully!");
  console.log(`   ${insertedColleges.length} colleges`);
  console.log(`   ${totalCourses} courses`);
  console.log(`   ${totalPlacements} placement records`);
  console.log(`   ${totalReviews} reviews`);
  console.log(`   ${studentUsers.length + 1} users (1 admin, ${studentUsers.length} students)`);
  console.log("\n📧 Login credentials:");
  console.log("   Admin: admin@campuscompass.in / admin123");
  console.log("   Student: rahul@example.com / student123");
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
