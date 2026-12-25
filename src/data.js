// Placeholder data from the design mock-up.
// Replace PRODUCTS with your real data / API response.
export const PRODUCTS = [
  { id: 1, name: "Banarasi Silk Saree", price: 3299, orig: 4499, badge: "New", img: "/images/p1.jpg", grad: "#6a2a6e,#c9a24f" },
  { id: 2, name: "Floral Linen Saree", price: 1899, orig: 2499, badge: "Bestseller", img: "/images/p2.jpg", grad: "#e8dcc0,#a8c09a" },
  { id: 3, name: "Designer Tissue Saree", price: 2799, orig: 3799, img: "/images/p3.jpg", grad: "#d9a3c4,#f1d9c2" },
  { id: 4, name: "Party Wear Saree", price: 4299, orig: 5999, img: "/images/p4.jpg", grad: "#1d4a3a,#c9a24f" },
  { id: 5, name: "Kanchipuram Silk Saree", price: 5299, orig: 6999, img: "/images/p5.jpg", grad: "#7a1a30,#c9a24f" },
];

export const SLIDES = [
  { cls: "s1", eyebrow: "Timeless Elegance", title: "Elegance Woven in", em: "Tradition", text: "Discover timeless sarees crafted for moments that deserve to be remembered.", cta: "Explore Collection", href: "/#categories" },
  { cls: "s2", eyebrow: "Heritage Craftsmanship", title: "Royal", em: "Silk Sarees", text: "Handwoven masterpieces celebrating India's rich textile heritage.", cta: "Shop Silk Sarees", href: "/products?category=Silk Sarees" },
  { cls: "s3", eyebrow: "Modern Luxury", title: "Designer", em: "Party Wear", text: "Glamorous sarees for celebrations, receptions and special occasions.", cta: "Shop Party Wear", href: "/products?category=Party Wear" },
  { cls: "s4", eyebrow: "Everyday Grace", title: "Elegant", em: "Linen Sarees", text: "Lightweight, breathable and timeless designs for effortless sophistication.", cta: "Discover More", href: "/products?category=Linen Sarees" },
];

export const CATEGORIES = [
  { name: "Silk Sarees", img: "/images/silk_sarees (1).jpg", grad: "#8a1c2e,#c9a24f" },
  { name: "Linen Sarees", img: "/images/linen_sarees (1).jpg", grad: "#d9d2a6,#8aa879" },
  { name: "Tissue Sarees", img: "/images/tissue_sarees (1).jpg", grad: "#d7b3c9,#f1d9c2" },
  { name: "Party Wear", img: "/images/party_wear (1).jpg", grad: "#4a1238,#a0405e" },
  { name: "New Arrivals", img: "/images/new_arrivals (1).jpg", grad: "#e3a1ab,#f4d3c8" },
];

export const NAV = [
  ["Shop", "/products"],
  ["Sarees", [
    ["All Sarees", "/products"],
    ["Silk Sarees", "/products?category=Silk Sarees"],
    ["Linen Sarees", "/products?category=Linen Sarees"],
    ["Tissue Sarees", "/products?category=Tissue Sarees"],
    ["Party Wear", "/products?category=Party Wear"],
    ["New Arrivals", "/products"],
    ["Best Sellers", "/products"]
  ]],
  ["Favorites", "/favorites"],
  ["Cart", "/cart"],
  ["Services", "/services"],
  ["About Us", "/#story"],
  ["Contact", "/#contact"],
];

export const formatINR = (n) => "₹" + n.toLocaleString("en-IN");
