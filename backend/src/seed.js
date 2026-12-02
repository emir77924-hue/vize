import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";
import { parseDate } from "./utils/date.js";

await connectDatabase();
await Event.deleteMany({});
await User.deleteMany({});

const passwordHash = await bcrypt.hash("seed-secret-password", 10);
const seedUser = await User.create({
  name: "Seed Kullanıcısı",
  email: "seed@kampus.edu.tr",
  passwordHash,
});

// insertMany setter'ları çağırmaz — tarihleri manuel dönüştürüyoruz
const processedEvents = seedEvents.map((e) => ({
  ...e,
  date: parseDate(e.date),
  owner: seedUser._id,
}));
const created = await Event.insertMany(processedEvents);
console.log(`${created.length} etkinlik eklendi`);
await mongoose.disconnect();
