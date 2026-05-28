import { addDays, setHours, setMinutes } from "date-fns";

import { db } from "../src/db";
import { countUsers } from "../src/db/queries";
import { eventAttendees, events, recurrenceSeries, users } from "../src/db/schema";
import { hashPassword } from "../src/lib/passwords";

async function main() {
  const existingUsers = await countUsers();

  if (existingUsers > 0) {
    console.log("Database already has users, skipping seed.");
    return;
  }

  const passwordHash = await hashPassword("password123");
  const adminId = crypto.randomUUID();
  const memberId = crypto.randomUUID();
  const seriesId = crypto.randomUUID();
  const eventOneId = crypto.randomUUID();
  const eventTwoId = crypto.randomUUID();

  await db.insert(users).values([
    {
      id: adminId,
      name: "Club Admin",
      email: "admin@paddleclub.test",
      passwordHash,
      role: "admin",
    },
    {
      id: memberId,
      name: "Club Member",
      email: "member@paddleclub.test",
      passwordHash,
      role: "member",
      canHost: true,
    },
  ]);

  const nextWednesday = addDays(new Date(), 7);
  const paddleStart = setMinutes(setHours(nextWednesday, 18), 0);
  const paddleEnd = setMinutes(setHours(nextWednesday, 20), 0);

  const nextSaturday = addDays(new Date(), 10);
  const socialStart = setMinutes(setHours(nextSaturday, 10), 0);
  const socialEnd = setMinutes(setHours(nextSaturday, 12), 0);

  await db.insert(recurrenceSeries).values({
    id: seriesId,
    title: "Wednesday Evening Paddle",
    description: "Weekly club paddle for all levels. Please arrive 15 minutes early to get on the water together.",
    weekday: 3,
    startTime: "18:00",
    endTime: "20:00",
    locationName: "Harbour Clubhouse",
    locationAddress: "Pier Road 1",
    locationNotes: "Meet by the equipment shed.",
    locationLatitude: 59.9078,
    locationLongitude: 10.7467,
    startDate: paddleStart.toISOString().slice(0, 10),
    endDate: addDays(paddleStart, 84).toISOString().slice(0, 10),
    createdByUserId: adminId,
    hostUserId: memberId,
  });

  await db.insert(events).values([
    {
      id: eventOneId,
      title: "Wednesday Evening Paddle",
      description: "Weekly club paddle for all levels. Please arrive 15 minutes early to get on the water together.",
      startsAt: paddleStart,
      endsAt: paddleEnd,
      locationName: "Harbour Clubhouse",
      locationAddress: "Pier Road 1",
      locationNotes: "Meet by the equipment shed.",
      locationLatitude: 59.9078,
      locationLongitude: 10.7467,
      createdByUserId: adminId,
      hostUserId: memberId,
      recurrenceSeriesId: seriesId,
    },
    {
      id: eventTwoId,
      title: "Saturday Skills Session",
      description: "Technique practice followed by coffee. Ideal for newer members and anyone who wants to improve balance and turns.",
      startsAt: socialStart,
      endsAt: socialEnd,
      locationName: "North Beach",
      locationAddress: "North Beach car park",
      locationNotes: "Bring spare dry clothes.",
      locationLatitude: 59.9281,
      locationLongitude: 10.7102,
      createdByUserId: adminId,
      hostUserId: memberId,
    },
  ]);

  await db.insert(eventAttendees).values({
    eventId: eventOneId,
    userId: memberId,
  });

  console.log("Seed completed.");
  console.log("Admin: admin@paddleclub.test / password123");
  console.log("Member/Host: member@paddleclub.test / password123");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
