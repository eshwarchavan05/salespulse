const regions = ['West', 'East', 'North', 'South', 'Central'];
const states = {
  West: ['California', 'Washington', 'Oregon', 'Nevada', 'Arizona'],
  East: ['New York', 'Florida', 'Massachusetts', 'Georgia', 'Pennsylvania'],
  North: ['Michigan', 'Minnesota', 'Wisconsin', 'Illinois', 'Ohio'],
  South: ['Texas', 'Louisiana', 'Alabama', 'Mississippi', 'Tennessee'],
  Central: ['Colorado', 'Missouri', 'Kansas', 'Nebraska', 'Iowa'],
};
const categories = ['Electronics', 'Clothing', 'Furniture', 'Food & Beverage', 'Sports', 'Books', 'Health & Beauty'];
const products = {
  Electronics: ['Laptop Pro 15"', 'Wireless Earbuds', 'Smart Watch Series 5', '4K Monitor 27"', 'Mechanical Keyboard', 'Gaming Mouse', 'Webcam HD', 'USB-C Hub'],
  Clothing: ['Premium Denim Jeans', 'Cotton T-Shirt Pack', 'Winter Jacket', 'Running Shoes', 'Business Suit', 'Casual Sneakers', 'Yoga Pants', 'Polo Shirt'],
  Furniture: ['Standing Desk', 'Ergonomic Chair', 'Bookshelf 5-tier', 'Coffee Table', 'Sofa 3-seater', 'Bed Frame Queen', 'Nightstand Set', 'Dining Table'],
  'Food & Beverage': ['Organic Coffee 1kg', 'Green Tea Premium', 'Protein Bar Box', 'Olive Oil Extra Virgin', 'Honey Raw 500g', 'Quinoa 2kg', 'Almond Butter', 'Mixed Nuts 1kg'],
  Sports: ['Yoga Mat Premium', 'Dumbbells Set 20kg', 'Running Treadmill', 'Cycling Helmet', 'Tennis Racket Pro', 'Basketball Official', 'Swimming Goggles', 'Resistance Bands'],
  Books: ['Business Strategy Guide', 'Data Science Handbook', 'Financial Freedom', 'Leadership Mastery', 'Python for Beginners', 'Marketing Essentials', 'Design Thinking', 'Startup Playbook'],
  'Health & Beauty': ['Vitamin D3 1000IU', 'Face Moisturizer SPF', 'Hair Growth Serum', 'Omega-3 Capsules', 'Eye Cream Advanced', 'Collagen Peptides', 'Probiotic 50B', 'Zinc Supplement'],
};
const customerTypes = ['New', 'Returning', 'VIP', 'Wholesale'];
const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Barbara', 'David', 'Susan', 'Richard', 'Jessica', 'Joseph', 'Sarah', 'Thomas', 'Karen', 'Christopher', 'Lisa', 'Priya', 'Arjun', 'Wei', 'Ana', 'Carlos', 'Fatima', 'Omar', 'Nina', 'Luca', 'Sofia'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Lee', 'Walker', 'Patel', 'Kim', 'Chen', 'Singh', 'Rivera', 'Torres', 'Nguyen', 'Murphy', 'Rossi', 'Okafor'];

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randFloat(min, max) { return parseFloat((Math.random() * (max - min) + min).toFixed(2)); }

// Seed-based pseudo-random for deterministic data
let seed = 42;
function seededRand() {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
}
function sRand(arr) { return arr[Math.floor(seededRand() * arr.length)]; }
function sRandInt(min, max) { return Math.floor(seededRand() * (max - min + 1)) + min; }
function sRandFloat(min, max) { return parseFloat((seededRand() * (max - min) + min).toFixed(2)); }

export function generateSalesData(rows = 5000) {
  seed = 42; // reset seed
  const data = [];
  const startDate = new Date('2022-01-01');
  const endDate = new Date('2024-12-31');
  const dayRange = Math.floor((endDate - startDate) / 86400000);
  const discounts = [0, 0, 0, 0.05, 0.1, 0.1, 0.15, 0.2];

  for (let i = 1; i <= rows; i++) {
    const region = sRand(regions);
    const state = sRand(states[region]);
    const category = sRand(categories);
    const product = sRand(products[category]);
    const qty = sRandInt(1, 20);

    let basePrice;
    if (category === 'Electronics') basePrice = sRandFloat(50, 1500);
    else if (category === 'Furniture') basePrice = sRandFloat(80, 800);
    else if (category === 'Clothing') basePrice = sRandFloat(20, 200);
    else if (category === 'Sports') basePrice = sRandFloat(15, 500);
    else if (category === 'Food & Beverage') basePrice = sRandFloat(5, 60);
    else if (category === 'Books') basePrice = sRandFloat(10, 60);
    else basePrice = sRandFloat(10, 150);

    const discount = sRand(discounts);
    const sales = parseFloat((qty * basePrice * (1 - discount)).toFixed(2));
    const costRatio = sRandFloat(0.45, 0.72);
    const profit = parseFloat((sales * (1 - costRatio)).toFixed(2));

    const dayOffset = Math.floor(seededRand() * dayRange);
    const date = new Date(startDate.getTime() + dayOffset * 86400000);
    const dateStr = date.toISOString().split('T')[0];
    const firstName = sRand(firstNames);
    const lastName = sRand(lastNames);

    data.push({
      order_id: `ORD-${String(i).padStart(5, '0')}`,
      date: dateStr,
      customer_name: `${firstName} ${lastName}`,
      region,
      state,
      product_category: category,
      product_name: product,
      quantity: qty,
      sales,
      profit,
      discount: parseFloat((discount * 100).toFixed(0)),
      customer_type: sRand(customerTypes),
    });
  }
  return data;
}

export const SAMPLE_DATA = generateSalesData(5000);
