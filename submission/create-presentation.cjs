const pptxgen = require("../bookmatch-ai/node_modules/pptxgenjs");

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "ENTR3901 Student Team";
pptx.subject = "BookMatch AI final project";
pptx.title = "BookMatch AI";
pptx.company = "ENTR3901";
pptx.lang = "en-CA";
pptx.theme = {
  headFontFace: "Aptos Display",
  bodyFontFace: "Aptos",
  lang: "en-CA",
};

const colors = {
  navy: "17283E",
  cream: "F7F4EC",
  gold: "987432",
  muted: "526174",
  white: "FFFDF8",
  green: "63826A",
};

function addTitle(slide, eyebrow, title) {
  slide.background = { color: colors.cream };
  slide.addText(eyebrow.toUpperCase(), {
    x: 0.7, y: 0.45, w: 11.9, h: 0.28,
    fontFace: "Aptos", fontSize: 11, bold: true,
    color: colors.gold, charSpacing: 1.2,
  });
  slide.addText(title, {
    x: 0.7, y: 0.82, w: 11.7, h: 0.78,
    fontFace: "Aptos Display", fontSize: 34, bold: false,
    color: colors.navy,
  });
}

function addFooter(slide, number) {
  slide.addShape(pptx.ShapeType.line, {
    x: 0.7, y: 7.08, w: 11.9, h: 0,
    line: { color: "E6E0D4", width: 1 },
  });
  slide.addText("BOOKMATCH AI", {
    x: 0.7, y: 7.14, w: 2.5, h: 0.22,
    fontSize: 9, bold: true, color: colors.gold,
  });
  slide.addText(String(number).padStart(2, "0"), {
    x: 12.0, y: 7.14, w: 0.6, h: 0.22,
    fontSize: 9, align: "right", color: colors.muted,
  });
}

function addCard(slide, x, y, w, h, title, body) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h,
    rectRadius: 0.08,
    fill: { color: colors.white },
    line: { color: "E6E0D4", width: 1 },
  });
  slide.addText(title, {
    x: x + 0.25, y: y + 0.22, w: w - 0.5, h: 0.42,
    fontSize: 17, bold: true, color: colors.navy,
  });
  slide.addText(body, {
    x: x + 0.25, y: y + 0.78, w: w - 0.5, h: h - 1.0,
    fontSize: 12.5, color: colors.muted, breakLine: false,
    valign: "top", bullet: body.includes("\n"),
  });
}

let slide = pptx.addSlide();
slide.background = { color: colors.navy };
slide.addText("BOOKMATCH AI", {
  x: 0.75, y: 0.55, w: 3.5, h: 0.35,
  fontSize: 13, bold: true, color: "E2C47D", charSpacing: 1.4,
});
slide.addText("The right book\nfinds its way to you.", {
  x: 0.75, y: 1.55, w: 7.2, h: 2.0,
  fontFace: "Aptos Display", fontSize: 43, color: colors.white,
});
slide.addText("An explainable AI workflow for personal book discovery.", {
  x: 0.75, y: 3.75, w: 6.5, h: 0.55,
  fontSize: 18, color: "DCE4EC",
});
slide.addShape(pptx.ShapeType.roundRect, {
  x: 8.4, y: 1.2, w: 3.7, h: 4.7,
  fill: { color: "243B58" }, line: { color: "987432", width: 2 },
});
slide.addText("THE BOOKMATCH LOOP", {
  x: 8.75, y: 1.65, w: 3.0, h: 0.32,
  fontSize: 11, bold: true, color: "E2C47D", align: "center",
});
["Understand", "Research", "Rank", "Explain"].forEach((label, index) => {
  slide.addShape(pptx.ShapeType.ellipse, {
    x: 9.55, y: 2.28 + index * 0.72, w: 0.42, h: 0.42,
    fill: { color: index === 3 ? colors.green : "E2C47D" },
    line: { color: "243B58", transparency: 100 },
  });
  slide.addText(label, {
    x: 10.15, y: 2.27 + index * 0.72, w: 1.45, h: 0.44,
    fontSize: 16, color: colors.white,
  });
});

slide = pptx.addSlide();
addTitle(slide, "01 / Business problem", "Discovery is abundant. Good decisions are not.");
addCard(slide, 0.7, 1.85, 3.75, 3.95,
  "Too many choices",
  "Generic bestseller lists and store rankings overwhelm readers.");
addCard(slide, 4.55, 1.85, 3.75, 3.95,
  "Weak personalization",
  "Mood, themes, reading time, and language constraints are often ignored.");
addCard(slide, 8.4, 1.85, 3.75, 3.95,
  "Low confidence",
  "Readers cannot see why a candidate is being recommended.");
slide.addText("BookMatch turns a vague reading request into a clear, evidence-backed shortlist.",
  { x: 1.1, y: 6.25, w: 10.8, h: 0.55, fontSize: 18, bold: true,
    color: colors.navy, align: "center" });
addFooter(slide, 1);

slide = pptx.addSlide();
addTitle(slide, "02 / AI solution", "Four agents, real data, and visible decisions.");
const agentLabels = [
  ["1", "Profile", "Extract preferences"],
  ["2", "Research", "Search Google Books"],
  ["3", "Analyze", "Score candidates"],
  ["4", "Recommend", "Verify explanations"],
];
agentLabels.forEach(([number, title, body], index) => {
  const x = 0.75 + index * 3.05;
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y: 2.0, w: 2.55, h: 3.15,
    fill: { color: colors.white }, line: { color: "E6E0D4", width: 1 },
  });
  slide.addShape(pptx.ShapeType.ellipse, {
    x: x + 0.25, y: 2.28, w: 0.55, h: 0.55,
    fill: { color: index === 3 ? colors.green : "C19A4A" },
  });
  slide.addText(number, {
    x: x + 0.25, y: 2.34, w: 0.55, h: 0.28,
    align: "center", fontSize: 12, bold: true, color: colors.white,
  });
  slide.addText(title, {
    x: x + 0.25, y: 3.15, w: 2.05, h: 0.45,
    fontSize: 17, bold: true, color: colors.navy,
  });
  slide.addText(body, {
    x: x + 0.25, y: 3.75, w: 2.05, h: 0.8,
    fontSize: 12, color: colors.muted,
  });
});
slide.addText("Conditional branches: candidate retries + score-threshold constraint relaxation",
  { x: 1.0, y: 5.75, w: 11.1, h: 0.55, fontSize: 17, bold: true,
    color: colors.gold, align: "center" });
addFooter(slide, 2);

slide = pptx.addSlide();
addTitle(slide, "03 / Business model", "A discover, save, and return product.");
addCard(slide, 0.7, 1.85, 3.75, 3.95,
  "Free → Premium",
  "Starter limits build habit.\nPremium adds higher usage and advanced personalization.");
addCard(slide, 4.55, 1.85, 3.75, 3.95,
  "Revenue",
  "Premium subscriptions.\nEthically disclosed retailer affiliate links.\nB2B reading programs.");
addCard(slide, 8.4, 1.85, 3.75, 3.95,
  "Go-to-market",
  "Book communities.\nUniversity reading groups.\nIndependent bookstores.\nSearchable recommendation content.");
slide.addText("Validate willingness to pay before expanding the catalog.",
  { x: 1.1, y: 6.25, w: 10.8, h: 0.55, fontSize: 17, bold: true,
    color: colors.navy, align: "center" });
addFooter(slide, 3);

slide = pptx.addSlide();
addTitle(slide, "04 / Impact", "A faster, more confident reading decision.");
addCard(slide, 0.7, 1.85, 3.75, 3.95,
  "For readers",
  "Less time searching.\nA match can explain mood, genre, and constraint fit.");
addCard(slide, 4.55, 1.85, 3.75, 3.95,
  "For product quality",
  "Real metadata prevents an empty catalog.\nTransparent branches expose uncertainty.");
addCard(slide, 8.4, 1.85, 3.75, 3.95,
  "For measurement",
  "Save rate.\nAffiliate click-through.\nRecommendation return rate.\nUser satisfaction.");
slide.addText("Success means more than generating text: it means saving or acting on a recommendation.",
  { x: 1.1, y: 6.25, w: 10.8, h: 0.55, fontSize: 17, bold: true,
    color: colors.navy, align: "center" });
addFooter(slide, 4);

slide = pptx.addSlide();
addTitle(slide, "05 / How we built it", "Production-oriented components.");
addCard(slide, 0.7, 1.85, 3.75, 3.95,
  "User experience",
  "Next.js 15 and React.\nResponsive brand system.\nStreaming workflow activity.");
addCard(slide, 4.55, 1.85, 3.75, 3.95,
  "Data and security",
  "Supabase email/password auth.\nPrivate saved-books data.\nRow-level security.");
addCard(slide, 8.4, 1.85, 3.75, 3.95,
  "AI and verification",
  "OpenAI structured output.\nGoogle Books API.\nDeterministic scoring and evidence checks.");
slide.addText("Live demo follows: sign in → request → branch → save → library.",
  { x: 1.1, y: 6.25, w: 10.8, h: 0.55, fontSize: 17, bold: true,
    color: colors.navy, align: "center" });
addFooter(slide, 5);

slide = pptx.addSlide();
addTitle(slide, "06 / Roadmap", "From an MVP to a reading companion.");
addCard(slide, 0.7, 1.85, 3.75, 3.95,
  "Short term",
  "Usage analytics.\nPreference memory.\nBetter empty-state recovery.");
addCard(slide, 4.55, 1.85, 3.75, 3.95,
  "Product expansion",
  "Reading clubs.\nRetailer links.\nLibrary and school integrations.");
addCard(slide, 8.4, 1.85, 3.75, 3.95,
  "Technical depth",
  "Mobile packaging.\nA/B ranking tests.\nAdditional live data sources.");
slide.addText("BookMatch AI: real books, transparent decisions, a useful next chapter.",
  { x: 1.1, y: 6.25, w: 10.8, h: 0.55, fontSize: 18, bold: true,
    color: colors.navy, align: "center" });
addFooter(slide, 6);

(async () => {
  await pptx.writeFile({ fileName: "../submission/presentation.pptx" });
  console.log("Created ../submission/presentation.pptx");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
