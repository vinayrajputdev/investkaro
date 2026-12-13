// Copy for the service pages, the About page, technology partners and the
// social feeds (client feedback 13 Dec). Brief L-06: all visible strings here.

type Item = { key: string; name: string; tag?: string; line: string; points: string[] };
type Service = { slug: string; icon: "funds" | "shield" | "review"; name: string; menuLine: string; title: string; sub: string; items: Item[]; calc?: { label: string; href: string } };

const en = {
  services: {
    menu: "Our Services",
    enquire: "Enquire about this",
    talkTitle: "Have a Question About This?",
    calcLink: "Try the calculator",
    included: "What We Help With",
    list: [
      {
        slug: "mutual-funds",
        icon: "funds",
        name: "Mutual Fund",
        menuLine: "SIP, SWP, STP and SIF (New)",
        title: "Mutual Funds",
        sub: "Four ways to invest in mutual funds, explained in plain words. We help you choose what fits your goal and your comfort with risk.",
        items: [
          {
            key: "sip",
            name: "SIP",
            line: "Systematic Investment Plan: a fixed amount goes into a fund every month.",
            points: ["Start with a small monthly amount", "Buying every month averages out market ups and downs", "Increase the amount as your income grows (step-up SIP)"],
          },
          {
            key: "swp",
            name: "SWP",
            line: "Systematic Withdrawal Plan: a regular payout from money already invested in a fund.",
            points: ["A monthly income, for example after retirement", "The money not yet withdrawn stays invested", "You choose the amount and how often"],
          },
          {
            key: "stp",
            name: "STP",
            line: "Systematic Transfer Plan: money moves in steps from one fund to another in the same fund house.",
            points: ["Park a lump sum in a lower-risk fund first", "Move a fixed amount into an equity fund every month", "Avoids putting everything in at one market level"],
          },
          {
            key: "sif",
            name: "SIF",
            tag: "New",
            line: "Specialised Investment Fund: a new SEBI category that sits between mutual funds and PMS.",
            points: ["More flexible strategies than a regular mutual fund", "Minimum investment of ₹10 lakh", "Meant for investors who understand higher risk"],
          },
        ],
        calc: { label: "Mutual Fund Planner", href: "/calculators/mutual-fund-planner" },
      },
      {
        slug: "insurance",
        icon: "shield",
        name: "Insurance Consultant",
        menuLine: "Health Insurance & Term Insurance",
        title: "Insurance Consultant",
        sub: "Protection comes before investing. We help your family understand and compare health and term insurance, in Hindi or English.",
        items: [
          {
            key: "health",
            name: "Health Insurance",
            line: "Covers hospital bills, so one illness does not empty your savings.",
            points: ["Family floater or individual cover", "Waiting periods and room-rent limits explained", "Help at the time of a claim"],
          },
          {
            key: "term",
            name: "Term Insurance",
            line: "Pure life cover: your family receives the sum assured if something happens to you during the term.",
            points: ["Large cover for a low yearly premium", "How much cover your family needs", "Riders and claim settlement explained"],
          },
        ],
      },
      {
        slug: "portfolio-review",
        icon: "review",
        name: "Portfolio Review",
        menuLine: "LIC plan review, other investment review",
        title: "Portfolio Review",
        sub: "Bring what you already have. We go through it with you, line by line, and show where it stands against your goals.",
        items: [
          {
            key: "policy",
            name: "LIC Plan Review",
            line: "Your existing LIC or traditional plan, placed beside the same money in a mutual fund.",
            points: ["Uses your own Benefit Illustration", "Shows the real yearly return of the plan", "No pressure to surrender or switch"],
          },
          {
            key: "review",
            name: "Other Investment Review",
            line: "Mutual funds, FDs, PPF and more, looked at together as one portfolio.",
            points: ["Too many funds or overlapping funds", "Risk that does not match your goal", "A simpler plan you can follow"],
          },
        ],
        calc: { label: "Mutual Fund vs LIC", href: "/calculators/mf-vs-traditional" },
      },
    ] as Service[],
  },

  about: {
    meta: "About InvestKaro and founder Ashutosh Singh, AMFI-registered Mutual Fund Distributor, ARN-327920.",
    title: "About InvestKaro",
    tagline: "One decision today can secure your family's tomorrow.",
    storyTag: "Our story",
    storyTitle: "Mutual Funds, Made Simple for Indian Families",
    story: [
      "InvestKaro was started by Ashutosh Singh with one aim: to help ordinary families understand mutual funds before they invest a single rupee.",
      "Most people meet investing through a product pitch. We start with a conversation instead, in Hindi or English, about your goals, your timeline and how much ups and downs you can live with.",
      "Today we guide 50+ families with SIPs, monthly income plans, insurance and reviews of the investments they already hold.",
    ],
    visionTitle: "Our Vision",
    vision: "An India where every family invests with understanding, not fear, and plans for its goals with confidence.",
    missionTitle: "Our Mission",
    mission: "To explain money in simple words, show the risks honestly and stay with our investors for the long term.",
    values: ["Simple words", "Honest about risk", "Long-term relationships"],
    milestonesTitle: "Our Journey",
    sample: "Sample content. InvestKaro to confirm the details.",
    milestones: [
      { year: "20XX", title: "InvestKaro Begins", line: "Ashutosh Singh starts helping families with mutual fund basics." },
      { year: "20XX", title: "AMFI Registration", line: "Registered as a Mutual Fund Distributor, ARN-327920." },
      { year: "20XX", title: "First Awareness Workshop", line: "Investor awareness sessions for families and communities." },
      { year: "20XX", title: "Online in Hindi and English", line: "This website, with calculators and reports in both languages." },
    ],
    founderTag: "Meet the Founder",
    founderName: "Ashutosh Singh",
    founderHeadline: "Helping Indian families grow wealth with discipline, clarity and trust",
    founderRole: "Founder, InvestKaro",
    photoAlt: "Ashutosh Singh, founder of InvestKaro",
    creds: ["MBA in Finance", "Certified Wealth Manager (CWM®)", "AMFI-registered Mutual Fund Distributor, ARN-327920"],
    statNum: "50+",
    statLabel: "families guided on their long-term financial journey",
    intro: [
      "Hi, I'm Ashutosh Singh, the founder of InvestKaro.",
      "I hold an MBA in Finance and I'm a Certified Wealth Manager (CWM®). I believe good financial planning shouldn't be confusing or reserved for the wealthy. Every family deserves a clear plan for its goals, whether that's a child's education, buying a home or a comfortable retirement.",
      "Today I guide 50+ families on their long-term financial journey. I help them start disciplined SIPs, protect their loved ones and stay invested through market ups and downs.",
    ],
    helpTitle: "How I Can Help",
    help: [
      { t: "Mutual Fund Investing", b: "SIP, lump sum and SWP plans built around your goals." },
      { t: "Goal-Based Planning", b: "Child education, retirement, home and marriage." },
      { t: "Protection First", b: "Term and health insurance, so your family's future is secure before you invest." },
      { t: "Regular Reviews", b: "I stay with you as your life and goals change." },
    ],
    licTag: "LIC and traditional plans",
    licTitle: "Is LIC or a Traditional Plan Right for You? Let's Find Out Together",
    licIntro:
      "Many families invest in LIC and other traditional plans because they trust them, which is a good reason. But very few people know what return their policy actually gives, or whether it fits their goals. I help you understand before you decide.",
    licPoints: [
      { t: "Know Your Real Return", b: "I read your policy's Benefit Illustration with you and work out its actual yearly return (IRR) in simple words." },
      { t: "Side-by-Side Comparison", b: "Your traditional plan vs a mutual fund + term insurance option, using the same money and the same time period." },
      { t: "Look at Both Sides", b: "Guaranteed amounts and life cover on one side, market-linked growth and flexibility on the other." },
      { t: "Think About Inflation and Tax", b: "What your maturity amount will really be worth when you receive it." },
      { t: "No Pressure", b: "The decision is always yours. If your current plan suits your needs, I'll tell you so." },
    ],
    licWarn: "Surrendering a policy early can mean a loss. Talk to me before taking any action on an existing policy.",
    youngTitle: "Young Earners Are My Special Focus",
    young:
      "Your first salary is the best time to start. I help people in their 20s and 30s build smart money habits early: an emergency fund, the right insurance and a SIP that grows with their income. Starting early gives compounding the most time to work.",
    youngTags: ["Emergency fund", "Right insurance", "SIP that grows"],
    approachTitle: "My Approach",
    approach: [
      { t: "Simple Language", b: "I explain everything in plain Hindi or English, with no hard words." },
      { t: "Education First", b: "You understand what you're investing in, and why." },
      { t: "Honest About Risk", b: "Realistic expectations, not get-rich-quick promises." },
      { t: "Long-Term Relationship", b: "I'm there for your whole journey, not just one transaction." },
    ],
    quote: "Invest karo, Aage Badho.",
    quoteLine: "My aim is simple: no one should invest without knowing what they're getting.",
    ctaTalk: "Talk to me",
    ctaCompare: "Compare my policy",
    readMore: "Read his story",
  },

  partners: {
    title: "Our Technology Partners",
    sub: "Your investments are handled on trusted platforms.",
    prudentLine: "Open your investment account on FundzBazar, Prudent's investment platform.",
    prudentCta: "Open account",
    assetLine: "A mutual fund investment platform we use to serve our investors.",
    assetCta: "Visit website",
  },

  social: {
    title: "Watch, Learn and Follow",
    sub: "Short videos and posts from InvestKaro. New ones show up here on their own.",
    yt: "Latest on YouTube",
    ytSample: "Sample video for now. Our own videos will show here once they are on our channel.",
    subscribe: "Subscribe",
    watch: "Watch on YouTube",
    play: "Play video",
    more: "More videos",
    insta: "Latest on Instagram",
    instaSample: "Sample posts for now. Our latest Instagram posts will show here.",
    follow: "Follow",
    // SAMPLE tiles until INSTAGRAM_ACCESS_TOKEN is set (lib/social.ts).
    samplePosts: [
      { tag: "SIP", text: "Start with ₹500 a month. Grow it every year." },
      { tag: "Tip", text: "Saving alone loses to rising prices." },
      { tag: "Goal", text: "Plan your child's education early." },
      { tag: "Myth", text: "You do not need lakhs to start investing." },
      { tag: "Risk", text: "Markets fall and recover. Stay invested." },
      { tag: "Tax", text: "Know the tax before you take money out." },
    ],
  },
};
export type SiteText = typeof en;

const hi: SiteText = {
  services: {
    menu: "हमारी सेवाएँ",
    enquire: "इसके बारे में पूछें",
    talkTitle: "इस बारे में कोई सवाल है?",
    calcLink: "कैलकुलेटर देखें",
    included: "हम किसमें मदद करते हैं",
    list: [
      {
        slug: "mutual-funds",
        icon: "funds",
        name: "म्यूचुअल फंड",
        menuLine: "SIP, SWP, STP और SIF (नया)",
        title: "म्यूचुअल फंड",
        sub: "म्यूचुअल फंड में निवेश के चार तरीके, आसान शब्दों में। आपके लक्ष्य और जोखिम सहने की क्षमता के हिसाब से सही तरीका चुनने में हम मदद करते हैं।",
        items: [
          {
            key: "sip",
            name: "SIP",
            line: "सिस्टमैटिक इन्वेस्टमेंट प्लान: हर महीने एक तय रकम फंड में जाती है।",
            points: ["छोटी मासिक रकम से शुरुआत", "हर महीने खरीदने से बाज़ार का उतार-चढ़ाव औसत हो जाता है", "आमदनी बढ़ने पर रकम बढ़ाइए (स्टेप-अप SIP)"],
          },
          {
            key: "swp",
            name: "SWP",
            line: "सिस्टमैटिक विदड्रॉल प्लान: फंड में लगे पैसे से नियमित भुगतान।",
            points: ["हर महीने की आमदनी, जैसे रिटायरमेंट के बाद", "जो पैसा नहीं निकला वह निवेशित रहता है", "रकम और अंतराल आप तय करते हैं"],
          },
          {
            key: "stp",
            name: "STP",
            line: "सिस्टमैटिक ट्रांसफ़र प्लान: एक ही फंड हाउस में एक फंड से दूसरे फंड में पैसा किस्तों में जाता है।",
            points: ["एकमुश्त रकम पहले कम जोखिम वाले फंड में", "हर महीने तय रकम इक्विटी फंड में", "सारा पैसा एक ही बाज़ार स्तर पर नहीं लगता"],
          },
          {
            key: "sif",
            name: "SIF",
            tag: "नया",
            line: "स्पेशलाइज़्ड इन्वेस्टमेंट फंड: SEBI की नई श्रेणी, म्यूचुअल फंड और PMS के बीच।",
            points: ["आम म्यूचुअल फंड से ज़्यादा लचीली रणनीतियाँ", "न्यूनतम निवेश ₹10 लाख", "ज़्यादा जोखिम समझने वाले निवेशकों के लिए"],
          },
        ],
        calc: { label: "म्यूचुअल फंड प्लानर", href: "/calculators/mutual-fund-planner" },
      },
      {
        slug: "insurance",
        icon: "shield",
        name: "इंश्योरेंस सलाह",
        menuLine: "हेल्थ इंश्योरेंस और टर्म इंश्योरेंस",
        title: "इंश्योरेंस सलाह",
        sub: "निवेश से पहले सुरक्षा। हेल्थ और टर्म इंश्योरेंस को समझने और तुलना करने में हम आपके परिवार की मदद करते हैं, हिंदी या English में।",
        items: [
          {
            key: "health",
            name: "हेल्थ इंश्योरेंस",
            line: "अस्पताल का ख़र्च कवर करता है, ताकि एक बीमारी आपकी बचत ख़त्म न करे।",
            points: ["फ़ैमिली फ़्लोटर या अलग-अलग कवर", "वेटिंग पीरियड और रूम-रेंट लिमिट की समझ", "क्लेम के समय मदद"],
          },
          {
            key: "term",
            name: "टर्म इंश्योरेंस",
            line: "सिर्फ़ जीवन बीमा: अवधि के दौरान आपको कुछ होने पर परिवार को बीमा राशि मिलती है।",
            points: ["कम सालाना प्रीमियम में बड़ा कवर", "परिवार को कितना कवर चाहिए", "राइडर और क्लेम सेटलमेंट की समझ"],
          },
        ],
      },
      {
        slug: "portfolio-review",
        icon: "review",
        name: "पोर्टफ़ोलियो समीक्षा",
        menuLine: "LIC प्लान समीक्षा, बाकी निवेश की समीक्षा",
        title: "पोर्टफ़ोलियो समीक्षा",
        sub: "जो निवेश आपके पास है, वही लेकर आइए। हम साथ बैठकर एक-एक लाइन देखते हैं और बताते हैं कि वह आपके लक्ष्यों के हिसाब से कहाँ खड़ा है।",
        items: [
          {
            key: "policy",
            name: "LIC प्लान समीक्षा",
            line: "आपका मौजूदा LIC या पारंपरिक प्लान, और वही पैसा म्यूचुअल फंड में, आमने-सामने।",
            points: ["आपके अपने Benefit Illustration से", "प्लान का असली सालाना रिटर्न", "सरेंडर या बदलने का कोई दबाव नहीं"],
          },
          {
            key: "review",
            name: "बाकी निवेश की समीक्षा",
            line: "म्यूचुअल फंड, FD, PPF और बाकी सब, एक पोर्टफ़ोलियो के रूप में।",
            points: ["बहुत ज़्यादा या एक जैसे फंड", "लक्ष्य से मेल न खाता जोखिम", "एक आसान प्लान जिस पर चल सकें"],
          },
        ],
        calc: { label: "म्यूचुअल फंड बनाम LIC", href: "/calculators/mf-vs-traditional" },
      },
    ] as Service[],
  },

  about: {
    meta: "InvestKaro और संस्थापक आशुतोष सिंह के बारे में। AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर, ARN-327920.",
    title: "InvestKaro के बारे में",
    tagline: "आज का एक फ़ैसला आपके परिवार का कल सुरक्षित कर सकता है।",
    storyTag: "हमारी कहानी",
    storyTitle: "भारतीय परिवारों के लिए आसान म्यूचुअल फंड",
    story: [
      "InvestKaro की शुरुआत आशुतोष सिंह ने एक मक़सद से की: आम परिवार एक भी रुपया लगाने से पहले म्यूचुअल फंड को समझ सकें।",
      "ज़्यादातर लोग निवेश से किसी प्रोडक्ट की बिक्री के ज़रिए मिलते हैं। हम बातचीत से शुरू करते हैं, हिंदी या English में, आपके लक्ष्य, समय और उतार-चढ़ाव सहने की क्षमता के बारे में।",
      "आज हम 50+ परिवारों की SIP, मासिक आमदनी, इंश्योरेंस और मौजूदा निवेश की समीक्षा में मदद करते हैं।",
    ],
    visionTitle: "हमारा विज़न",
    vision: "ऐसा भारत जहाँ हर परिवार डर से नहीं, समझ से निवेश करे और अपने लक्ष्यों की योजना भरोसे से बनाए।",
    missionTitle: "हमारा मिशन",
    mission: "पैसे की बात आसान शब्दों में समझाना, जोखिम ईमानदारी से बताना और लंबे समय तक निवेशकों के साथ रहना।",
    values: ["आसान शब्द", "जोखिम पर ईमानदारी", "लंबा रिश्ता"],
    milestonesTitle: "हमारा सफ़र",
    sample: "नमूना जानकारी। InvestKaro विवरण की पुष्टि करेगा।",
    milestones: [
      { year: "20XX", title: "InvestKaro की शुरुआत", line: "आशुतोष सिंह ने परिवारों को म्यूचुअल फंड की बुनियादी समझ देना शुरू किया।" },
      { year: "20XX", title: "AMFI पंजीकरण", line: "म्यूचुअल फंड डिस्ट्रीब्यूटर के रूप में पंजीकृत, ARN-327920." },
      { year: "20XX", title: "पहली जागरूकता कार्यशाला", line: "परिवारों और समुदायों के लिए निवेशक जागरूकता सत्र।" },
      { year: "20XX", title: "हिंदी और English में ऑनलाइन", line: "यह वेबसाइट, दोनों भाषाओं में कैलकुलेटर और रिपोर्ट के साथ।" },
    ],
    founderTag: "संस्थापक से मिलिए",
    founderName: "आशुतोष सिंह",
    founderHeadline: "अनुशासन, समझ और भरोसे के साथ परिवारों की संपत्ति बढ़ाना",
    founderRole: "संस्थापक, InvestKaro",
    photoAlt: "आशुतोष सिंह, InvestKaro के संस्थापक",
    creds: ["MBA (फ़ाइनेंस)", "सर्टिफ़ाइड वेल्थ मैनेजर (CWM®)", "AMFI-पंजीकृत म्यूचुअल फंड वितरक, ARN-327920"],
    statNum: "50+",
    statLabel: "परिवारों को लंबे वित्तीय सफ़र में मार्गदर्शन",
    intro: [
      "नमस्ते, मैं आशुतोष सिंह हूँ, इन्वेस्ट करो का संस्थापक।",
      "मैंने MBA (फ़ाइनेंस) किया है और मैं सर्टिफ़ाइड वेल्थ मैनेजर (CWM®) हूँ। मेरा मानना है कि सही फ़ाइनेंशियल प्लानिंग न तो उलझी हुई होनी चाहिए और न ही सिर्फ़ अमीरों के लिए। हर परिवार को अपने लक्ष्यों के लिए एक साफ़ योजना चाहिए, चाहे लक्ष्य बच्चों की पढ़ाई हो, अपना घर हो या आरामदायक रिटायरमेंट।",
      "आज मैं 50+ परिवारों को उनके लंबे समय के वित्तीय सफ़र में मार्गदर्शन दे रहा हूँ। मैं उन्हें अनुशासित SIP शुरू करने, अपने परिवार को सुरक्षित रखने और बाज़ार के उतार-चढ़ाव में भी निवेश बनाए रखने में मदद करता हूँ।",
    ],
    helpTitle: "मैं कैसे मदद करता हूँ",
    help: [
      { t: "म्यूचुअल फंड निवेश", b: "आपके लक्ष्य के हिसाब से SIP, लम्पसम और SWP प्लान।" },
      { t: "लक्ष्य के अनुसार प्लानिंग", b: "बच्चों की पढ़ाई, रिटायरमेंट, घर और शादी।" },
      { t: "पहले सुरक्षा", b: "टर्म और हेल्थ इंश्योरेंस, ताकि निवेश से पहले परिवार का भविष्य सुरक्षित हो।" },
      { t: "नियमित समीक्षा", b: "आपकी ज़िंदगी और लक्ष्य बदलने पर भी आपके साथ।" },
    ],
    licTag: "LIC और पारंपरिक प्लान",
    licTitle: "LIC या पारंपरिक प्लान आपके लिए सही है या नहीं, आइए साथ समझें",
    licIntro:
      "कई परिवार भरोसे की वजह से LIC और पारंपरिक प्लान लेते हैं, और भरोसा ज़रूरी भी है। लेकिन बहुत कम लोग जानते हैं कि उनकी पॉलिसी असल में कितना रिटर्न देती है और क्या वो उनके लक्ष्य के लिए सही है। मैं आपको फ़ैसले से पहले समझने में मदद करता हूँ।",
    licPoints: [
      { t: "असली रिटर्न जानिए", b: "आपकी पॉलिसी के बेनिफ़िट इलस्ट्रेशन से उसका सालाना रिटर्न (IRR) आसान भाषा में।" },
      { t: "आमने-सामने तुलना", b: "आपका पारंपरिक प्लान बनाम म्यूचुअल फंड + टर्म इंश्योरेंस, उतने ही पैसे और उतने ही समय के साथ।" },
      { t: "दोनों पहलू देखिए", b: "एक तरफ़ गारंटीड रकम और जीवन बीमा, दूसरी तरफ़ बाज़ार से जुड़ी ग्रोथ और लचीलापन।" },
      { t: "महंगाई और टैक्स का असर", b: "मैच्योरिटी पर मिलने वाली रकम की असली क़ीमत कितनी होगी।" },
      { t: "कोई दबाव नहीं", b: "फ़ैसला हमेशा आपका। अगर आपका मौजूदा प्लान आपकी ज़रूरत के हिसाब से सही है, तो मैं वही बताऊँगा।" },
    ],
    licWarn: "पॉलिसी समय से पहले बंद (सरेंडर) करने पर नुकसान हो सकता है। मौजूदा पॉलिसी पर कोई भी कदम उठाने से पहले मुझसे बात करें।",
    youngTitle: "युवाओं पर ख़ास ध्यान",
    young:
      "पहली सैलरी ही निवेश शुरू करने का सबसे अच्छा समय है। मैं 20 और 30 की उम्र के लोगों को शुरुआत से ही पैसों की सही आदतें बनाने में मदद करता हूँ: इमरजेंसी फंड, सही बीमा और आमदनी के साथ बढ़ती SIP। जल्दी शुरुआत से कंपाउंडिंग को काम करने के लिए सबसे ज़्यादा समय मिलता है।",
    youngTags: ["इमरजेंसी फंड", "सही बीमा", "बढ़ती SIP"],
    approachTitle: "मेरा तरीका",
    approach: [
      { t: "आसान भाषा", b: "हिन्दी या अंग्रेज़ी में, बिना मुश्किल शब्दों के।" },
      { t: "पहले समझ, फिर निवेश", b: "आप जानें कि कहाँ और क्यों निवेश कर रहे हैं।" },
      { t: "जोखिम पर ईमानदारी", b: "सही उम्मीदें, जल्दी अमीर बनने के वादे नहीं।" },
      { t: "लंबे समय का साथ", b: "सिर्फ़ एक बार का काम नहीं, पूरे सफ़र में साथ।" },
    ],
    quote: "इन्वेस्ट करो, समझ के करो।",
    quoteLine: "मेरा मक़सद सीधा है: कोई भी बिना समझे निवेश न करे।",
    ctaTalk: "मुझसे बात करें",
    ctaCompare: "मेरी पॉलिसी की तुलना करें",
    readMore: "उनकी कहानी पढ़ें",
  },

  partners: {
    title: "हमारे टेक्नोलॉजी पार्टनर",
    sub: "आपका निवेश भरोसेमंद प्लेटफ़ॉर्म पर होता है।",
    prudentLine: "Prudent के निवेश प्लेटफ़ॉर्म FundzBazar पर अपना निवेश खाता खोलिए।",
    prudentCta: "खाता खोलें",
    assetLine: "म्यूचुअल फंड निवेश प्लेटफ़ॉर्म, जिससे हम अपने निवेशकों की सेवा करते हैं।",
    assetCta: "वेबसाइट देखें",
  },

  social: {
    title: "देखिए, सीखिए और जुड़िए",
    sub: "InvestKaro के छोटे वीडियो और अपडेट। नई पोस्ट यहाँ अपने आप दिखती हैं।",
    yt: "YouTube पर नया",
    ytSample: "अभी यह एक नमूना वीडियो है। हमारे चैनल पर वीडियो आते ही यहाँ दिखेंगे।",
    subscribe: "सब्सक्राइब करें",
    watch: "YouTube पर देखें",
    play: "वीडियो चलाएँ",
    more: "और वीडियो",
    insta: "Instagram पर नया",
    instaSample: "अभी ये नमूना पोस्ट हैं। हमारी नई Instagram पोस्ट यहाँ दिखेंगी।",
    follow: "फ़ॉलो करें",
    samplePosts: [
      { tag: "SIP", text: "₹500 महीने से शुरू करें। हर साल बढ़ाएँ।" },
      { tag: "टिप", text: "सिर्फ़ बचत, बढ़ती महंगाई से हार जाती है।" },
      { tag: "लक्ष्य", text: "बच्चे की पढ़ाई की योजना जल्दी बनाएँ।" },
      { tag: "भ्रम", text: "निवेश शुरू करने के लिए लाखों नहीं चाहिए।" },
      { tag: "जोखिम", text: "बाज़ार गिरते हैं और संभलते हैं। निवेशित रहें।" },
      { tag: "टैक्स", text: "पैसा निकालने से पहले टैक्स जान लें।" },
    ],
  },
};

export const siteText = { en, hi };

// Official links shared by InvestKaro (13 Dec).
export const SOCIAL = {
  youtubeChannel: "UC4BrjPw0HXVBhqG_7Jv74GQ",
  youtube: "https://www.youtube.com/channel/UC4BrjPw0HXVBhqG_7Jv74GQ",
  youtubeSub: "https://www.youtube.com/channel/UC4BrjPw0HXVBhqG_7Jv74GQ?sub_confirmation=1",
  // SAMPLE video (AMFI's official channel) shown until our channel has uploads.
  youtubeSample: { id: "vc2qhGAk7eM", title: "Invested in Mutual Funds Before 2013? Here's Something You May Want to Check" },
  instagram: "https://www.instagram.com/investkaro327920/",
  instagramHandle: "@investkaro327920",
  facebook: "https://www.facebook.com/investkaro327920/",
};

export const PARTNERS = {
  // FundzBazar (Prudent) account opening link, customised for InvestKaro.
  fundzbazar: "https://www.fundzbazar.com/customisedlinkregistration/7c7723/2364252a74252a74252d67212f612a7c77232d6721246c3c",
  assetplus: "https://www.assetplus.in/",
};
