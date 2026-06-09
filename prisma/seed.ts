import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  console.log("🌱 Seeding database...");

  // ─── Exams ────────────────────────────────────────────────────────────────
  const exams = await Promise.all([
    prisma.exam.upsert({
      where: { slug: "kas" },
      update: {},
      create: {
        slug: "kas",
        nameEn: "KAS",
        nameKn: "ಕೆಎಎಸ್ (KAS)",
        descriptionEn: "Karnataka Administrative Service - Group A & B exam conducted by KPSC",
        descriptionKn: "ಕರ್ನಾಟಕ ಆಡಳಿತ ಸೇವೆ - KPSC ನಡೆಸುವ ಗ್ರೂಪ್ A ಮತ್ತು B ಪರೀಕ್ಷೆ",
        category: "psc",
      },
    }),
    prisma.exam.upsert({
      where: { slug: "psi" },
      update: {},
      create: {
        slug: "psi",
        nameEn: "PSI",
        nameKn: "ಪಿಎಸ್‌ಐ (PSI)",
        descriptionEn: "Police Sub-Inspector exam conducted by Karnataka Police Recruitment",
        descriptionKn: "ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ನೇಮಕಾತಿ ನಡೆಸುವ ಪೊಲೀಸ್ ಉಪ-ನಿರೀಕ್ಷಕ ಪರೀಕ್ಷೆ",
        category: "police",
      },
    }),
    prisma.exam.upsert({
      where: { slug: "police-constable" },
      update: {},
      create: {
        slug: "police-constable",
        nameEn: "Police Constable",
        nameKn: "ಪೊಲೀಸ್ ಕಾನ್‌ಸ್ಟೇಬಲ್",
        descriptionEn: "Karnataka State Police Civil/Armed Constable recruitment",
        descriptionKn: "ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪೊಲೀಸ್ ನಾಗರಿಕ/ಸಶಸ್ತ್ರ ಕಾನ್‌ಸ್ಟೇಬಲ್ ನೇಮಕಾತಿ",
        category: "police",
      },
    }),
    prisma.exam.upsert({
      where: { slug: "fda" },
      update: {},
      create: {
        slug: "fda",
        nameEn: "FDA",
        nameKn: "ಎಫ್‌ಡಿಎ (FDA)",
        descriptionEn: "First Division Assistant exam for Group C services",
        descriptionKn: "ಗ್ರೂಪ್ C ಸೇವೆಗಳಿಗೆ ಮೊದಲ ವಿಭಾಗ ಸಹಾಯಕ ಪರೀಕ್ಷೆ",
        category: "psc",
      },
    }),
    prisma.exam.upsert({
      where: { slug: "sda" },
      update: {},
      create: {
        slug: "sda",
        nameEn: "SDA",
        nameKn: "ಎಸ್‌ಡಿಎ (SDA)",
        descriptionEn: "Second Division Assistant exam for Group C & D services",
        descriptionKn: "ಗ್ರೂಪ್ C ಮತ್ತು D ಸೇವೆಗಳಿಗೆ ಎರಡನೇ ವಿಭಾಗ ಸಹಾಯಕ ಪರೀಕ್ಷೆ",
        category: "psc",
      },
    }),
    prisma.exam.upsert({
      where: { slug: "pdo" },
      update: {},
      create: {
        slug: "pdo",
        nameEn: "PDO",
        nameKn: "ಪಿಡಿಒ (PDO)",
        descriptionEn: "Panchayat Development Officer exam for village-level administration",
        descriptionKn: "ಗ್ರಾಮ ಮಟ್ಟದ ಆಡಳಿತಕ್ಕಾಗಿ ಪಂಚಾಯತ್ ಅಭಿವೃದ್ಧಿ ಅಧಿಕಾರಿ ಪರೀಕ್ಷೆ",
        category: "panchayat",
      },
    }),
    prisma.exam.upsert({
      where: { slug: "village-accountant" },
      update: {},
      create: {
        slug: "village-accountant",
        nameEn: "Village Accountant",
        nameKn: "ಗ್ರಾಮ ಲೆಕ್ಕಿಗ",
        descriptionEn: "Revenue department exam for village accountant posts",
        descriptionKn: "ಗ್ರಾಮ ಲೆಕ್ಕಿಗ ಹುದ್ದೆಗಳಿಗೆ ಕಂದಾಯ ಇಲಾಖೆ ಪರೀಕ್ಷೆ",
        category: "revenue",
      },
    }),
    prisma.exam.upsert({
      where: { slug: "forest-guard" },
      update: {},
      create: {
        slug: "forest-guard",
        nameEn: "Forest Guard",
        nameKn: "ಅರಣ್ಯ ರಕ್ಷಕ",
        descriptionEn: "Karnataka Forest Department Guard & Watcher recruitment",
        descriptionKn: "ಕರ್ನಾಟಕ ಅರಣ್ಯ ಇಲಾಖೆ ರಕ್ಷಕ ಮತ್ತು ವಾಚರ್ ನೇಮಕಾತಿ",
        category: "other",
      },
    }),
  ]);

  console.log(`✅ Created ${exams.length} exams`);

  // ─── PSI Tests ────────────────────────────────────────────────────────────
  const psiExam = exams.find((e) => e.slug === "psi")!;

  const psiTest1 = await prisma.test.upsert({
    where: { id: "psi-mock-1" },
    update: {},
    create: {
      id: "psi-mock-1",
      examId: psiExam.id,
      titleEn: "PSI Mock Test 1 - Full Length",
      titleKn: "PSI ಮಾಕ್ ಟೆಸ್ಟ್ 1 - ಸಂಪೂರ್ಣ",
      descriptionEn: "Complete mock test covering all PSI syllabus topics",
      descriptionKn: "PSI ಪಠ್ಯಕ್ರಮದ ಎಲ್ಲಾ ವಿಷಯಗಳನ್ನು ಒಳಗೊಂಡ ಸಂಪೂರ್ಣ ಮಾಕ್ ಟೆಸ್ಟ್",
      duration: 120,
      totalMarks: 100,
      negativeMarking: 0.25,
      testType: "mock",
      isPremium: false,
    },
  });

  // Questions for PSI Mock Test 1
  const psiQuestions = [
    {
      textEn: "Who is the Governor of Karnataka?",
      textKn: "ಕರ್ನಾಟಕದ ರಾಜ್ಯಪಾಲರು ಯಾರು?",
      options: [
        { textEn: "Thaawarchand Gehlot", textKn: "ಥಾವರ್‌ಚಂದ್ ಗೆಹ್ಲೋಟ್", isCorrect: true },
        { textEn: "Vajubhai Vala", textKn: "ವಜೂಭಾಯಿ ವಾಲಾ", isCorrect: false },
        { textEn: "Hans Raj Bhardwaj", textKn: "ಹಂಸ ರಾಜ್ ಭಾರದ್ವಾಜ್", isCorrect: false },
        { textEn: "Y. S. Vivekananda Reddy", textKn: "ವೈ.ಎಸ್. ವಿವೇಕಾನಂದ ರೆಡ್ಡಿ", isCorrect: false },
      ],
      explanationEn: "Thaawarchand Gehlot is the current Governor of Karnataka, appointed in July 2021.",
      explanationKn: "ಥಾವರ್‌ಚಂದ್ ಗೆಹ್ಲೋಟ್ ಅವರು ಜುಲೈ 2021 ರಲ್ಲಿ ನೇಮಕಗೊಂಡ ಕರ್ನಾಟಕದ ಪ್ರಸ್ತುತ ರಾಜ್ಯಪಾಲರು.",
      subject: "gk",
    },
    {
      textEn: "Which river is known as the 'Lifeline of Karnataka'?",
      textKn: "ಯಾವ ನದಿಯನ್ನು 'ಕರ್ನಾಟಕದ ಜೀವನಾಡಿ' ಎಂದು ಕರೆಯಲಾಗುತ್ತದೆ?",
      options: [
        { textEn: "Tungabhadra", textKn: "ತುಂಗಭದ್ರಾ", isCorrect: false },
        { textEn: "Cauvery", textKn: "ಕಾವೇರಿ", isCorrect: true },
        { textEn: "Krishna", textKn: "ಕೃಷ್ಣಾ", isCorrect: false },
        { textEn: "Sharavathi", textKn: "ಶರಾವತಿ", isCorrect: false },
      ],
      explanationEn: "The Cauvery river is known as the 'Lifeline of Karnataka' as it supports agriculture in much of the state.",
      explanationKn: "ಕಾವೇರಿ ನದಿಯನ್ನು 'ಕರ್ನಾಟಕದ ಜೀವನಾಡಿ' ಎಂದು ಕರೆಯಲಾಗುತ್ತದೆ.",
      subject: "gk",
    },
    {
      textEn: "The Karnataka State emblem features which animal?",
      textKn: "ಕರ್ನಾಟಕ ರಾಜ್ಯ ಲಾಂಛನದಲ್ಲಿ ಯಾವ ಪ್ರಾಣಿ ಇದೆ?",
      options: [
        { textEn: "Lion", textKn: "ಸಿಂಹ", isCorrect: false },
        { textEn: "Elephant", textKn: "ಆನೆ", isCorrect: false },
        { textEn: "Two Elephants and Sharabha (mythical creature)", textKn: "ಎರಡು ಆನೆಗಳು ಮತ್ತು ಶರಭ", isCorrect: true },
        { textEn: "Tiger", textKn: "ಹುಲಿ", isCorrect: false },
      ],
      explanationEn: "Karnataka's state emblem features two elephants and a Sharabha (mythical creature) along with Gandaberunda (two-headed bird).",
      explanationKn: "ಕರ್ನಾಟಕದ ರಾಜ್ಯ ಲಾಂಛನದಲ್ಲಿ ಎರಡು ಆನೆಗಳು ಮತ್ತು ಶರಭ ಹಾಗೂ ಗಂಡಬೇರುಂಡ ಇದೆ.",
      subject: "gk",
    },
    {
      textEn: "In the number series: 2, 6, 12, 20, 30, ?, what comes next?",
      textKn: "ಸಂಖ್ಯೆ ಸರಣಿಯಲ್ಲಿ: 2, 6, 12, 20, 30, ?, ಮುಂದೆ ಏನು ಬರುತ್ತದೆ?",
      options: [
        { textEn: "40", textKn: "40", isCorrect: false },
        { textEn: "42", textKn: "42", isCorrect: true },
        { textEn: "36", textKn: "36", isCorrect: false },
        { textEn: "44", textKn: "44", isCorrect: false },
      ],
      explanationEn: "The pattern is n(n+1): 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42",
      explanationKn: "ಮಾದರಿ n(n+1): 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42",
      subject: "reasoning",
    },
    {
      textEn: "A train 150m long passes a telegraph post in 15 seconds. What is the speed of the train?",
      textKn: "150 ಮೀ ಉದ್ದದ ರೈಲು 15 ಸೆಕೆಂಡ್‌ಗಳಲ್ಲಿ ಟೆಲಿಗ್ರಾಫ್ ಕಂಬ ದಾಟುತ್ತದೆ. ರೈಲಿನ ವೇಗ ಎಷ್ಟು?",
      options: [
        { textEn: "36 km/h", textKn: "36 ಕಿ.ಮೀ/ಗಂ", isCorrect: true },
        { textEn: "54 km/h", textKn: "54 ಕಿ.ಮೀ/ಗಂ", isCorrect: false },
        { textEn: "72 km/h", textKn: "72 ಕಿ.ಮೀ/ಗಂ", isCorrect: false },
        { textEn: "10 km/h", textKn: "10 ಕಿ.ಮೀ/ಗಂ", isCorrect: false },
      ],
      explanationEn: "Speed = 150/15 = 10 m/s = 10 × (18/5) = 36 km/h",
      explanationKn: "ವೇಗ = 150/15 = 10 ಮೀ/ಸೆ = 10 × (18/5) = 36 ಕಿ.ಮೀ/ಗಂ",
      subject: "maths",
    },
  ];

  for (let i = 0; i < psiQuestions.length; i++) {
    const q = psiQuestions[i];
    const question = await prisma.question.create({
      data: {
        testId: psiTest1.id,
        textEn: q.textEn,
        textKn: q.textKn,
        explanationEn: q.explanationEn,
        explanationKn: q.explanationKn,
        marks: 1,
        order: i + 1,
        subject: q.subject,
      },
    });

    for (let j = 0; j < q.options.length; j++) {
      await prisma.option.create({
        data: {
          questionId: question.id,
          textEn: q.options[j].textEn,
          textKn: q.options[j].textKn,
          isCorrect: q.options[j].isCorrect,
          order: j + 1,
        },
      });
    }
  }

  console.log(`✅ Created PSI Mock Test 1 with ${psiQuestions.length} questions`);

  // ─── FDA Test ─────────────────────────────────────────────────────────────
  const fdaExam = exams.find((e) => e.slug === "fda")!;

  await prisma.test.upsert({
    where: { id: "fda-mock-1" },
    update: {},
    create: {
      id: "fda-mock-1",
      examId: fdaExam.id,
      titleEn: "FDA Mock Test 1",
      titleKn: "FDA ಮಾಕ್ ಟೆಸ್ಟ್ 1",
      duration: 90,
      totalMarks: 75,
      negativeMarking: 0,
      testType: "mock",
      isPremium: false,
    },
  });

  // ─── KAS Test ─────────────────────────────────────────────────────────────
  const kasExam = exams.find((e) => e.slug === "kas")!;

  await prisma.test.upsert({
    where: { id: "kas-prelim-1" },
    update: {},
    create: {
      id: "kas-prelim-1",
      examId: kasExam.id,
      titleEn: "KAS Preliminary Mock Test 1",
      titleKn: "KAS ಪ್ರಾಥಮಿಕ ಮಾಕ್ ಟೆಸ್ಟ್ 1",
      duration: 150,
      totalMarks: 200,
      negativeMarking: 0.25,
      testType: "mock",
      isPremium: false,
    },
  });

  await prisma.test.upsert({
    where: { id: "kas-prelim-pyq-2023" },
    update: {},
    create: {
      id: "kas-prelim-pyq-2023",
      examId: kasExam.id,
      titleEn: "KAS 2023 Previous Year Paper",
      titleKn: "KAS 2023 ಹಿಂದಿನ ವರ್ಷದ ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆ",
      duration: 150,
      totalMarks: 200,
      negativeMarking: 0.25,
      testType: "pyq",
      isPremium: true,
    },
  });

  console.log("✅ Created KAS and FDA tests");

  // ─── Sample Live Class ────────────────────────────────────────────────────
  await prisma.liveClass.upsert({
    where: { id: "live-sample-1" },
    update: {},
    create: {
      id: "live-sample-1",
      titleEn: "PSI Exam - Karnataka GK Special Class",
      titleKn: "PSI ಪರೀಕ್ಷೆ - ಕರ್ನಾಟಕ ಸಾಮಾನ್ಯ ಜ್ಞಾನ ವಿಶೇಷ ತರಗತಿ",
      youtubeVideoId: "dQw4w9WgXcQ", // Replace with actual YouTube video ID
      scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      isLive: false,
    },
  });

  console.log("✅ Created sample live class");
  console.log("🎉 Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
