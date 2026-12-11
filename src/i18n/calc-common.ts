// Strings shared by both detailed calculators: action bar, PDF report frame.

const en = {
  pdf: "Download PDF report",
  share: "Share on WhatsApp",
  talk: "Discuss this plan with InvestKaro",
  pdfHint:
    "**To get the PDF:** press **Download PDF report**, then in the window that opens set Destination / printer to **Save as PDF** and press Save. Every chart, the summary and the full year-by-year table are included.",
  date: "Date",
  by: "InvestKaro · Ashutosh Singh · ARN-327920",
  amfi: "AMFI-registered Mutual Fund Distributor",
  std: "Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
  inputs: "Your inputs",
  results: "Your results",
  shareMsg: (title: string, url: string) => `I worked out my plan on InvestKaro's ${title}: ${url}`,
  other: "Try the other calculator",
  see: "See my results",
  seeNote: "Free. Your numbers stay in this browser.",
  edit: "Change my inputs",
  resultsTitle: "Your results",
};
export type CommonText = typeof en;

const hi: CommonText = {
  pdf: "PDF रिपोर्ट डाउनलोड करें",
  share: "WhatsApp पर भेजें",
  talk: "इस प्लान पर InvestKaro से बात करें",
  pdfHint:
    "**PDF कैसे बनाएँ:** **PDF रिपोर्ट डाउनलोड करें** दबाइए, फिर खुलने वाली विंडो में Destination / प्रिंटर की जगह **Save as PDF** चुनकर Save दबाइए। सारे चार्ट, सारांश और साल-दर-साल टेबल एक फ़ाइल में सेव हो जाएँगे।",
  date: "तारीख़",
  by: "InvestKaro · आशुतोष सिंह · ARN-327920",
  amfi: "AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर",
  std: "म्यूचुअल फंड निवेश बाज़ार जोखिमों के अधीन हैं, योजना से संबंधित सभी दस्तावेज़ ध्यान से पढ़ें।",
  inputs: "आपकी जानकारी",
  results: "आपका नतीजा",
  shareMsg: (title, url) => `मैंने InvestKaro के ${title} पर अपना प्लान बनाया: ${url}`,
  other: "दूसरा कैलकुलेटर देखिए",
  see: "मेरे नतीजे देखें",
  seeNote: "मुफ़्त। आपकी जानकारी इसी ब्राउज़र में रहती है।",
  edit: "जानकारी बदलें",
  resultsTitle: "आपके नतीजे",
};

export const commonText = { en, hi };
