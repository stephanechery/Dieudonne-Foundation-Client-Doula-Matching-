import { PrismaClient } from '@prisma/client';
import { defaultMatcherConfig, rankDoulas } from '../lib/matcher';

const prisma = new PrismaClient();

const doulas = [
  {
    firstName: 'Marie',
    lastName: 'Charles',
    email: 'marie.charles@example.com',
    languages: ['English', 'Haitian Creole'],
    zip: '46205',
    maxRadiusMiles: 20,
    certifications: ['CD(DONA)'],
    yearsExperience: 7,
    specialties: ['Birth planning', 'Advocacy'],
    capacity: 6
  },
  {
    firstName: 'Ruth',
    lastName: 'Bastien',
    email: 'ruth.bastien@example.com',
    languages: ['Haitian Creole'],
    zip: '46220',
    maxRadiusMiles: 15,
    certifications: ['CPD'],
    yearsExperience: 5,
    specialties: ['Postpartum care'],
    capacity: 4
  },
  {
    firstName: 'Ana',
    lastName: 'Lopez',
    email: 'ana.lopez@example.com',
    languages: ['English', 'Spanish'],
    zip: '46222',
    maxRadiusMiles: 18,
    certifications: ['CLE'],
    yearsExperience: 6,
    specialties: ['Lactation'],
    capacity: 5
  },
  {
    firstName: 'Grace',
    lastName: 'Johnson',
    email: 'grace.johnson@example.com',
    languages: ['English'],
    zip: '46201',
    maxRadiusMiles: 25,
    certifications: ['CD(DONA)'],
    yearsExperience: 10,
    specialties: ['Birth planning', 'Loss support'],
    capacity: 8
  }
];

const additionalDoulas = Array.from({ length: 8 }).map((_, index) => ({
  firstName: `Doula${index + 5}`,
  lastName: 'Support',
  email: `doula${index + 5}@example.com`,
  languages: ['English'],
  zip: ['46203', '46204', '46205', '46208'][index % 4],
  maxRadiusMiles: 18,
  certifications: ['CPD'],
  yearsExperience: 3 + index,
  specialties: ['Postpartum care'],
  capacity: 4
}));

const clients = [
  {
    firstName: 'Elise',
    lastName: 'Jean',
    email: 'elise.jean@example.com',
    phone: '3175551001',
    preferredLanguage: 'Haitian Creole',
    zip: '46205',
    stage: 'prenatal',
    dueDate: new Date('2024-12-20'),
    riskFlags: ['First birth'],
    supportNeeds: ['Birth planning'],
    consentShare: true,
    notes: 'Prefers Haitian Creole speaking doula.'
  },
  {
    firstName: 'Kiara',
    lastName: 'Brown',
    email: 'kiara.brown@example.com',
    phone: '3175551002',
    preferredLanguage: 'English',
    zip: '46220',
    stage: 'postpartum',
    dueDate: new Date('2024-08-01'),
    riskFlags: ['Previous cesarean'],
    supportNeeds: ['Postpartum care'],
    consentShare: true,
    notes: ''
  }
];

const additionalClients = Array.from({ length: 18 }).map((_, index) => ({
  firstName: `Client${index + 3}`,
  lastName: 'Family',
  email: `client${index + 3}@example.com`,
  phone: `3175551${(index + 3).toString().padStart(3, '0')}`,
  preferredLanguage: index % 3 === 0 ? 'Haitian Creole' : 'English',
  zip: ['46201', '46202', '46203', '46204', '46205', '46208'][index % 6],
  stage: ['prenatal', 'labor', 'postpartum'][index % 3],
  dueDate: new Date('2024-11-01'),
  riskFlags: index % 4 === 0 ? ['High blood pressure'] : [],
  supportNeeds: index % 2 === 0 ? ['Advocacy'] : ['Lactation'],
  consentShare: true,
  notes: ''
}));

async function main() {
  await prisma.claim.deleteMany();
  await prisma.match.deleteMany();
  await prisma.client.deleteMany();
  await prisma.doula.deleteMany();
  await prisma.user.deleteMany();
  await prisma.systemSetting.deleteMany();

  await prisma.systemSetting.createMany({
    data: Object.entries(defaultMatcherConfig).map(([key, value]) => ({
      key,
      value: value.toString()
    }))
  });

  const doulaRecords = await Promise.all(
    [...doulas, ...additionalDoulas].map((doula) =>
      prisma.doula.create({
        data: {
          ...doula,
          phone: '3175552000',
          currentCaseload: 0
        }
      })
    )
  );

  const clientRecords = await Promise.all(
    [...clients, ...additionalClients].map((client) => prisma.client.create({ data: client }))
  );

  for (const client of clientRecords) {
    const ranked = rankDoulas(
      {
        id: client.id,
        zip: client.zip,
        preferredLanguage: client.preferredLanguage,
        stage: client.stage as any,
        specialties: client.supportNeeds
      },
      doulaRecords.map((doula) => ({
        id: doula.id,
        zip: doula.zip,
        languages: doula.languages,
        specialties: doula.specialties,
        yearsExperience: doula.yearsExperience,
        certifications: doula.certifications,
        maxRadiusMiles: doula.maxRadiusMiles,
        currentCaseload: doula.currentCaseload,
        capacity: doula.capacity
      })),
      defaultMatcherConfig
    ).slice(0, 3);

    await prisma.$transaction(
      ranked.map((match) =>
        prisma.match.create({
          data: {
            clientId: client.id,
            doulaId: match.doulaId,
            status: 'proposed',
            score: match.score,
            signals: match.signals
          }
        })
      )
    );
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
