
const categories = {
  "Electronics": [
    "Scientific Calculator", "Headphones", "Laptop",
    "USB Flash Drive", "Phone Charger", "Keyboard",
    "Mouse", "Power Bank", "Smartphone", "Tablet",
    "Bluetooth Speaker", "Smart Watch", "Monitor",
    "Printer", "Webcam", "Microphone", "Router",
    "Memory Card", "Laptop Bag", "Computer Mouse Pad"
  ],
  "Books & Notes": [
    "Programming Textbook", "Mathematics Notes",
    "Economics Notes", "Physics Textbook",
    "Database Systems Notes", "Revision Book",
    "Chemistry Textbook", "Biology Notes",
    "Accounting Textbook", "Business Studies Notes",
    "Computer Science Book", "Statistics Notes",
    "English Dictionary", "Research Methods Book",
    "Networking Textbook", "Calculus Notes",
    "Operating Systems Book", "Java Programming Book",
    "Python Programming Book", "Entrepreneurship Notes"
  ],
  "Furniture": [
    "Study Desk", "Office Chair", "Bookshelf",
    "Study Table", "Bedside Table", "Wardrobe",
    "Plastic Chair", "Dining Table", "Shoe Rack",
    "Computer Desk", "Folding Chair", "Storage Cabinet",
    "Reading Table", "Book Stand", "Bed Frame",
    "Mattress", "Drawer Cabinet", "Sofa",
    "Small Table", "Study Lamp"
  ],
  "Clothing": [
    "Hoodie", "T-Shirt", "Jeans", "Jacket",
    "Sneakers", "Sweater", "Tracksuit", "Shorts",
    "School Shirt", "Formal Trousers", "Dress",
    "Skirt", "Sports Shoes", "Sandals",
    "Cap", "Socks", "Belt", "Raincoat",
    "Sports Jersey", "Slippers"
  ],
  "Hostel Essentials": [
    "Floor Mat", "Bedsheet", "Pillow",
    "Laundry Basket", "Water Bottle", "Bucket",
    "Mosquito Net", "Blanket", "Towel",
    "Toothbrush Holder", "Laundry Bag", "Hanger",
    "Plastic Basin", "Electric Kettle", "Mug",
    "Plate Set", "Spoon Set", "Food Flask",
    "Door Mat", "Storage Box"
  ],
  "Other": [
    "Backpack", "Wall Clock", "Umbrella",
    "Sports Bag", "Water Flask", "Football",
    "Basketball", "Skipping Rope", "Sunglasses",
    "Handbag", "Travel Bag", "Wallet",
    "Bicycle Lock", "Torch", "First Aid Kit",
    "Rain Boots", "Portable Fan", "Extension Cable",
    "Notebook", "Calculator Case"
  ]
};

const sellers = [
  "Brian", "Achieng", "Kevin", "Faith", "Mary",
  "Peter", "Lydia", "Sam", "James", "Grace",
  "Daniel", "Ann", "John", "Mercy", "David",
  "Michael", "Susan", "Dennis", "Joy", "Patrick"
];

const icons = {
  "Electronics": "💻",
  "Books & Notes": "📚",
  "Furniture": "🪑",
  "Clothing": "👕",
  "Hostel Essentials": "🧺",
  "Other": "🛍️"
};

const descriptions = [
  "Available in good condition and ready for use.",
  "Affordable item suitable for university students.",
  "Well maintained and gently used.",
  "Good quality item at a student-friendly price.",
  "Clean item, available for immediate purchase.",
  "Perfect for everyday campus use.",
  "A useful item for students living on campus.",
  "Excellent value for money.",
  "Available at an affordable price.",
  "Ideal for school and everyday activities.",
  "A great choice for university students.",
  "Quality item available for purchase."
];

const products = [];
const categoryNames = Object.keys(categories);

for (let i = 1; i <= 500; i++) {
  const category =
    categoryNames[(i - 1) % categoryNames.length];

  const items = categories[category];

  const itemName =
    items[
      Math.floor((i - 1) / categoryNames.length) %
      items.length
    ];

  const seller =
    sellers[(i - 1) % sellers.length];

  const price =
    200 + ((i * 137) % 4800);

  products.push({
    id: `item-${i}`,
    name: `${itemName} ${i}`,
    category: category,
    price: price,
    description:
      descriptions[(i - 1) % descriptions.length],
    seller: seller,
    phone: `07${String(10000000 + i).slice(-8)}`,
    icon: icons[category]
  });
}

// Convert products into JSON
const jsonData = JSON.stringify(products, null, 2);

// Display JSON in the console
console.log(jsonData);

// To save automatically when using Node.js:
// const fs = require("fs");
// fs.writeFileSync("data.json", jsonData);
    
