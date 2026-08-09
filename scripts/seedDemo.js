const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

const User = require("../models/user");
const Listing = require("../models/app");

const DB_URL = "mongodb://127.0.0.1:27017/list";

async function seed() {

    await mongoose.connect(DB_URL);

    console.log("MongoDB connected ✅");

    // ========================================
    // CLEAR OLD DEMO DATA
    // ========================================

    console.log("Removing old data...");

    await Listing.deleteMany({});
    await User.deleteMany({});

    console.log("Old users and listings removed ✅");


    // ========================================
    // CREATE HOST 1
    // ========================================

    const hostGaurav = new User({
        username: "hostGaurav",
        email: "host@123",
        role: "host"
    });

    await User.register(hostGaurav, "123");


    // ========================================
    // CREATE HOST 2
    // ========================================

    const hostGaurav1 = new User({
        username: "hostGaurav1",
        email: "host2@123",
        role: "host"
    });

    await User.register(hostGaurav1, "123");


    console.log("Hosts created ✅");


    // ========================================
    // HOST GAURAV - 10 LISTINGS
    // ========================================

    const listingsGaurav = [

        {
            title: "Royal Lake Palace Retreat",
            description:
                "A magnificent palace-inspired luxury retreat overlooking the serene waters of Udaipur. Perfect for guests seeking royal architecture, elegant interiors and unforgettable sunset views.",
            image:
                "https://images.unsplash.com/photo-1587135941948-670b381f08ce",
            price: 28000,
            location: "Udaipur",
            country: "India",
            owner: hostGaurav._id
        },

        {
            title: "Heritage Palace Villa",
            description:
                "Experience royal Indian hospitality in a beautifully restored heritage villa featuring grand courtyards, traditional architecture and luxurious modern amenities.",
            image:
                "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d",
            price: 32000,
            location: "Jaipur",
            country: "India",
            owner: hostGaurav._id
        },

        {
            title: "Royal Garden Palace",
            description:
                "An elegant palace stay surrounded by landscaped gardens and historic architecture. Ideal for families, celebrations and luxury weekend escapes.",
            image:
                "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
            price: 24000,
            location: "Jodhpur",
            country: "India",
            owner: hostGaurav._id
        },

        {
            title: "Grand Heritage Haveli",
            description:
                "A sophisticated haveli combining centuries-old character with premium rooms, beautiful courtyards and peaceful private spaces.",
            image:
                "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d",
            price: 18000,
            location: "Jaisalmer",
            country: "India",
            owner: hostGaurav._id
        },

        {
            title: "Royal Desert Palace",
            description:
                "A luxurious desert palace surrounded by golden landscapes. Enjoy elegant rooms, private terraces and spectacular evening views.",
            image:
                "https://images.unsplash.com/photo-1548013146-72479768bada",
            price: 22000,
            location: "Jaisalmer",
            country: "India",
            owner: hostGaurav._id
        },

        {
            title: "Luxury Hillside Resort",
            description:
                "A premium hillside resort featuring panoramic mountain views, infinity-style pools and beautifully designed luxury accommodation.",
            image:
                "https://images.unsplash.com/photo-1540541338287-41700207dee6",
            price: 26000,
            location: "Manali",
            country: "India",
            owner: hostGaurav._id
        },

        {
            title: "Royal Waterfront Villa",
            description:
                "An exclusive waterfront villa with elegant architecture, private outdoor spaces and breathtaking views.",
            image:
                "https://images.unsplash.com/photo-1613490493576-7fde63acd811",
            price: 35000,
            location: "Goa",
            country: "India",
            owner: hostGaurav._id
        },

        {
            title: "Luxury Tropical Bungalow",
            description:
                "A peaceful high-end bungalow surrounded by tropical greenery with a private pool and spacious outdoor living area.",
            image:
                "https://images.unsplash.com/photo-1601918774946-25832a4be0d6",
            price: 29000,
            location: "Goa",
            country: "India",
            owner: hostGaurav._id
        },

        {
            title: "Mountain Royal Retreat",
            description:
                "A premium mountain retreat designed for guests who want privacy, luxury and spectacular Himalayan scenery.",
            image:
                "https://images.unsplash.com/photo-1510798831971-661eb04b3739",
            price: 21000,
            location: "Shimla",
            country: "India",
            owner: hostGaurav._id
        },

        {
            title: "Grand Palace Garden Stay",
            description:
                "Stay in an elegant palace-style property with landscaped gardens, spacious rooms and sophisticated interiors.",
            image:
                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
            price: 27000,
            location: "Mysuru",
            country: "India",
            owner: hostGaurav._id
        }

    ];


    // ========================================
    // HOST GAURAV1 - 10 LISTINGS
    // ========================================

    const listingsGaurav1 = [

        {
            title: "Majestic Lakefront Palace",
            description:
                "A spectacular luxury palace overlooking a peaceful lake, offering grand architecture, elegant rooms and premium hospitality.",
            image:
                "https://images.unsplash.com/photo-1566073771259-6a8506099945",
            price: 30000,
            location: "Udaipur",
            country: "India",
            owner: hostGaurav1._id
        },

        {
            title: "Luxury Infinity Pool Villa",
            description:
                "A modern luxury villa featuring a stunning infinity pool, spacious living areas and beautiful views.",
            image:
                "https://images.unsplash.com/photo-1613490493576-7fde63acd811",
            price: 38000,
            location: "Alibaug",
            country: "India",
            owner: hostGaurav1._id
        },

        {
            title: "Royal Jaipur Mansion",
            description:
                "A grand mansion inspired by Rajasthan's royal heritage, combining traditional design with luxurious contemporary facilities.",
            image:
                "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6",
            price: 25000,
            location: "Jaipur",
            country: "India",
            owner: hostGaurav1._id
        },

        {
            title: "Luxury Beachfront Resort",
            description:
                "A high-end beachfront resort with tropical surroundings, elegant rooms and relaxing ocean views.",
            image:
                "https://images.unsplash.com/photo-1505881502353-a1986add3762",
            price: 33000,
            location: "Goa",
            country: "India",
            owner: hostGaurav1._id
        },

        {
            title: "Private Pool Bungalow",
            description:
                "A sophisticated private bungalow offering a peaceful garden, swimming pool and premium interiors.",
            image:
                "https://images.unsplash.com/photo-1601918774946-25832a4be0d6",
            price: 27000,
            location: "Lonavala",
            country: "India",
            owner: hostGaurav1._id
        },

        {
            title: "Royal Fort View Residence",
            description:
                "A beautifully designed luxury residence offering panoramic fort views and an unforgettable heritage experience.",
            image:
                "https://images.unsplash.com/photo-1477587458883-47145ed94245",
            price: 23000,
            location: "Jodhpur",
            country: "India",
            owner: hostGaurav1._id
        },

        {
            title: "Luxury Forest Villa",
            description:
                "A private high-end villa surrounded by lush forest, perfect for guests seeking peace, privacy and nature.",
            image:
                "https://images.unsplash.com/photo-1449157291145-7efd050a4d0e",
            price: 20000,
            location: "Wayanad",
            country: "India",
            owner: hostGaurav1._id
        },

        {
            title: "Premium Himalayan Resort",
            description:
                "A luxury mountain resort with beautiful architecture, peaceful surroundings and panoramic Himalayan views.",
            image:
                "https://images.unsplash.com/photo-1510798831971-661eb04b3739",
            price: 24000,
            location: "Manali",
            country: "India",
            owner: hostGaurav1._id
        },

        {
            title: "Exclusive Goa Villa",
            description:
                "A sophisticated private villa close to Goa's beaches with spacious rooms, tropical gardens and premium amenities.",
            image:
                "https://images.unsplash.com/photo-1600607688969-a5bfcd646154",
            price: 31000,
            location: "Goa",
            country: "India",
            owner: hostGaurav1._id
        },

        {
            title: "Grand Heritage Resort",
            description:
                "A luxurious heritage resort offering traditional architecture, elegant rooms, landscaped gardens and premium service.",
            image:
                "https://images.unsplash.com/photo-1564501049412-61c2a3083791",
            price: 29000,
            location: "Ranthambore",
            country: "India",
            owner: hostGaurav1._id
        }

    ];


    // ========================================
    // INSERT LISTINGS
    // ========================================

    await Listing.insertMany([
        ...listingsGaurav,
        ...listingsGaurav1
    ]);

    console.log("20 luxury listings created ✅");


    // ========================================
    // SUMMARY
    // ========================================

    console.log("");
    console.log("========================================");
    console.log("DEMO DATA READY 🎉");
    console.log("========================================");
    console.log("");
    console.log("HOST 1");
    console.log("Username: hostGaurav");
    console.log("Password: 123");
    console.log("Listings: 10");
    console.log("");
    console.log("HOST 2");
    console.log("Username: hostGaurav1");
    console.log("Password: 123");
    console.log("Listings: 10");
    console.log("");
    console.log("TOTAL LISTINGS: 20");
    console.log("========================================");

    await mongoose.connection.close();
}

seed().catch(async (err) => {

    console.error("SEED ERROR ❌");
    console.error(err);

    await mongoose.connection.close();

    process.exit(1);
});