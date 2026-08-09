const data = [
  {
    title: "Cozy Beachfront Cottage",
    description: "Relax in this beautiful cottage with direct beach access and stunning ocean views.",
    image: "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?auto=format&fit=crop&w=800&q=80",
    price: 1500,
    location: "Malibu",
    country: "United States"
  },
  {
    title: "Modern Loft in Downtown",
    description: "A stylish modern loft located in the heart of the city, perfect for urban travelers.",
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80",
    price: 1200,
    location: "New York City",
    country: "United States"
  },
  {
    title: "Mountain Retreat",
    description: "Enjoy a peaceful stay in this cozy mountain cabin surrounded by nature.",
    image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=800&q=80",
    price: 1000,
    location: "Aspen",
    country: "United States"
  },
  {
    title: "Historic Villa in Tuscany",
    description: "Experience Italian countryside living in this beautiful traditional villa.",
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80",
    price: 2500,
    location: "Florence",
    country: "Italy"
  },
  {
    title: "Secluded Treehouse Getaway",
    description: "Stay among the trees in this unique and peaceful treehouse retreat.",
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
    price: 800,
    location: "Portland",
    country: "United States"
  },
  {
    title: "Beachfront Paradise",
    description: "Wake up next to the ocean in this luxurious beachfront accommodation.",
    image: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=800&q=80",
    price: 2000,
    location: "Cancun",
    country: "Mexico"
  },
  {
    title: "Rustic Cabin by the Lake",
    description: "A relaxing cabin beside a beautiful lake, perfect for nature lovers.",
    image: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=800&q=80",
    price: 900,
    location: "Lake Tahoe",
    country: "United States"
  },
  {
    title: "Luxury Penthouse with City Views",
    description: "Enjoy breathtaking city views from this modern luxury penthouse.",
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=800&q=80",
    price: 3500,
    location: "Los Angeles",
    country: "United States"
  },

  // 9
  {
    title: "Ski Chalet in the Alps",
    description: "A beautiful chalet close to the slopes with stunning mountain views.",
    image: "https://images.unsplash.com/photo-1544986581-efac024faf62?auto=format&fit=crop&w=800&q=80",
    price: 3000,
    location: "Verbier",
    country: "Switzerland"
  },

  // 10
  {
    title: "Safari Lodge",
    description: "Experience an unforgettable wildlife adventure from this comfortable safari lodge.",
    image: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80",
    price: 4000,
    location: "Serengeti",
    country: "Tanzania"
  },

  // 11
  {
    title: "Canal House",
    description: "Stay in a charming historic house beside the famous canals of Amsterdam.",
    image: "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=800&q=80",
    price: 1800,
    location: "Amsterdam",
    country: "Netherlands"
  },

  // 12
  {
    title: "Private Island Retreat",
    description: "Enjoy complete privacy and beautiful tropical beaches on your own island retreat.",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    price: 10000,
    location: "Fiji",
    country: "Fiji"
  },

  // 13
  {
    title: "Luxury Villa in Bali",
    description: "Relax in a private villa with a pool surrounded by tropical greenery.",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
    price: 2200,
    location: "Bali",
    country: "Indonesia"
  },

  // 14
  {
    title: "Ocean View Apartment",
    description: "Modern apartment with beautiful ocean views and easy access to local attractions.",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
    price: 1700,
    location: "Goa",
    country: "India"
  },

  // 15
  {
    title: "Royal Palace Stay",
    description: "Experience traditional architecture and luxury in this beautiful palace-style property.",
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80",
    price: 2800,
    location: "Jaipur",
    country: "India"
  },

  // 16
  {
    title: "Forest Cabin",
    description: "Escape from city life and enjoy a peaceful stay surrounded by a dense forest.",
    image: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=800&q=80",
    price: 1100,
    location: "Manali",
    country: "India"
  },

  // 17
  {
    title: "Desert Camp",
    description: "Enjoy a unique desert experience with comfortable accommodation under the stars.",
    image: "https://images.unsplash.com/photo-1542401886-65d6c60dbd3d?auto=format&fit=crop&w=800&q=80",
    price: 1400,
    location: "Jaisalmer",
    country: "India"
  },

  // 18
  {
    title: "Lake View Resort",
    description: "A peaceful resort with beautiful lake views and comfortable modern rooms.",
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80",
    price: 1900,
    location: "Udaipur",
    country: "India"
  },

  // 19
  {
    title: "Luxury Apartment",
    description: "Modern luxury apartment located close to restaurants, shopping and city attractions.",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
    price: 2300,
    location: "Dubai",
    country: "United Arab Emirates"
  },

  // 20
  {
    title: "Snowy Mountain Resort",
    description: "Enjoy a comfortable winter vacation surrounded by beautiful snowy mountains.",
    image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
    price: 2700,
    location: "Manali",
    country: "India"
  }
];

module.exports = { data };