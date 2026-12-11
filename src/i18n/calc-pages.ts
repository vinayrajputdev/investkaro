// Calculator menu, the home teaser section and the hero band of each
// calculator page (brief L-06: every visible string lives in i18n files).

const en = {
  planner: {
    slug: "mutual-fund-planner",
    name: "Mutual Fund Planner",
    line: "SIP, step-up, lump sum and monthly withdrawals, year by year.",
    title: "Mutual Fund Planner",
    sub: "Plan a SIP, a step-up SIP, a lump sum or a monthly income from your fund. See the growth, the tax, the risk and a simple explanation, then save it all as a PDF.",
    meta: "Detailed mutual fund planner: SIP, step-up, lump sum and SWP with tax, risk and a PDF report.",
    chips: ["6 ways to invest", "Tax after LTCG", "Risk by holding period", "PDF report"],
    feats: ["Corpus, tax and inflation-adjusted value", "Monthly withdrawal (SWP) planning", "Compare with an FD and a policy"],
    cta: "Open the planner",
  },
  compare: {
    slug: "mf-vs-traditional",
    name: "Mutual Fund vs Traditional",
    line: "A traditional plan's payouts beside the same money in a mutual fund.",
    title: "Mutual Fund vs Traditional Investment",
    sub: "Enter the premium and payouts of a traditional plan as Option A. We put the same money into a mutual fund as Option B and show both side by side, with the effective return of each.",
    meta: "Compare a traditional plan's payouts with the same premiums in a mutual fund, with IRR, tax and a PDF report.",
    chips: ["Option A and Option B", "Effective return (IRR)", "Withdrawal plan", "PDF report"],
    feats: ["Money received and today's value", "Return of each option after tax", "Year-by-year table of both"],
    cta: "Open the comparison",
  },
  menuTitle: "Calculators",
  home: "Home",
  hub: {
    title: "Detailed calculators, with a report you can keep",
    sub: "Two free tools that show the full picture, year by year. Every result is an illustration, not a promise.",
    free: "Free",
    report: "PDF report",
    langs: "Hindi & English",
    a: "Option A",
    b: "Option B",
  },
};
export type CalcPagesText = typeof en;

const hi: CalcPagesText = {
  planner: {
    slug: "mutual-fund-planner",
    name: "म्यूचुअल फंड प्लानर",
    line: "SIP, स्टेप-अप, एकमुश्त और हर महीने निकासी, साल-दर-साल।",
    title: "म्यूचुअल फंड प्लानर",
    sub: "SIP, स्टेप-अप SIP, एकमुश्त निवेश या फंड से हर महीने की आमदनी, सबका प्लान बनाइए। बढ़त, टैक्स, जोखिम और आसान समझ एक जगह देखिए, फिर सब PDF में सेव कीजिए।",
    meta: "विस्तृत म्यूचुअल फंड प्लानर: SIP, स्टेप-अप, एकमुश्त और SWP, टैक्स, जोखिम और PDF रिपोर्ट के साथ।",
    chips: ["निवेश के 6 तरीके", "LTCG के बाद टैक्स", "अवधि के हिसाब से जोखिम", "PDF रिपोर्ट"],
    feats: ["कुल रकम, टैक्स और महँगाई के बाद की कीमत", "हर महीने निकासी (SWP) का प्लान", "FD और पॉलिसी से तुलना"],
    cta: "प्लानर खोलें",
  },
  compare: {
    slug: "mf-vs-traditional",
    name: "म्यूचुअल फंड बनाम पारंपरिक",
    line: "पारंपरिक प्लान का भुगतान और वही पैसा म्यूचुअल फंड में, आमने-सामने।",
    title: "म्यूचुअल फंड बनाम पारंपरिक निवेश",
    sub: "पारंपरिक प्लान का प्रीमियम और भुगतान Option A में भरिए। वही पैसा म्यूचुअल फंड में Option B बनकर लगता है, और दोनों का असली रिटर्न साथ-साथ दिखता है।",
    meta: "पारंपरिक प्लान के भुगतान की तुलना उसी प्रीमियम के म्यूचुअल फंड से, IRR, टैक्स और PDF रिपोर्ट के साथ।",
    chips: ["Option A और Option B", "असली रिटर्न (IRR)", "निकासी का प्लान", "PDF रिपोर्ट"],
    feats: ["मिली रकम और आज के हिसाब से कीमत", "टैक्स के बाद हर विकल्प का रिटर्न", "दोनों की साल-दर-साल टेबल"],
    cta: "तुलना खोलें",
  },
  menuTitle: "कैलकुलेटर",
  home: "होम",
  hub: {
    title: "विस्तृत कैलकुलेटर, साथ में रखने लायक रिपोर्ट",
    sub: "दो मुफ़्त टूल जो पूरी तस्वीर साल-दर-साल दिखाते हैं। हर नतीजा एक अनुमान है, वादा नहीं।",
    free: "मुफ़्त",
    report: "PDF रिपोर्ट",
    langs: "हिंदी और English",
    a: "Option A",
    b: "Option B",
  },
};

export const calcPagesText = { en, hi };
