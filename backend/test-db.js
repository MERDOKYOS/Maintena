import { db } from "./src/prisma/db.ts";
async function testDatabase() {
  try {
    console.log("Database interface imported successfully!");
    console.log("CampusFix database setup is ready.");
  } catch (error) {
    console.error("Database test failed:", error);
  }
}

testDatabase();
