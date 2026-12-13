// Contact page copy (brief G-01: full form on the Contact page, with office info).

const en = {
  meta: "Contact InvestKaro: call, WhatsApp or send an enquiry. AMFI-registered Mutual Fund Distributor, ARN-327920.",
  title: "Contact Us",
  sub: "Call, WhatsApp or leave your details. We usually call back within one working day.",
  call: "Call us",
  callNote: "Ashutosh Singh",
  wa: "WhatsApp",
  waNote: "Send a message any time",
  waOpen: "Open chat",
  office: "Office",
  // Office address shared by InvestKaro, 13 Dec. Google Business link awaited.
  address: ["Cinema Road, Rampur Pratappur Factory", "Pratappur, Uttar Pradesh 274703"],
  map: "Open in Google Maps",
  mapTitle: "Map of the InvestKaro office in Pratappur",
  serving: "We serve families across India, on call and online.",
  arn: "AMFI-registered Mutual Fund Distributor",
};
export type ContactText = typeof en;

const hi: ContactText = {
  meta: "InvestKaro से संपर्क करें: कॉल, WhatsApp या अपनी जानकारी भेजें। AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर, ARN-327920.",
  title: "संपर्क करें",
  sub: "कॉल कीजिए, WhatsApp कीजिए या अपनी जानकारी छोड़िए। हम आमतौर पर एक कामकाजी दिन में कॉल करते हैं।",
  call: "कॉल करें",
  callNote: "आशुतोष सिंह",
  wa: "WhatsApp",
  waNote: "कभी भी संदेश भेजिए",
  waOpen: "चैट खोलें",
  office: "ऑफिस",
  address: ["सिनेमा रोड, रामपुर प्रतापपुर फ़ैक्ट्री", "प्रतापपुर, उत्तर प्रदेश 274703"],
  map: "Google Maps में खोलें",
  mapTitle: "प्रतापपुर में InvestKaro ऑफिस का नक्शा",
  serving: "हम पूरे भारत के परिवारों की मदद करते हैं, कॉल और ऑनलाइन।",
  arn: "AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर",
};

export const contactText = { en, hi };
