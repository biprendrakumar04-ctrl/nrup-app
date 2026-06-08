import { PrismaClient, Role, SystemStatus, ServiceStatus, JumpProfileMode, DayNightMode, RecordStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Users
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('Admin@123', salt);
  const ordoPassword = await bcrypt.hash('Ordo@123', salt);
  const ahapPassword = await bcrypt.hash('Ahap@123', salt);
  const jumperPassword = await bcrypt.hash('Jumper@123', salt);

  console.log('Creating users...');
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@ljrms.gov' },
    update: {},
    create: {
      email: 'admin@ljrms.gov',
      fullName: 'System Administrator',
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });

  const ordo = await prisma.user.upsert({
    where: { email: 'ordo@ljrms.gov' },
    update: {},
    create: {
      email: 'ordo@ljrms.gov',
      fullName: 'Chief Operations Officer (ORDO)',
      passwordHash: ordoPassword,
      role: Role.ORDO,
    },
  });

  const ahap = await prisma.user.upsert({
    where: { email: 'ahap@ljrms.gov' },
    update: {},
    create: {
      email: 'ahap@ljrms.gov',
      fullName: 'Lead Rigger Inspector (AHAP)',
      passwordHash: ahapPassword,
      role: Role.AHAP,
    },
  });

  const jumper1 = await prisma.user.upsert({
    where: { email: 'jumper1@ljrms.gov' },
    update: {},
    create: {
      email: 'jumper1@ljrms.gov',
      fullName: 'Test Jumper Alpha (TJ-1)',
      passwordHash: jumperPassword,
      role: Role.TEST_JUMPER,
    },
  });

  const jumper2 = await prisma.user.upsert({
    where: { email: 'jumper2@ljrms.gov' },
    update: {},
    create: {
      email: 'jumper2@ljrms.gov',
      fullName: 'Test Jumper Beta (TJ-2)',
      passwordHash: jumperPassword,
      role: Role.TEST_JUMPER,
    },
  });

  const jumper3 = await prisma.user.upsert({
    where: { email: 'jumper3@ljrms.gov' },
    update: {},
    create: {
      email: 'jumper3@ljrms.gov',
      fullName: 'Test Jumper Gamma (TJ-3)',
      passwordHash: jumperPassword,
      role: Role.TEST_JUMPER,
    },
  });

  console.log('Creating 16 Jump Systems...');
  // 2. Create exactly 16 Jump Systems
  const systems = [];
  for (let i = 1; i <= 16; i++) {
    const serialNumber = `LJS-${String(i).padStart(2, '0')}`;
    
    // Introduce some inspection variations
    let manual: SystemStatus = SystemStatus.OK;
    let ripcord: SystemStatus = SystemStatus.OK;
    let control: SystemStatus = SystemStatus.OK;
    let aad: SystemStatus = SystemStatus.OK;
    let overall: ServiceStatus = ServiceStatus.SERVICEABLE;

    if (i === 5) {
      manual = SystemStatus.SERVICE;
      overall = ServiceStatus.UNSERVICEABLE;
    } else if (i === 12) {
      aad = SystemStatus.FAILED;
      overall = ServiceStatus.UNSERVICEABLE;
    }

    const system = await prisma.jumpSystem.upsert({
      where: { serialNumber },
      update: {
        manualStatus: manual,
        ripcordStatus: ripcord,
        controlStatus: control,
        aadStatus: aad,
        overallStatus: overall,
      },
      create: {
        serialNumber,
        name: `Tactical Parachute System ${i}`,
        manualStatus: manual,
        ripcordStatus: ripcord,
        controlStatus: control,
        aadStatus: aad,
        overallStatus: overall,
        inspectedById: ahap.id,
        lastInspectedAt: new Date(),
      },
    });
    systems.push(system);
  }

  console.log('Creating Jump Profiles...');
  // 3. Create Standard Jump Profiles
  const profile1 = await prisma.jumpProfile.upsert({
    where: { name: 'Ripcord Main Night (Tactical)' },
    update: {},
    create: {
      name: 'Ripcord Main Night (Tactical)',
      mode: JumpProfileMode.RIPCORD_MAIN,
      exitAltitude: 12500,
      openingAltitude: 3500,
      speedAc: 130,
      dayNight: DayNightMode.NIGHT,
      o2Jump: true,
      loadJump: true,
    },
  });

  const profile2 = await prisma.jumpProfile.upsert({
    where: { name: 'BOC Day HAHO' },
    update: {},
    create: {
      name: 'BOC Day HAHO',
      mode: JumpProfileMode.BOC,
      exitAltitude: 15000,
      openingAltitude: 5000,
      speedAc: 120,
      dayNight: DayNightMode.DAY,
      o2Jump: true,
      loadJump: false,
    },
  });

  const profile3 = await prisma.jumpProfile.upsert({
    where: { name: 'DOBSL Low-Alt' },
    update: {},
    create: {
      name: 'DOBSL Low-Alt',
      mode: JumpProfileMode.DOBSL,
      exitAltitude: 4000,
      openingAltitude: 3000,
      speedAc: 90,
      dayNight: DayNightMode.DAY,
      o2Jump: false,
      loadJump: false,
    },
  });

  const profile4 = await prisma.jumpProfile.upsert({
    where: { name: 'Drogue Fall BOC HALO' },
    update: {},
    create: {
      name: 'Drogue Fall BOC HALO',
      mode: JumpProfileMode.DROGUE_BOC,
      exitAltitude: 25000,
      openingAltitude: 4000,
      speedAc: 140,
      dayNight: DayNightMode.NIGHT,
      o2Jump: true,
      loadJump: true,
    },
  });

  await prisma.jumpProfile.upsert({
    where: { name: 'Drogue Fall SL Day' },
    update: {},
    create: {
      name: 'Drogue Fall SL Day',
      mode: JumpProfileMode.DROGUE_SL,
      exitAltitude: 10000,
      openingAltitude: 3000,
      speedAc: 110,
      dayNight: DayNightMode.DAY,
      o2Jump: false,
      loadJump: false,
    },
  });

  console.log('Creating Seeded Jump Records...');
  // 4. Create Seeded Jump Records
  await prisma.jumpRecord.createMany({
    data: [
      {
        jumperId: jumper1.id,
        systemId: systems[0].id, // LJS-01
        profileId: profile1.id,
        ordoId: ordo.id,
        status: RecordStatus.SUCCESS,
        notes: 'Smooth exit, clean ripcord pull, soft landing.',
        jumpDate: new Date(Date.now() - 3600000 * 24 * 3), // 3 days ago
      },
      {
        jumperId: jumper2.id,
        systemId: systems[1].id, // LJS-02
        profileId: profile2.id,
        ordoId: ordo.id,
        status: RecordStatus.SUCCESS,
        notes: 'HAHO navigation training complete.',
        jumpDate: new Date(Date.now() - 3600000 * 24 * 2), // 2 days ago
      },
      {
        jumperId: jumper3.id,
        systemId: systems[2].id, // LJS-03
        profileId: profile3.id,
        ordoId: ordo.id,
        status: RecordStatus.ABORTED,
        notes: 'Aircraft electrical issue pre-exit. Jump aborted.',
        jumpDate: new Date(Date.now() - 3600000 * 24 * 1), // 1 day ago
      },
      {
        jumperId: jumper1.id,
        systemId: systems[3].id, // LJS-04
        profileId: profile4.id,
        ordoId: ordo.id,
        status: RecordStatus.INCIDENT,
        notes: 'Minor line twist on opening, cleared successfully.',
        jumpDate: new Date(Date.now() - 3600000 * 5), // 5 hours ago
      },
    ],
  });

  console.log('Creating Seeded Audit Logs...');
  // 5. Create Seeded Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        userId: admin.id,
        action: 'USER_UPSERT',
        details: 'Admin configured initial system users and safety personnel.',
        ipAddress: '127.0.0.1',
      },
      {
        userId: ahap.id,
        action: 'SYSTEM_INSPECT',
        details: 'AHAP updated inspection metrics for LJS-05 (Manual Status: SERVICE).',
        ipAddress: '127.0.0.1',
      },
      {
        userId: ordo.id,
        action: 'RECORD_CREATE',
        details: 'ORDO logged successful jump for Test Jumper Alpha on LJS-01.',
        ipAddress: '127.0.0.1',
      },
    ],
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
