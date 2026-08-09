const mongoose = require("mongoose");
const Listing = require("../models/app.js");
const { data } = require("./data.js");

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/list");
  console.log("MongoDB connected");
}

main()
  .then(async () => {
    await Listing.deleteMany({});
    console.log("Old listings deleted");

    await Listing.insertMany(data);
    console.log(`${data.length} listings inserted`);

    mongoose.connection.close();
  })
  .catch((err) => {
    console.log(err);
  });