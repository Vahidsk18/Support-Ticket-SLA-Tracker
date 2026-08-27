import "dotenv/config";
import argon2 from "argon2";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log("🌱 Starting database seed...");

  // --------------------------------------------------
  // Passwords
  // --------------------------------------------------

  const reporterPassword = await argon2.hash("Reporter@123");
  const agentPassword = await argon2.hash("Agent@123");

  // --------------------------------------------------
  // Users
  // --------------------------------------------------

  const reporter = await prisma.user.upsert({
    where: {
      email: "reporter@example.com",
    },
    update: {
      name: "Demo Reporter",
      role: "REPORTER",
      password: reporterPassword,
    },
    create: {
      name: "Demo Reporter",
      email: "reporter@example.com",
      password: reporterPassword,
      role: "REPORTER",
    },
  });

  const agent = await prisma.user.upsert({
    where: {
      email: "agent@example.com",
    },
    update: {
      name: "Demo Agent",
      role: "AGENT",
      password: agentPassword,
    },
    create: {
      name: "Demo Agent",
      email: "agent@example.com",
      password: agentPassword,
      role: "AGENT",
    },
  });

  console.log("✅ Users created:");
  console.log(`   Reporter: ${reporter.email}`);
  console.log(`   Agent:    ${agent.email}`);

  // --------------------------------------------------
  // Holidays
  // --------------------------------------------------

  const holidays = [
    {
      date: new Date("2026-01-26T00:00:00.000Z"),
      name: "Republic Day",
    },
    {
      date: new Date("2026-08-15T00:00:00.000Z"),
      name: "Independence Day",
    },
    {
      date: new Date("2026-10-02T00:00:00.000Z"),
      name: "Gandhi Jayanti",
    },
  ];

  for (const holiday of holidays) {
    await prisma.holiday.upsert({
      where: {
        date: holiday.date,
      },
      update: {
        name: holiday.name,
      },
      create: holiday,
    });
  }

  console.log("✅ Holidays created");

  // --------------------------------------------------
  // Tickets
  // --------------------------------------------------

  const existingTickets = await prisma.ticket.count();

  if (existingTickets === 0) {
    const openTicket = await prisma.ticket.create({
      data: {
        title: "Unable to login",
        description:
          "Customer is unable to login to the support portal.",
        priority: "HIGH",
        status: "OPEN",
        reporterId: reporter.id,
      },
    });

    const assignedTicket = await prisma.ticket.create({
      data: {
        title: "Payment issue",
        description:
          "Customer reports that a payment was completed but the order is still pending.",
        priority: "URGENT",
        status: "IN_PROGRESS",
        reporterId: reporter.id,
        assigneeId: agent.id,
        firstResponseAt: new Date(),
      },
    });

    const resolvedTicket = await prisma.ticket.create({
      data: {
        title: "Password reset request",
        description:
          "Customer requested assistance with resetting their password.",
        priority: "MEDIUM",
        status: "RESOLVED",
        reporterId: reporter.id,
        assigneeId: agent.id,
        firstResponseAt: new Date(),
        resolvedAt: new Date(),
      },
    });

    // --------------------------------------------------
    // Comments
    // --------------------------------------------------

    await prisma.comment.create({
      data: {
        content: "I am unable to login to my account.",
        ticketId: openTicket.id,
        authorId: reporter.id,
      },
    });

    await prisma.comment.create({
      data: {
        content: "I am investigating the payment issue.",
        ticketId: assignedTicket.id,
        authorId: agent.id,
      },
    });

    await prisma.comment.create({
      data: {
        content: "Password reset completed successfully.",
        ticketId: resolvedTicket.id,
        authorId: agent.id,
      },
    });

    console.log("✅ Demo tickets and comments created");
  } else {
    console.log("ℹ️ Tickets already exist. Skipping ticket seed.");
  }

  console.log("");
  console.log("🎉 Database seed completed successfully!");
  console.log("");
  console.log("Demo accounts:");
  console.log("--------------------------------");
  console.log("REPORTER");
  console.log("Email:    reporter@example.com");
  console.log("Password: Reporter@123");
  console.log("");
  console.log("AGENT");
  console.log("Email:    agent@example.com");
  console.log("Password: Agent@123");
  console.log("--------------------------------");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });