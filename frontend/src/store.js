// Shop details shown on the Contact page, footer and WhatsApp button. Edit these to change them.
export const STORE = {
  name: 'Premo',
  phone: '+44 7347 614091',
  whatsapp: '447347614091', // country code + number, no + or spaces
  email: 'support@premo.pk',
  address: 'F-8, Islamabad, Pakistan',
  hours: 'Monday to Saturday, 10 am to 8 pm',
};

export const waLink = (text) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

export const CATEGORIES = [
  { name: 'Mobile Phones', icon: '📱', hue: '#3B4FD8' },
  { name: 'Watches', icon: '⌚', hue: '#B45309' },
  { name: 'Audio', icon: '🎧', hue: '#0E7C86' },
  { name: 'Sound Systems', icon: '🔊', hue: '#0EA5A0' },
  { name: 'Charging', icon: '🔌', hue: '#D97706' },
  { name: 'Content Creation', icon: '🎥', hue: '#DB2777' },
  { name: 'Furniture', icon: '🪑', hue: '#A16207' },
  { name: 'Computer Accessories', icon: '⌨️', hue: '#2563EB' },
  { name: 'Mobile Accessories', icon: '📲', hue: '#059669' },
];

// Soft coloured background behind drawn product pictures (photos get a white background)
export const imageBg = (image, category) => {
  if (!String(image || '').endsWith('.svg')) return '#ffffff';
  const h = (CATEGORIES.find((c) => c.name === category) || {}).hue || '#0E7C86';
  return `radial-gradient(circle at 50% 58%, ${h}38 0%, ${h}14 42%, transparent 70%), linear-gradient(160deg, ${h}22, ${h}06)`;
};

export const BRANDS = ['Apple', 'Samsung', 'Rolex', 'Rado', 'Omega', 'Sony', 'JBL', 'Anker', 'Logitech', 'DJI', 'Interwood', 'Habitt'];

export const SLIDES = [
  { tag: 'Luxury watches', title: 'Rolex and Rado, authentic with box and papers', text: 'Submariner, Explorer, DiaStar and more. Pay securely online or on delivery.', cta: 'Shop watches', category: 'Watches', bg: 'linear-gradient(120deg,#0B3B2E,#14532D 55%,#A16207)', images: ['/products/2001-1.jpg', '/products/2007-1.jpg'] },
  { tag: 'Flagship phones', title: 'iPhone 15 Pro Max and Galaxy S24 Ultra', text: 'Pay with card, JazzCash or Easypaisa. Free delivery across Pakistan.', cta: 'Shop phones', category: 'Mobile Phones', bg: 'linear-gradient(120deg,#1B2A4A,#3B4FD8)', images: ['/products/1003-1.jpg', '/products/1004-1.jpg'] },
  { tag: 'Earbuds from Rs 2,499', title: 'Wireless earbuds for every budget', text: 'Audionic, Intouch and more, with long battery life and deep bass.', cta: 'Shop audio', category: 'Audio', bg: 'linear-gradient(120deg,#0E5C5A,#0E7C86 50%,#65A30D)', images: ['/products/3019-1.jpg', '/products/3012-1.jpg'] },
  { tag: 'Up to 13% off', title: 'JBL Flip 6 and party sound systems', text: 'Waterproof portable speakers and 2.1 systems with RGB lights.', cta: 'Shop sound', category: 'Sound Systems', bg: 'linear-gradient(120deg,#3B0764,#7E22CE 55%,#DB2777)', images: ['/products/4001-1.jpg', '/products/4014-1.jpg'] },
  { tag: 'Creator week', title: 'Ring lights, tripods and vlog kits', text: 'Everything you need to start your YouTube and TikTok channel.', cta: 'Shop creator gear', category: 'Content Creation', bg: 'linear-gradient(120deg,#7C2D12,#C2410C 55%,#F59E0B)', images: ['/products/6001-1.jpg', '/products/6014-1.jpg'] },
];
