/* Maison Dorcin: site configuration. Edit contact details, links and sample copy here. */
window.MD_CONFIG = {
  brand: "Maison Dorcin",
  tagline: "Natural Hair • Beauty • Lifestyle",
  currency: "USD",

  /* Store locations. `wa` = digits only (country code + number) for wa.me links. */
  locations: [
    { key: "new-york", name: "New York",           phone: "+1 862 704 0412", wa: "18627040412", note: "Main line" },
    { key: "hinche",   name: "Hinche",             phone: "+509 40 79 7914", wa: "50940797914", address: "22 Charlemagne Peralte, Hinche, Haiti" },
    { key: "delmas",   name: "Delmas 19",          phone: "+509 47 40 3416", wa: "50947403416", note: "Port-au-Prince" },
    { key: "st-raphael", name: "St. Raphaël", phone: "+509 32 91 4031", wa: "50932914031" }
  ],
  address: "22 Charlemagne Peralte, Hinche, Haiti",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=22+Charlemagne+Peralte+Hinche+Haiti",

  /* Social links.
     TODO: Facebook and Instagram exact profile URLs are not known yet. They currently
     point to each platform's search for "Maison Dorcin". Replace `url` with the real
     profile links once confirmed (e.g. https://www.instagram.com/<handle>/). */
  socials: {
    facebook:  { label: "Facebook",  handle: "Maison Dorcin",   url: "https://www.facebook.com/search/top?q=Maison%20Dorcin" },
    instagram: { label: "Instagram", handle: "Maison Dorcin",   url: "https://www.instagram.com/explore/search/keyword/?q=Maison%20Dorcin" },
    tiktok:    { label: "TikTok",    handle: "@maisondorcinhair", url: "https://www.tiktok.com/@maisondorcinhair" }
  },

  /* Rotating announcement bar messages (shown on every page).
     A string is English; use { t: "...", lang: "ht" } for a Kreyòl phrase. */
  announcements: [
    "Natural Hair • Beauty • Lifestyle",
    "Retail & wholesale. Order on WhatsApp",
    "Serving New York and Haiti",
    { t: "Cheve Natirèl ak Pwodwi Bote", lang: "ht" }
  ],

  /* "Get new arrivals on WhatsApp" block in the footer: opens the first location (New York). */
  updatesMessage: "Hello Maison Dorcin! Please add me to your new arrivals updates.",

  /* Customer reviews are OFF until the shop has real ones. To enable later:
     1. set showReviews to true,
     2. add real quotes below (first name + city), and/or give a product in
        assets/data/products.json a non-empty "reviews" array ([{ "name": "Aisha, Brooklyn", "text": "...", "rating": 5 }])
        plus an optional numeric "rating" (average out of 5).
     Nothing review-related is rendered while showReviews is false or the lists are empty. */
  showReviews: false,
  testimonials: [
    /* { quote: "…", name: "First name", city: "City" } */
  ]
};
