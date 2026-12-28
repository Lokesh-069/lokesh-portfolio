export const site = "https://lokesh-portfolio-sable.vercel.app";
export const github = "https://github.com/Lokesh-069";
export const linkedin = "https://www.linkedin.com/in/lokesh-hazra-91177a322/";
export const resume = "/Lokesh_Hazra_Resume.pdf";
export const description =
  "Explore Lokesh Hazra’s machine learning projects, computer vision prototypes and multilingual NLP research at IEM Kolkata.";
export const cases = [
  {
    slug: "robopulse",
    name: "RoboPulse",
    field: "Machine learning",
    tag: "97.70% macro F1",
    icon: "pulse",
    summary:
      "I used force and torque readings to distinguish normal robot motion from three types of failure.",
    repo: github + "/RoboPulse",
    stack: ["Python", "scikit-learn", "SHAP", "FastAPI", "React", "Three.js"],
    flow: ["6 channels", "30 features", "Extra Trees", "Diagnosis"],
    story: [
      [
        "Can a robot tell what went wrong?",
        "I wanted to study how a robotic arm behaves as it approaches a grasp. Without a physical arm, I used the UCI Robot Execution Failures dataset. Each LP1 event contains 15 readings across six force and torque channels.",
      ],
      [
        "How I tested it",
        "I calculated the mean, standard deviation, minimum, maximum and end-to-start change for each channel. I compared seven classifiers with stratified five-fold cross-validation. Keeping an entire event in one fold prevented its readings from leaking into training.",
      ],
      [
        "Two mistakes worth studying",
        "Extra Trees classified 86 of 88 events correctly, with 97.73% accuracy and 97.70% macro F1. Events 53 and 76 show why the confusion matrix matters. The model mistook a front collision for an obstruction and made the opposite mistake once.",
      ],
      [
        "From notebook to dashboard",
        "The FastAPI app accepts new CSVs and uses a model fitted on all 88 events. React visualises the sensor traces and SHAP contributions. The 3D replay illustrates the signal, while the actual robot joint positions remain unknown.",
      ],
      [
        "The next test",
        "These results describe a small recorded dataset. Before testing fault diagnosis on hardware, I would collect independent sessions and check whether the model handles changes in sensor orientation and sampling.",
      ],
    ],
  },
  {
    slug: "safesignal",
    name: "SafeSignal",
    field: "Computer vision",
    tag: "1st • CodeShield",
    icon: "signal",
    repo: "https://github.com/Hack-Universe/SafeSignal-AI",
    live: "https://safe-signal-ai.vercel.app/",
    summary:
      "I built a camera-based prototype that recognises a silent distress gesture and sends an alert with location and an image.",
    stack: ["Python", "MediaPipe", "OpenCV", "Flask", "Twilio", "React"],
    flow: ["Camera", "Pose landmarks", "Gesture check", "Alert"],
    story: [
      [
        "Why a gesture?",
        "Someone in distress may be unable to speak or reach a phone. I explored whether a person could signal for help within the view of a camera.",
      ],
      [
        "My implementation",
        "I used OpenCV to process frames and MediaPipe to track body landmarks. The gesture has to persist across frames before the Flask application initiates an alert. The prototype combines an image with location information and uses Twilio for messaging.",
      ],
      [
        "What changed in V2",
        "A single pose can be ambiguous. I added a gesture counter and a cooldown between triggers, then experimented with YOLO11 pose estimation and a separate object detector during my internship.",
      ],
      [
        "What I learned",
        "SafeSignal earned first place at CodeShield, Cyber Odyssey 2026. To evaluate reliability, I would measure false alerts and missed gestures under different lighting, distances and camera angles. This prototype has not been validated for emergency use.",
      ],
    ],
  },
  {
    slug: "pramaanx",
    name: "PramaanX",
    field: "Document AI",
    tag: "Team project",
    icon: "id",
    repo: "https://github.com/rkivln/PRAMAANX",
    summary:
      "I worked on document screening, checking whether text on an identity document agrees with its machine-readable fields.",
    stack: ["Python", "FastAPI", "OpenCV", "PaddleOCR", "React"],
    flow: ["Document", "OCR", "Field checks", "Review"],
    story: [
      [
        "The problem",
        "A document can look convincing while its printed fields disagree with the machine-readable zone (MRZ). Our team built a workflow for reviewing these inconsistencies.",
      ],
      [
        "My part",
        "I worked on the Document AI pipeline, including optical character recognition, parsing the MRZ and comparing extracted fields. The review step lets a person inspect discrepancies.",
      ],
      [
        "An example",
        "If OCR reads an O where the MRZ has a zero, the system should flag a mismatch for review. Scan quality and glare can affect a match, so a mismatch alone cannot establish fraud.",
      ],
      [
        "Next experiment",
        "I would test with labelled synthetic documents under controlled blur and glare, recording the error rate for each field.",
      ],
    ],
  },
  {
    slug: "aisome",
    name: "AiSOME",
    field: "Multilingual NLP",
    tag: "Neural Nexus",
    icon: "book",
    repo: "https://github.com/APatel-1305/AiSOME-Neural-Nexus",
    summary:
      "Our team studied how people express support, opposition or no clear stance on climate action across Bengali, Hindi and English.",
    stack: [
      "Python",
      "PyTorch",
      "XLM-R",
      "IndicBERT",
      "MuRIL",
      "scikit-learn",
      "Pandas",
      "NumPy",
      "Google Colab",
    ],
    flow: ["Climate comments", "3 encoders", "Weighted vote", "Stance"],
    story: [
      [
        "What does a comment support?",
        "A comment can sound negative while supporting climate action. For example, “This pollution is terrible. We need stricter limits.” expresses support for action. Our task was to identify the position a writer takes.",
      ],
      [
        "Team approach",
        "Our team adapted XLM-R, IndicBERT and MuRIL to climate-related text, then fine-tuned each model to classify stance. We compared two ways of combining class probabilities. One gave the models equal weight. The other gave more weight to models that performed better in validation.",
      ],
      [
        "Competition results",
        "Our team placed second on the Bengali dataset and fourth on the Hindi dataset. Our paper was selected for publication.",
      ],
      [
        "What I would study next",
        "I would compare disagreements across encoders and examine how code-mixing and implicit opinions affect the results for each language.",
      ],
    ],
  },
  {
    slug: "chitti",
    name: "CHITTI 2.0",
    field: "Conversational AI",
    tag: "Voice & text",
    icon: "voice",
    repo: github + "/Chitti-2.0",
    summary:
      "A multilingual assistant that routes voice and text requests to tools for research, email and scheduling.",
    stack: ["Python", "LangGraph", "FastAPI", "React", "TypeScript", "Pytest"],
    flow: ["Voice or text", "FastAPI", "LangGraph", "Specialist"],
    story: [
      [
        "From a request to a task",
        "Our team built a workspace for English, Hindi, Bengali and mixed-language requests. The React interface sends a request to FastAPI. A LangGraph supervisor chooses the specialist that can handle it.",
      ],
      [
        "Why confirmation matters",
        "“Find a time for a meeting” and “send a meeting invitation” sound similar. One looks up information. The other affects someone else’s calendar. The assistant can ask for confirmation before carrying out an action.",
      ],
      [
        "What is still experimental",
        "The robot command path includes a simulator. Physical robot operation remains unverified. The camera preview and emotion-session tests are early work, with live emotion inference still under development.",
      ],
    ],
  },
].map((c) => ({ ...c, url: (c.slug === "aisome" ? "/research/" : "/projects/") + c.slug }));
export const notes = [
  [
    "the-seventh-reading",
    "What the seventh reading revealed",
    "Robotics",
    "In event 36 of RoboPulse, the vertical force channel starts at −5 and ends at 10. That sounds like a small change. But at reading seven, the value drops to −1,235. A model that sees only the start and end would miss that dip.",
    "I kept the minimum and standard deviation alongside the change. The next feature I would test is the position of the largest peak. Two signals can share the same extremes but reach them at different times.",
    0,
  ],
  [
    "two-errors",
    "Same accuracy, different mistakes",
    "Model evaluation",
    "Using ten readings and using all fifteen both produced 86 correct classifications on the 88 LP1 events. Comparing the event IDs told a different story. Both models missed 53. The shorter window also missed 67, while the full window missed 76.",
    "If I had to choose a shorter observation window, I would first measure which faults become harder to detect. The aggregate score alone left that question open.",
    0,
  ],
  [
    "gesture-timing",
    "When should a gesture trigger an alert?",
    "Computer vision",
    "A gesture detector sees many frames of the same action. If every matching frame triggers a notification, a single gesture can flood the recipient with alerts.",
    "I used a sustained gesture check and a cooldown. The trade-off is delay. My next measurement would compare time to first alert with false activations per hour of ordinary movement.",
    1,
  ],
] as const;
export const links = [
  ["Home", "home"],
  ["About · Village Library", "about"],
  ["Projects", "projects"],
  ["Research", "research"],
  ["Achievements", "achievements"],
  ["Skills", "skills"],
  ["Résumé", "resume"],
  ["Contact", "contact"],
];
