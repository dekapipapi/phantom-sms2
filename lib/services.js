// ===========================================
// SERVICES - Edit this to control what your customers see
// creditCost = how many credits each rental costs the customer
// ===========================================

export const SERVICES = [
  // Messaging
  { code: "tg", name: "Telegram", icon: "✈️", category: "Messaging", creditCost: 1 },
  { code: "wa", name: "WhatsApp", icon: "💬", category: "Messaging", creditCost: 1 },
  { code: "ds", name: "Discord", icon: "🎮", category: "Messaging", creditCost: 1 },
  { code: "si", name: "Signal", icon: "🔒", category: "Messaging", creditCost: 1 },

  // Social
  { code: "ig", name: "Instagram", icon: "📸", category: "Social", creditCost: 1 },
  { code: "fb", name: "Facebook", icon: "👤", category: "Social", creditCost: 1 },
  { code: "tw", name: "Twitter/X", icon: "🐦", category: "Social", creditCost: 1 },
  { code: "oi", name: "TikTok", icon: "🎵", category: "Social", creditCost: 1 },
  { code: "sn", name: "Snapchat", icon: "👻", category: "Social", creditCost: 1 },

  // Email
  { code: "go", name: "Google/Gmail", icon: "📧", category: "Email", creditCost: 1 },
  { code: "ms", name: "Microsoft", icon: "🪟", category: "Email", creditCost: 1 },
  { code: "yi", name: "Yahoo", icon: "📨", category: "Email", creditCost: 1 },

  // Shopping
  { code: "am", name: "Amazon", icon: "📦", category: "Shopping", creditCost: 1 },

  // Dating
  { code: "tn", name: "Tinder", icon: "🔥", category: "Dating", creditCost: 1 },
  { code: "bm", name: "Bumble", icon: "🐝", category: "Dating", creditCost: 1 },
  { code: "hu", name: "Hinge", icon: "💕", category: "Dating", creditCost: 1 },

  // Streaming
  { code: "nf", name: "Netflix", icon: "🎬", category: "Streaming", creditCost: 1 },
  { code: "sp", name: "Spotify", icon: "🎵", category: "Streaming", creditCost: 1 },
  { code: "dp", name: "Disney+", icon: "🏰", category: "Streaming", creditCost: 1 },

  // Other
  { code: "da", name: "Any other", icon: "📱", category: "Other", creditCost: 1 },
];

export const CATEGORIES = [
  "All", "Messaging", "Social", "Email", "Shopping", "Dating", "Streaming", "Other",
];

// CREDIT PACKS - what customers can buy via Stripe
export const CREDIT_PACKS = [
  { id: "pack_5",  credits: 5,  priceSEK: 500,  label: "5 Credits",  description: "100 SEK/credit" },
  { id: "pack_15", credits: 15, priceSEK: 1200, label: "15 Credits", description: "80 SEK/credit", popular: true },
  { id: "pack_50", credits: 50, priceSEK: 3500, label: "50 Credits", description: "70 SEK/credit" },
];
