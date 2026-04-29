const fs = require('fs');

// 1. Update src/constants/index.js
let constants = fs.readFileSync('src/constants/index.js', 'utf8');
constants = constants.replace(/FREE_SHIPPING_THRESHOLD = 99;/, 'FREE_SHIPPING_THRESHOLD = 8000;');
constants = constants.replace(/SHIPPING_COST = 9.99;/, 'SHIPPING_COST = 800;');
constants = constants.replace(/Under \$100/g, 'Under ₹8000');
constants = constants.replace(/\$100 – \$500/g, '₹8000 – ₹40,000');
constants = constants.replace(/\$500 – \$1,000/g, '₹40,000 – ₹80,000');
constants = constants.replace(/\$1,000 – \$3,000/g, '₹80,000 – ₹2,50,000');
constants = constants.replace(/Over \$3,000/g, 'Over ₹2,50,000');
// Update the min/max values
constants = constants.replace(/min: 0, max: 100/, 'min: 0, max: 8000');
constants = constants.replace(/min: 100, max: 500/, 'min: 8000, max: 40000');
constants = constants.replace(/min: 500, max: 1000/, 'min: 40000, max: 80000');
constants = constants.replace(/min: 1000, max: 3000/, 'min: 80000, max: 250000');
constants = constants.replace(/min: 3000, max: Infinity/, 'min: 250000, max: Infinity');
fs.writeFileSync('src/constants/index.js', constants);
console.log('constants updated');

// 2. Update mockData.js
let mockData = fs.readFileSync('src/constants/mockData.js', 'utf8');
mockData = mockData.replace(/price:\s*([\d.]+)/g, (match, p1) => {
  return 'price: ' + Math.round(parseFloat(p1) * 83);
});
mockData = mockData.replace(/originalPrice:\s*([\d.]+)/g, (match, p1) => {
  return 'originalPrice: ' + Math.round(parseFloat(p1) * 83);
});
fs.writeFileSync('src/constants/mockData.js', mockData);
console.log('mockData updated');

// 3. Update HomePage.jsx
let homePage = fs.readFileSync('src/features/products/pages/HomePage.jsx', 'utf8');
homePage = homePage.replace(/over \$99/g, 'over ₹8000');
homePage = homePage.replace(/\$\{p\.price\?\.toFixed\(2\)\}/g, '₹{Math.round(p.price)}');
fs.writeFileSync('src/features/products/pages/HomePage.jsx', homePage);
console.log('HomePage updated');

// 4. Update ProductDetailPage.jsx
let pdp = fs.readFileSync('src/features/products/pages/ProductDetailPage.jsx', 'utf8');
pdp = pdp.replace(/over \$99/g, 'over ₹8000');
fs.writeFileSync('src/features/products/pages/ProductDetailPage.jsx', pdp);
console.log('ProductDetailPage updated');

// 5. Update utils/index.js formatPrice
let utils = fs.readFileSync('src/utils/index.js', 'utf8');
utils = utils.replace(/new Intl\.NumberFormat\("en-US", \{[\s\S]*?minimumFractionDigits: 2,\s*\}\)/, `new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })`);
// also remove parseFloat(subtotal.toFixed(2)) and replace with Math.round(subtotal)
utils = utils.replace(/parseFloat\(subtotal\.toFixed\(2\)\)/g, 'Math.round(subtotal)');
utils = utils.replace(/parseFloat\(shipping\.toFixed\(2\)\)/g, 'Math.round(shipping)');
utils = utils.replace(/parseFloat\(tax\.toFixed\(2\)\)/g, 'Math.round(tax)');
utils = utils.replace(/parseFloat\(total\.toFixed\(2\)\)/g, 'Math.round(total)');
fs.writeFileSync('src/utils/index.js', utils);
console.log('utils updated');
