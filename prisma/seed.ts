import { PrismaClient } from "../app/generated/prisma";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Garma Gharam database...");

  // Clear existing data
  await prisma.review.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash("password123", 12);

  // --- CHEFS ---
  const chef1 = await prisma.user.create({
    data: {
      name: "Priya Sharma",
      email: "priya@example.com",
      password: hashedPassword,
      phone: "9876543210",
      city: "Delhi",
      pincode: "110001",
      role: "CHEF",
      bio: "Rajasthani home cook with 15 years of experience. Specialising in authentic North Indian curries and sweets.",
      cuisines: JSON.stringify(["North Indian", "Punjabi", "Desserts"]),
      deliveryRadius: 3,
      isVerified: true,
    },
  });

  const chef2 = await prisma.user.create({
    data: {
      name: "Anitha Nair",
      email: "anitha@example.com",
      password: hashedPassword,
      phone: "9123456789",
      city: "Bangalore",
      pincode: "560001",
      role: "CHEF",
      bio: "Kerala native bringing authentic Sadya flavours to the city. Everything cooked fresh daily with coconut oil.",
      cuisines: JSON.stringify(["South Indian", "Kerala"]),
      fssaiNumber: "10019011000123",
      deliveryRadius: 5,
      isVerified: true,
    },
  });

  const chef3 = await prisma.user.create({
    data: {
      name: "Rekha Gupta",
      email: "rekha@example.com",
      password: hashedPassword,
      phone: "9988776655",
      city: "Mumbai",
      pincode: "400001",
      role: "CHEF",
      bio: "Bengali homestyle cooking — comfort food that reminds you of home. Macher jhol every Friday!",
      cuisines: JSON.stringify(["Bengali", "Street Food", "Desserts"]),
      deliveryRadius: 2,
      isVerified: false,
    },
  });

  // --- CUSTOMERS ---
  await prisma.user.create({
    data: {
      name: "Rahul Mehta",
      email: "rahul@example.com",
      password: hashedPassword,
      phone: "9000000001",
      city: "Delhi",
      pincode: "110002",
      role: "CUSTOMER",
      address: "42, Lajpat Nagar, New Delhi",
    },
  });

  await prisma.user.create({
    data: {
      name: "Sneha Patel",
      email: "sneha@example.com",
      password: hashedPassword,
      phone: "9000000002",
      city: "Bangalore",
      pincode: "560002",
      role: "CUSTOMER",
      address: "15, Koramangala 4th Block, Bangalore",
    },
  });

  // --- DISHES ---
  await prisma.dish.create({
    data: {
      title: "Dal Makhani",
      description:
        "Slow-cooked black lentils in a rich, creamy tomato gravy with generous butter and cream. Served with tandoori roti.",
      cuisine: "North Indian",
      dietType: "VEG",
      price: 120,
      quantityAvailable: 15,
      quantityOrdered: 3,
      isAvailableToday: true,
      availableFrom: "12:00",
      availableTill: "20:00",
      chefId: chef1.id,
    },
  });

  await prisma.dish.create({
    data: {
      title: "Butter Chicken",
      description:
        "Tender chicken pieces marinated in spices, cooked in a velvety tomato-cream sauce. A classic crowd favourite.",
      cuisine: "North Indian",
      dietType: "NON_VEG",
      price: 180,
      quantityAvailable: 10,
      quantityOrdered: 5,
      isAvailableToday: true,
      availableFrom: "12:00",
      availableTill: "20:00",
      chefId: chef1.id,
    },
  });

  await prisma.dish.create({
    data: {
      title: "Kerala Fish Curry",
      description:
        "Fresh Rohu fish cooked in a tangy coconut milk and kudampuli (Gamboge) gravy. Authentic Malabar recipe.",
      cuisine: "Kerala",
      dietType: "NON_VEG",
      price: 200,
      quantityAvailable: 8,
      quantityOrdered: 2,
      isAvailableToday: true,
      availableFrom: "13:00",
      availableTill: "19:00",
      chefId: chef2.id,
    },
  });

  await prisma.dish.create({
    data: {
      title: "Avial",
      description:
        "Mixed vegetables cooked in coconut and yogurt gravy, finished with coconut oil and curry leaves. A Kerala Sadya essential.",
      cuisine: "Kerala",
      dietType: "VEG",
      price: 130,
      quantityAvailable: 12,
      quantityOrdered: 4,
      isAvailableToday: true,
      availableFrom: "12:00",
      availableTill: "18:00",
      chefId: chef2.id,
    },
  });

  await prisma.dish.create({
    data: {
      title: "Macher Jhol",
      description:
        "Light Bengali fish curry with potatoes and eggplant in a mustard-spiced gravy. Comfort food at its finest.",
      cuisine: "Bengali",
      dietType: "NON_VEG",
      price: 160,
      quantityAvailable: 10,
      quantityOrdered: 0,
      isAvailableToday: true,
      availableFrom: "12:30",
      availableTill: "19:30",
      chefId: chef3.id,
    },
  });

  await prisma.dish.create({
    data: {
      title: "Mishti Doi",
      description:
        "Sweet, creamy Bengali yogurt set in clay pots. Mildly sweet with a caramel undertone. Perfect after a heavy meal.",
      cuisine: "Bengali",
      dietType: "VEG",
      price: 60,
      quantityAvailable: 20,
      quantityOrdered: 0,
      isAvailableToday: true,
      availableFrom: "12:00",
      availableTill: "21:00",
      chefId: chef3.id,
    },
  });

  console.log("✅ Seed complete!");
  console.log(`   3 chefs, 2 customers, 6 dishes created.`);
  console.log(
    `   Login credentials (all accounts): password = "password123"`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
