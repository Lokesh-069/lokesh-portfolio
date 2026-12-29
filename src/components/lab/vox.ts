import { projects } from "./catalog.ts";
import { cases, links, resume, github, linkedin } from "./work.ts";
import { findPassages } from "./passages.ts";

export const languages = ["en", "hi", "bn"] as const;
export type Lang = (typeof languages)[number];
export function language(text: string, fallback: Lang): Lang {
  return /[\u0980-\u09ff]/.test(text) ? "bn" : /[\u0900-\u097f]/.test(text) ? "hi" : fallback;
}
export const translate = (lang: Lang) => (en: string, hi: string, bn: string) =>
  ({ en, hi, bn })[lang];
export type Action = {
  label: string;
  url?: string;
  section?: string;
  group?: string;
  card?: string;
  ask?: string;
};
export type Answer = {
  text: string;
  topic: string;
  actions: Action[];
  move?: Action;
  evidence: string[];
};

// Short local answers double as evidence when the optional server is enabled.
// The three versions share a source, destination and conversation topic.
const facts: Record<string, [string, string, string]> = {
  about: [
    "Lokesh is a third-year Robotics & AI student at IEM Kolkata. He builds computer vision and machine learning applications.",
    "लोकेश IEM कोलकाता में रोबोटिक्स और AI के तीसरे वर्ष के छात्र हैं। वे कंप्यूटर विज़न और मशीन लर्निंग पर काम करते हैं।",
    "লোকেশ IEM কলকাতায় রোবোটিক্স ও AI নিয়ে তৃতীয় বর্ষে পড়ছেন। তিনি কম্পিউটার ভিশন ও মেশিন লার্নিং নিয়ে কাজ করেন।",
  ],
  recruiter: [
    "Lokesh built SafeSignal, which won CodeShield. He also evaluated seven classifiers for RoboPulse and contributed to the AiSOME team that placed second in Bengali and fourth in Hindi.",
    "लोकेश ने CodeShield जीतने वाला SafeSignal बनाया, RoboPulse में सात मॉडल जाँचे और AiSOME में उनकी टीम बंगाली में दूसरे और हिंदी में चौथे स्थान पर रही।",
    "লোকেশের তৈরি SafeSignal CodeShield জিতেছে। তিনি RoboPulse-এ সাতটি মডেল পরীক্ষা করেন। AiSOME-এ তাঁর দল বাংলায় দ্বিতীয় ও হিন্দিতে চতুর্থ হয়েছে।",
  ],
  projects: [
    "Try RoboPulse for fault diagnosis, SafeSignal for gesture detection or CHITTI 2.0 for voice assistants. Pick a project to explore how it works.",
    "रोबोट की खराबी के लिए RoboPulse, इशारों की पहचान के लिए SafeSignal और वॉइस असिस्टेंट के लिए CHITTI 2.0 देखें।",
    "রোবটের ত্রুটি বুঝতে RoboPulse, ইশারা চিনতে SafeSignal আর ভয়েস অ্যাসিস্ট্যান্টের জন্য CHITTI 2.0 দেখুন।",
  ],
  skills: [
    "His résumé lists Python, Java, SQL, scikit-learn, OpenCV, MediaPipe, YOLO11, FastAPI, Flask and React.",
    "उनके रिज़्यूमे में Python, Java, SQL, scikit-learn, OpenCV, MediaPipe, YOLO11, FastAPI, Flask और React हैं।",
    "তাঁর জীবনবৃত্তান্তে Python, Java, SQL, scikit-learn, OpenCV, MediaPipe, YOLO11, FastAPI, Flask ও React আছে।",
  ],
  achievements: [
    "SafeSignal won CodeShield. Lokesh also reached the TechSprint top 10. His team placed second in Bengali and fourth in Hindi at AiSOME.",
    "SafeSignal ने CodeShield जीता। लोकेश TechSprint के शीर्ष 10 में थे। AiSOME में उनकी टीम बंगाली में दूसरे और हिंदी में चौथे स्थान पर रही।",
    "SafeSignal CodeShield জিতেছে। লোকেশ TechSprint-এর সেরা দশে ছিলেন। AiSOME-এ তাঁর দল বাংলায় দ্বিতীয় ও হিন্দিতে চতুর্থ।",
  ],
  research: [
    "At AiSOME, Neural Nexus studied climate stance across Bengali, Hindi and English. The team placed second in Bengali and fourth in Hindi. Their paper was selected for publication.",
    "AiSOME में Neural Nexus ने तीन भाषाओं में जलवायु पर लोगों के विचारों का अध्ययन किया। टीम बंगाली में दूसरे और हिंदी में चौथे स्थान पर रही। पेपर प्रकाशन के लिए चुना गया।",
    "AiSOME-এ Neural Nexus তিনটি ভাষায় জলবায়ু নিয়ে মানুষের অবস্থান বিশ্লেষণ করেছে। দলটি বাংলায় দ্বিতীয় ও হিন্দিতে চতুর্থ। তাদের গবেষণাপত্র প্রকাশের জন্য নির্বাচিত হয়েছে।",
  ],
  resume: [
    "The one-page résumé covers his Robotics & AI degree at IEM Kolkata, technical skills, projects and AiSOME research. Ask about his education or internship.",
    "एक पेज के रिज़्यूमे में IEM कोलकाता की पढ़ाई, तकनीकी कौशल, प्रोजेक्ट और AiSOME का शोध है।",
    "এক পাতার জীবনবৃত্তান্তে IEM কলকাতার পড়াশোনা, দক্ষতা, প্রকল্প ও AiSOME-এর গবেষণা আছে।",
  ],
  education: [
    "Lokesh began his B.Tech in Robotics & AI at IEM Kolkata in July 2024. He scored 74% in Higher Secondary (2023) and 94% in Madhyamik (2021).",
    "लोकेश ने जुलाई 2024 में IEM कोलकाता में रोबोटिक्स और AI में बीटेक शुरू किया। उच्च माध्यमिक में 74% और माध्यमिक में 94% मिले।",
    "লোকেশ জুলাই ২০২৪-এ IEM কলকাতায় রোবোটিক্স ও AI নিয়ে বিটেক শুরু করেন। উচ্চমাধ্যমিকে ৭৪% ও মাধ্যমিকে ৯৪% পেয়েছেন।",
  ],
  internship: [
    "During his May 2026 internship at UEM Kolkata, Lokesh worked on SafeSignal V2 with YOLO11 pose estimation and object detection.",
    "मई 2026 में UEM कोलकाता में इंटर्नशिप के दौरान लोकेश ने SafeSignal V2 में YOLO11 से पोज़ और वस्तुओं की पहचान पर काम किया।",
    "মে ২০২৬-এ UEM কলকাতায় ইন্টার্নশিপে লোকেশ SafeSignal V2-তে YOLO11 দিয়ে দেহভঙ্গি ও বস্তু শনাক্তকরণ নিয়ে কাজ করেন।",
  ],
  contact: [
    "Use the contact form to discuss an internship, research or a project. You can also email lokeshhazraiem28@gmail.com.",
    "इंटर्नशिप, शोध या प्रोजेक्ट के लिए संपर्क फ़ॉर्म भरें या lokeshhazraiem28@gmail.com पर ईमेल करें।",
    "ইন্টার্নশিপ, গবেষণা বা প্রকল্প নিয়ে যোগাযোগের ফর্মটি পূরণ করুন বা lokeshhazraiem28@gmail.com-এ লিখুন।",
  ],
  robopulse: [
    "RoboPulse uses six channels of recorded force and torque data to distinguish normal robot movement from three kinds of failure. Extra Trees scored 97.70% macro F1 on 88 events.",
    "RoboPulse बल और टॉर्क के छह चैनलों से सामान्य गति और तीन तरह की खराबियों को पहचानता है। 88 घटनाओं पर Extra Trees का मैक्रो F1 97.70% था।",
    "RoboPulse বল ও টর্কের ছয়টি চ্যানেল থেকে স্বাভাবিক গতি ও তিন ধরনের ত্রুটি চেনে। ৮৮টি ঘটনায় Extra Trees-এর ম্যাক্রো F1 ছিল ৯৭.৭০%।",
  ],
  pulseModel: [
    "Lokesh compared seven classifiers using stratified five-fold cross-validation. Extra Trees led with 97.73% accuracy (86/88) and 97.70% macro F1. These results are for recorded events, not a live robot.",
    "पाँच फोल्ड में सात मॉडलों की तुलना हुई। Extra Trees ने 88 में से 86 घटनाएँ सही पहचानीं। सटीकता 97.73% और मैक्रो F1 97.70% था। ये रिकॉर्ड किए गए डेटा के परिणाम हैं।",
    "পাঁচটি ফোল্ডে সাতটি মডেলের তুলনায় Extra Trees ৮৮টির মধ্যে ৮৬টি ঘটনা ঠিক চিনেছে। নির্ভুলতা ৯৭.৭৩% এবং ম্যাক্রো F1 ৯৭.৭০%। পরীক্ষা রেকর্ড করা ডেটায় হয়েছে।",
  ],
  pulseErrors: [
    "Two cases were swapped. The model called a front collision an obstruction and an obstruction a front collision. The small dataset needs independent hardware testing.",
    "दो मामलों में मॉडल ने सामने की टक्कर और रुकावट को एक-दूसरे की जगह पहचाना। हार्डवेयर पर अलग से परीक्षण बाकी है।",
    "দুটি ক্ষেত্রে মডেল সামনে ধাক্কা ও বাধাকে গুলিয়ে ফেলেছে। বাস্তব হার্ডওয়্যারে আলাদা পরীক্ষা বাকি।",
  ],
  pulseFlow: [
    "Each UCI LP1 event contains 15 readings per channel. Five statistics across six channels give 30 features. FastAPI runs Extra Trees, and React displays the traces and SHAP contributions.",
    "UCI LP1 में हर चैनल की 15 रीडिंग हैं। छह चैनलों से 30 फ़ीचर निकले। FastAPI मॉडल चलाता है और React में SHAP का योगदान दिखता है।",
    "UCI LP1-এ প্রতি চ্যানেলে ১৫টি রিডিং। ছয়টি চ্যানেল থেকে ৩০টি বৈশিষ্ট্য মেলে। FastAPI মডেল চালায়, React-এ SHAP-এর অবদান দেখা যায়।",
  ],
  aisome: [
    "The team adapted XLM-R, IndicBERT and MuRIL to climate text, then combined class probabilities to detect support, opposition or no clear stance. They tested equal and validation-based weights.",
    "टीम ने XLM-R, IndicBERT और MuRIL की संभावनाओं को मिलाकर जलवायु कार्रवाई पर समर्थन, विरोध या अस्पष्ट रुख पहचाना।",
    "দলটি XLM-R, IndicBERT ও MuRIL-এর পূর্বাভাস মিলিয়ে জলবায়ু পদক্ষেপের পক্ষে, বিপক্ষে বা অস্পষ্ট অবস্থান শনাক্ত করে।",
  ],
  safesignal: [
    "Lokesh built SafeSignal with OpenCV and MediaPipe. A sustained distress gesture triggers a Flask alert with location and an image. A cooldown limits repeat alerts.",
    "लोकेश के SafeSignal में OpenCV और MediaPipe लगातार दिखने वाले संकट के इशारे को पहचानते हैं। Flask स्थान और तस्वीर के साथ अलर्ट भेजता है।",
    "লোকেশের SafeSignal-এ OpenCV ও MediaPipe কিছুক্ষণ ধরে রাখা বিপদের ইশারা চেনে। Flask ছবি ও অবস্থানসহ সতর্কবার্তা পাঠায়।",
  ],
  pramaanx: [
    "Lokesh worked on OCR and checking printed identity fields against the machine-readable zone. The team’s prototype flags discrepancies for human review.",
    "लोकेश ने OCR से निकले विवरण का मशीन-पठनीय हिस्से से मिलान किया। अंतर मिलने पर इंसान जाँच करता है।",
    "লোকেশ OCR থেকে পাওয়া তথ্যের সঙ্গে মেশিনে পাঠযোগ্য অংশ মিলিয়েছেন। অমিল থাকলে মানুষ পর্যালোচনা করেন।",
  ],
  chitti: [
    "CHITTI 2.0 routes multilingual voice and text through FastAPI to a LangGraph supervisor. It chooses tools for research, email or scheduling. Robot commands are simulated.",
    "CHITTI 2.0 में FastAPI और LangGraph आवाज़ या टेक्स्ट के आधार पर शोध, ईमेल या कैलेंडर के लिए सही टूल चुनते हैं। रोबोट कमांड सिमुलेट होते हैं।",
    "CHITTI 2.0-তে FastAPI ও LangGraph কথার বা লেখার ভিত্তিতে গবেষণা, ইমেল বা সময়সূচির টুল বেছে নেয়। রোবটের নির্দেশ সিমুলেট করা হয়।",
  ],
};
export const labels: Record<string, [string, string, string]> = {
  home: ["Home", "होम", "হোম"],
  about: ["About Lokesh", "परिचय", "পরিচয়"],
  projects: ["Projects", "प्रोजेक्ट", "প্রকল্প"],
  skills: ["Skills", "कौशल", "দক্ষতা"],
  research: ["Research", "शोध", "গবেষণা"],
  achievements: ["Awards", "उपलब्धियाँ", "পুরস্কার"],
  resume: ["Résumé", "रिज़्यूमे", "জীবনবৃত্তান্ত"],
  contact: ["Contact", "संपर्क", "যোগাযোগ"],
  internship: ["Internship", "इंटर्नशिप", "ইন্টার্নশিপ"],
  education: ["Education", "शिक्षा", "শিক্ষা"],
  recruiter: ["Recruiter brief", "भर्ती सारांश", "নিয়োগের তথ্য"],
};
export const stops = [
  "about",
  "projects",
  "research",
  "achievements",
  "skills",
  "resume",
  "contact",
];
export const sectionName = (s: string, l: Lang) => translate(l)(...(labels[s] || labels.home));
export const tourText = (s: string, l: Lang) => translate(l)(...facts[s]);
const intents: [RegExp, string][] = [
  [/recruit|why.*hire|hire.*why|hiring|भर्ती|नियुक्त|नौकरी|নিয়োগ|চাকরি/, "recruiter"],
  [/safe\s*signal\s*v?2|intern|इंटर्न|ইন্টার্ন/, "internship"],
  [/robo\s*pulse|रोबोपल्स|রোবোপালস|robot fault|extra trees/, "robopulse"],
  [/safe\s*signal|सेफसिग्नल|সেফসিগনাল|distress gesture/, "safesignal"],
  [/aisome|ai some|আইসোম|आइसोम|xlm-r|indicbert|muril/, "aisome"],
  [/pramaan\s*x|प्रमाण|প্রমাণ/, "pramaanx"],
  [/chitti|चिट्टी|চিট্টি/, "chitti"],
  [
    /education|college|university|stud(y|ies)|degree|school|marks|शिक्षा|पढ़|कॉलेज|শিক্ষা|পড়|কলেজ/,
    "education",
  ],
  [/contact|reach|email|linkedin|hire|संपर्क|सम्पर्क|ईमेल|যোগাযোগ|ইমেল/, "contact"],
  [/research|paper|publication|nlp|शोध|रिसर्च|গবেষণা|পেপার/, "research"],
  [/skill|programming|coding languages|कौशल|स्किल|দক্ষতা|স্কিল/, "skills"],
  [/award|hackathon|achievement|winner|won|उपलब्ध|पुरस्कार|जीत|পুরস্কার|জয়/, "achievements"],
  [/resume|résumé|\bcv\b|pdf|रिज़्यूमे|रिज्यूमे|बायोडाटा|सीवी|জীবনবৃত্তান্ত|সিভি|রেজু/, "resume"],
  [
    /project|machine learning|\bml\b|प्रोजेक्ट|परियोजना|मशीन लर्निंग|প্রকল্প|প্রজেক্ট|মেশিন লার্নিং/,
    "projects",
  ],
  [
    /about lokesh|who is lokesh|background|intro|^about$|परिचय|कौन|পরিচয়|কে লোকেশ|লোকেশ কে/,
    "about",
  ],
];
export function answerFor(question: string, lang: Lang, previous = "", current = "home"): Answer {
  const t = translate(lang),
    q = question.toLowerCase().trim();
  const section = (id: string): Action => ({ section: id, label: sectionName(id, lang) });
  const prompt = (s: string, label = s): Action => ({ ask: s, label });
  const cv = { url: resume, label: t("Download CV", "सीवी डाउनलोड", "সিভি ডাউনলোড") };
  const ml = {
    ...section("projects"),
    label: t("Show AI & ML", "AI और ML देखें", "AI ও ML দেখুন"),
    group: "AI & ML",
  };
  const follow =
    /how|pipeline|model|algorithm|built|architecture|work|tech|data|results?|accura|mistake|errors?|stack|score|rank|more|limitation|why|approach|tools|features|method|test|कैसे|मॉडल|नतीज|परिणाम|तकनीक|गलती|আরও|কীভাবে|কিভাবে|মডেল|ভুল|ফলাফল|পদ্ধতি/.test(
      q,
    );
  const here = /this section|\bhere\b|इस भाग|यहाँ|এই অংশ|এখানে/.test(q);
  const hit = findPassages(q)[0];
  const other = projects.find((p) => !p.url && q.includes(p.name.toLowerCase()));
  const requested = intents.find(([r]) => r.test(q))?.[1];
  const fallback = cases.find((c) => c.name === hit?.name)?.slug;
  const previousProject = projects.find((p) => p.name === previous);
  const prior = Object.hasOwn(facts, previous) || previousProject ? previous : "";
  const relevant =
    /^(what about |tell me )?(it|this|that)( project)?[?.!]*$|\b(its|that project|this project)\b/.test(
      q,
    );
  const where = links.some(([, id]) => id === current) && current !== "home" ? current : "about";
  let topic = here
    ? where
    : requested ||
      other?.name ||
      ((follow || relevant) && prior ? prior : "") ||
      fallback ||
      (hit?.name.toLowerCase() === "about" ? "about" : "");
  if (topic === "research" && follow && !here) topic = "aisome";
  if (!topic && /^(hi|hello|hey|नमस्ते|হ্যালো|নমস্কার)(?:$|[ !?])/u.test(q)) topic = "about";
  const study = cases.find((c) => c.slug === topic);
  const project = other ?? projects.find((p) => p.name === topic || (study && p.url === study.url));
  const navigate =
    /\b(show|open|visit|take me|go to|jump|see|explore|view)\b|दिखा|खोल|ले चल|দেখা|খোলো|দেখতে/.test(
      q,
    );
  let key = topic;
  if (topic === "robopulse") {
    if (/error|mistake|wrong|limitation|गलती|ভুল/.test(q)) key = "pulseErrors";
    else if (
      /model|algorithm|classif|score|accura|result|test|perform|f1|मॉडल|परिणाम|নির্ভুল|মডেল|ফলাফল/.test(
        q,
      )
    )
      key = "pulseModel";
    else if (follow) key = "pulseFlow";
  }
  if (topic === "aisome" && !/how|model|approach|algorithm|method|মডেল|কীভাবে|मॉडल|कैसे/.test(q))
    key = "research";
  const unknown = t(
    "I can’t verify that from Lokesh’s notes. Try a project, his CV or his research.",
    "यह जानकारी उपलब्ध नहीं है। प्रोजेक्ट, सीवी या शोध के बारे में पूछें।",
    "এই তথ্যটি পাইনি। প্রকল্প, সিভি বা গবেষণা নিয়ে জিজ্ঞেস করুন।",
  );
  let text = Object.hasOwn(facts, key) ? t(...facts[key]) : unknown;
  let actions: Action[] = [prompt("RoboPulse"), section("projects"), cv];
  let move: Action | undefined;
  if (project) {
    topic = study?.slug || project.name;
    if (!study) {
      const descriptions: Record<string, [string, string]> = {
        "QR Attendance": [
          "QR कोड हर 15 सेकंड में बदलता है और ऐप छात्र की दूरी जाँचता है।",
          "প্রতি ১৫ সেকেন্ডে QR কোড বদলায় এবং অ্যাপটি শিক্ষার্থীর দূরত্ব যাচাই করে।",
        ],
        DEAD: [
          "क्लिनिक की संयुक्त रिपोर्टों में बदलाव दिखाने वाला शोध डैशबोर्ड।",
          "ক্লিনিকের সম্মিলিত রিপোর্টে পরিবর্তন দেখানোর গবেষণামূলক ড্যাশবোর্ড।",
        ],
        QueueLess: [
          "खरीदार सामान स्कैन करते हैं। Express और MongoDB शॉपिंग सत्र संभालते हैं।",
          "ক্রেতারা পণ্য স্ক্যান করেন। Express ও MongoDB কেনাকাটার তথ্য রাখে।",
        ],
        "TypeRocket Kids": [
          "बच्चे गिरते हुए अक्षर टाइप करके दौड़ में आगे बढ़ते हैं।",
          "শিশুরা পড়তে থাকা অক্ষর টাইপ করে দৌড়ে এগিয়ে যায়।",
        ],
      };
      const translated = descriptions[project.name];
      text = translated
        ? t(project.description, ...translated)
        : text === unknown
          ? project.description
          : text;
    }
    if (/tech stack|stack|technolog|tools|तकनीक|প্রযুক্তি/.test(q))
      text = project.name + " · " + project.tech.join(", ");
    if (study && /architecture|pipeline|workflow|আর্কিটেকচার|आर्किटेक्चर/.test(q))
      text = study.flow.join(" → ") + ". " + text;
    const card = {
      label: t("Show card", "कार्ड दिखाएँ", "কার্ড দেখুন"),
      section: "projects",
      card: project.name,
    };
    actions = [
      card,
      ...(study ? [{ url: study.url, label: t("Case study", "विवरण", "বিস্তারিত") }] : []),
      { url: project.github, label: "GitHub" },
    ];
    if (navigate) move = card;
  } else if (topic === "projects") {
    actions = [ml, prompt("RoboPulse"), prompt("SafeSignal"), prompt("CHITTI")];
    if (navigate)
      move = /machine learning|\bml\b|\bai\b|मशीन|মেশিন/.test(q) ? ml : section("projects");
  } else if (topic === "recruiter" || topic === "resume") {
    actions = [cv, section("projects"), section("contact")];
    if (navigate && topic === "resume") move = section("resume");
  } else if (topic === "contact") {
    actions = [
      section("contact"),
      { url: linkedin, label: "LinkedIn" },
      { url: github, label: "GitHub" },
    ];
  } else if (topic === "research") {
    actions = [
      section("research"),
      prompt("AiSOME"),
      { url: "/research/aisome", label: "AiSOME ↗" },
    ];
  } else if (topic && Object.hasOwn(facts, topic)) {
    const dest = topic === "education" || topic === "internship" ? "about" : topic;
    actions = [section(dest), cv, section("contact")];
  } else if (hit && lang === "en" && hit.score > 3) {
    text = hit.excerpt;
    actions = [
      hit.href.startsWith("#") ? section(hit.href.slice(1)) : { label: hit.name, url: hit.href },
    ];
  }
  if (topic === "projects" && /web|browser|games/.test(q)) {
    const web = {
      ...section("projects"),
      group: "Web & games",
      label: t("Web & games", "वेब और गेम", "ওয়েব ও গেম"),
    };
    text = projects
      .filter((p) => p.group === web.group)
      .map((p) => p.name)
      .join(" · ");
    actions = [web];
    if (navigate) move = web;
  }
  if (navigate && !move && actions[0]?.section && topic) move = actions[0];
  const evidence =
    text === unknown
      ? []
      : [
          text,
          ...(study
            ? [study.summary, study.stack.join(", "), ...study.story.map((s) => s[1])]
            : []),
          ...(hit && hit.name === project?.name ? [hit.excerpt] : []),
        ];
  return { topic, text, actions, move, evidence };
}
