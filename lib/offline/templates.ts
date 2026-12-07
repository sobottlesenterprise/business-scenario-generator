import type { Difficulty, Level } from "../types";
import type { Params } from "../calc/types";

/**
 * Offline scenario bank. Placeholders:
 *   {{p1}} {{p1_first}} {{p1_surname}} (and p2, p3) – randomly chosen people
 *   {{business}} {{town}} {{county}}               – business name and location
 *   any key in `figures` (random €/numbers within a range) or `derived`
 *   any calculation-engine key (be_*, cf_*, rt_*, ac_*) when the topic has an engine
 * paragraphs[0] is always used; short scenarios use 1 paragraph, medium 2, long all.
 */
export interface TemplateQuestion {
  text: string;
  answer: string;
  difficulty: Difficulty;
  levels?: Level[];
}

export interface OfflineTemplate {
  id: string;
  topic: string;
  keywords: string[];
  businessType: string;
  businessNames: string[];
  title: string;
  people: number;
  counties?: string[];
  engineParams?: Params;
  figures?: Record<string, { min: number; max: number; step: number; kind?: "money" | "int" | "pct" }>;
  derived?: (f: Record<string, number>) => Record<string, number>;
  paragraphs: string[];
  questions: TemplateQuestion[];
}

const LC: Level[] = ["LCO", "LCH"];
const HL: Level[] = ["LCH"];

export const TEMPLATES: OfflineTemplate[] = [
  // ------------------------------------------------------------------ Entrepreneurship
  {
    id: "ent-coffee-roastery",
    topic: "entrepreneurship",
    keywords: ["coffee", "cafe", "café", "roast", "food", "drink"],
    businessType: "Coffee roastery",
    businessNames: ["{{p1_surname}} Coffee Roasters", "Bean & Gone {{town}}", "Second Cup Roasters"],
    title: "From barista to business owner",
    people: 2,
    counties: ["Cork", "Galway", "Kerry", "Dublin"],
    figures: { savings: { min: 15000, max: 40000, step: 1000 }, salary: { min: 32000, max: 45000, step: 1000 }, grant: { min: 5000, max: 15000, step: 1000 } },
    paragraphs: [
      "{{p1}} worked as a barista in {{town}} for six years. Customers kept asking where they could buy the coffee beans that {{p1_first}} roasted at home as a hobby. After researching the market, {{p1_first}} left a salaried job worth {{salary}} a year, invested {{savings}} of personal savings and set up {{business}}, roasting speciality beans in a small unit outside {{town}}, Co. {{county}}.",
      "{{p1_first}} was confident the idea would work, but the first six months were difficult: a roaster broke down, a large café customer cancelled its order, and the bank refused an overdraft. Rather than give up, {{p1_first}} contacted the Local Enterprise Office, completed a ‘Start Your Own Business’ course and received a grant of {{grant}}. {{p1_first}} also started selling subscription boxes online, which became the most profitable part of the business.",
      "Two years on, {{business}} employs four people. One of them, {{p2}}, suggested a compostable coffee pod that works with popular machines. {{p1_first}} gave {{p2_first}} time and a budget to develop it, and the pods are now stocked in twelve shops. {{p1_first}} is now considering whether to open a second roastery in Dublin or to focus on export sales to the UK.",
    ],
    questions: [
      { text: "Identify and explain two characteristics of an entrepreneur shown by {{p1}}. Refer to the scenario in your answer.", answer: "Any two, linked to the text, e.g.:\n• Risk-taker – left a {{salary}} job and invested {{savings}} of savings.\n• Resilient / determined – kept going after the roaster broke and the bank refused an overdraft.\n• Innovative / sees opportunities – noticed customers wanted to buy the beans; started subscription boxes.\n• Self-confident – confident the idea would work.", difficulty: "Medium" },
      { text: "What is meant by ‘opportunity cost’? What was the opportunity cost to {{p1_first}} of starting {{business}}?", answer: "Opportunity cost is the next best alternative given up when making a choice.\nFor {{p1_first}} it was the salaried job worth {{salary}} a year (and the interest/other uses of the {{savings}} savings).", difficulty: "Easy" },
      { text: "Explain how the Local Enterprise Office (LEO) helped {{business}}. Outline one other support the LEO could provide.", answer: "In the scenario: a ‘Start Your Own Business’ training course and a grant of {{grant}}.\nOther supports: mentoring, business advice, Trading Online Vouchers, feasibility/priming grants, networking events.", difficulty: "Medium" },
      { text: "Is {{p2}} an example of an intrapreneur? Explain your answer and outline two benefits of intrapreneurship to {{business}}.", answer: "Yes – {{p2_first}} is an employee who showed enterprise inside the business by developing the compostable pod.\nBenefits: new products/revenue (pods in 12 shops); motivated staff who feel valued; keeps creative employees from leaving to start their own business; keeps the business competitive.", difficulty: "Hard" },
      { text: "Evaluate the importance of entrepreneurs like {{p1_first}} to the Irish economy.", answer: "Well-developed points, e.g.: create jobs (four employees); pay taxes (PRSI, VAT, corporation/income tax) funding public services; develop new products (compostable pods – sustainability); export sales bring money into Ireland; regional development outside Dublin; competition keeps prices down. Evaluation required: e.g. ‘very important because…’.", difficulty: "Hard", levels: LC },
    ],
  },
  {
    id: "ent-seaweed-skincare",
    topic: "entrepreneurship",
    keywords: ["seaweed", "skincare", "cosmetics", "beauty", "online", "donegal", "coast"],
    businessType: "Skincare producer",
    businessNames: ["Wild Atlantic Botanicals", "{{p1_surname}} & {{p2_surname}} Skincare", "Feamainn Skincare"],
    title: "A business idea from the shoreline",
    people: 3,
    counties: ["Donegal", "Mayo", "Clare", "Sligo", "Galway"],
    figures: { loan: { min: 20000, max: 50000, step: 5000 }, orders: { min: 200, max: 900, step: 50, kind: "int" } },
    paragraphs: [
      "Friends {{p1}} and {{p2}} grew up beside the sea near {{town}}, Co. {{county}}. While studying science in college, {{p1_first}} researched the benefits of seaweed for dry skin. After graduating, the pair set up {{business}}, making natural seaweed face creams and bath soaks. They brainstormed dozens of product ideas before screening them down to three they could make with the equipment they had.",
      "To start the business they borrowed {{loan}} from the credit union and used their own savings. {{p2_first}} handles marketing and runs the business's social media accounts, while {{p1_first}} manages production. They now receive about {{orders}} online orders a month, mostly from customers in Ireland and Germany.",
      "Not everything has gone smoothly. {{p2_first}}'s family warned that ‘a steady job would be safer’, and a large cosmetics multinational has launched a similar product at a lower price. {{p3}}, a business adviser, has told them they need to decide quickly whether to stay a small premium brand or to seek investment to grow.",
    ],
    questions: [
      { text: "Outline two sources of ideas for new products that {{business}} could use.", answer: "Any two, e.g.: brainstorming (used in the scenario); market research / customer feedback and online reviews; competitors' products; employees / suggestion schemes; R&D (e.g. {{p1_first}}'s college research); trade fairs; hobbies and personal experience.", difficulty: "Easy" },
      { text: "Explain two barriers to entrepreneurship faced by {{p1_first}} and {{p2_first}}.", answer: "Any two from the scenario, e.g.:\n• Finance – had to borrow {{loan}} and use savings.\n• Fear of failure / social attitudes – family said a steady job was safer.\n• Competition from large multinationals with lower costs.\n• Lack of experience / knowledge of running a business.", difficulty: "Medium" },
      { text: "Explain the term ‘screening’ in new product development and why it was useful for {{business}}.", answer: "Screening is examining all the ideas generated and dropping the impractical or unprofitable ones so only the best are developed. It saved {{business}} time and money – they focused on three products they could make with their own equipment.", difficulty: "Medium", levels: LC },
      { text: "Discuss the risks and rewards for {{p1_first}} and {{p2_first}} of seeking outside investment to grow {{business}}.", answer: "Rewards: money to expand production and marketing; investors' expertise and contacts; ability to compete with the multinational.\nRisks: loss of control / ownership share; pressure for fast growth and dividends; possible loss of the premium/natural brand image.\nA reasoned conclusion should be given.", difficulty: "Hard", levels: LC },
      { text: "Describe two enterprise skills {{p2_first}} uses in the business.", answer: "e.g. Human relations / communication – managing customers on social media; planning – organising marketing campaigns; reality perception – recognising the threat from the multinational; risk management.", difficulty: "Medium" },
    ],
  },
  // ------------------------------------------------------------------ Marketing mix
  {
    id: "mkt-craft-cider",
    topic: "marketing-mix",
    keywords: ["cider", "drink", "apple", "craft", "orchard", "galway"],
    businessType: "Craft cider producer",
    businessNames: ["{{town}} Orchard Cider", "{{p1_surname}}'s Craft Cider", "Úll Mór Cider"],
    title: "Launching a craft cider",
    people: 2,
    counties: ["Galway", "Tipperary", "Kilkenny", "Wexford", "Carlow"],
    figures: { price: { min: 4, max: 7, step: 0.5 }, rival: { min: 2, max: 3.5, step: 0.25 }, adspend: { min: 3000, max: 12000, step: 500 } },
    paragraphs: [
      "{{p1}} runs a family apple orchard near {{town}}, Co. {{county}}. Facing low prices for apples, {{p1_first}} has set up {{business}} to produce a premium craft cider made only from Irish apples. The cider comes in a 500ml glass bottle with a hand-drawn label showing the orchard, and will sell for {{price}} a bottle – compared with about {{rival}} for the big-brand ciders.",
      "{{p1_first}} plans to sell through specialist off-licences, local pubs, farmers' markets and the business's own website. {{p2}}, a marketing consultant, has advised a budget of {{adspend}} for the first year, covering Instagram and TikTok videos filmed in the orchard, tastings in shops and sponsorship of the local GAA club's festival.",
      "Early sales are encouraging, but a large drinks multinational has just launched its own ‘craft-style’ cider at a lower price. {{p2_first}} believes {{business}} must protect its premium image rather than cutting its price, and has suggested launching a gift pack for the Christmas market.",
    ],
    questions: [
      { text: "Identify the pricing strategy {{business}} is using. Explain one advantage and one disadvantage of it.", answer: "Premium pricing – {{price}} versus about {{rival}} for big brands.\nAdvantage: creates a quality, exclusive image; higher profit per bottle.\nDisadvantage: may limit sales volume; vulnerable to cheaper ‘craft-style’ rivals.", difficulty: "Medium" },
      { text: "Outline the importance of packaging to {{business}}'s product.", answer: "Packaging protects the cider (glass bottle); attracts attention on the shelf; communicates the brand and premium image (hand-drawn orchard label); gives information (ingredients, alcohol content); can differentiate from big brands.", difficulty: "Easy" },
      { text: "Describe two channels of distribution {{business}} uses and evaluate which is most suitable.", answer: "Direct: own website and farmers' markets (manufacturer → consumer) – higher margin, customer contact.\nIndirect: specialist off-licences and pubs (manufacturer → retailer → consumer) – wider reach.\nEvaluation: e.g. specialist off-licences suit a premium product because…", difficulty: "Medium" },
      { text: "Evaluate the promotional methods proposed by {{p2_first}}.", answer: "Social media (Instagram/TikTok orchard videos): low cost, targets younger adults, builds story/brand – but needs regular content and must follow alcohol advertising rules.\nIn-store tastings (sales promotion): encourages trial.\nSponsorship of local GAA festival (public relations): builds local goodwill.\nOverall judgement on the {{adspend}} budget required.", difficulty: "Hard" },
      { text: "Draft a marketing mix for the new Christmas gift pack.", answer: "Product: e.g. 3 bottles + branded glass in a gift box.\nPrice: premium/psychological price, e.g. €29.99.\nPlace: website, specialist off-licences, Christmas markets.\nPromotion: social media countdown, PR in local newspapers, in-store displays.\n(Marks for each P applied to the gift pack.)", difficulty: "Hard", levels: LC },
      { text: "Explain what is meant by a unique selling point (USP) and identify the USP of {{business}}'s cider.", answer: "A USP is a feature that makes a product different from and better than its competitors.\nUSP: made only from Irish apples on a family orchard – authentic local craft product.", difficulty: "Easy" },
    ],
  },
  {
    id: "mkt-gym",
    topic: "marketing-mix",
    keywords: ["gym", "fitness", "sport", "health", "limerick", "exercise"],
    businessType: "Fitness centre",
    businessNames: ["Peak Fitness {{town}}", "{{p1_surname}} Strength & Conditioning", "Iron Lab Gym"],
    title: "Winning members back",
    people: 2,
    counties: ["Limerick", "Clare", "Tipperary", "Westmeath"],
    figures: { fee: { min: 35, max: 55, step: 5 }, budgetfee: { min: 19, max: 25, step: 1 }, members: { min: 300, max: 700, step: 25, kind: "int" } },
    paragraphs: [
      "{{business}} is a family-run gym in {{town}}, Co. {{county}}, managed by {{p1}}. It has about {{members}} members paying {{fee}} a month. Last year a 24-hour budget gym opened on the edge of town, charging just {{budgetfee}} a month, and {{business}} has lost members every month since.",
      "{{p1_first}} has asked {{p2}}, a marketing student on work experience, to review the gym's marketing. {{p2_first}} found that most remaining members are aged 30–55, value personal attention and like the small classes, while younger customers chose the budget gym mainly on price. The gym's website has not been updated in three years and it has no app.",
      "{{p2_first}} has suggested a number of changes: a ‘student off-peak’ membership, a referral scheme where existing members get a free month for each new member they bring, a new class for older adults, and a partnership with local physiotherapists.",
    ],
    questions: [
      { text: "Explain the term ‘market segmentation’ and identify two market segments for {{business}}.", answer: "Market segmentation is dividing the market into groups of customers with similar needs/characteristics.\nSegments: adults 30–55 wanting personal attention; students/young people (price-sensitive); older adults; people recovering from injury (physio partnership).", difficulty: "Easy" },
      { text: "Explain two pricing strategies {{business}} could use to respond to the budget gym.", answer: "e.g. Price discrimination / segmented pricing – student off-peak rate; competitive pricing – closer to {{budgetfee}} for basic access; bundle pricing – classes + gym; promotional/penetration offers. Premium pricing justified by personal attention.", difficulty: "Medium" },
      { text: "Evaluate {{p2_first}}'s referral scheme as a form of sales promotion.", answer: "Benefits: cheap way to gain members; existing members act as ambassadors; rewards loyalty.\nDrawbacks: cost of free months ({{fee}} each); may not attract price-sensitive customers.\nJudgement required.", difficulty: "Hard" },
      { text: "Outline the stage of the product life cycle {{business}} appears to be in, and suggest two extension strategies.", answer: "Maturity/decline – falling membership due to competition.\nExtension strategies: new target markets (students, older adults); new features (app, new classes); updated website/rebranding; partnerships (physios).", difficulty: "Medium", levels: LC },
      { text: "Explain how {{business}} could use digital marketing to win back members.", answer: "Update website with online booking; develop/partner on an app; social media content (member success stories, class videos); targeted ads to 30–55 age group; email marketing to lapsed members.", difficulty: "Medium" },
    ],
  },
  // ------------------------------------------------------------------ Market research
  {
    id: "mr-food-truck",
    topic: "market-research",
    keywords: ["food", "truck", "street food", "burger", "tacos", "kilkenny", "festival"],
    businessType: "Street-food truck",
    businessNames: ["Wheel Good Food", "{{p1_surname}}'s Street Kitchen", "The {{town}} Taco Truck"],
    title: "Is there a market for it?",
    people: 2,
    counties: ["Kilkenny", "Waterford", "Wexford", "Carlow", "Laois"],
    figures: { truck: { min: 25000, max: 45000, step: 1000 }, sample: { min: 80, max: 200, step: 10, kind: "int" } },
    paragraphs: [
      "{{p1}} has worked as a chef for ten years and wants to open {{business}}, a street-food truck selling Mexican-style food at markets, festivals and outside offices in {{town}}, Co. {{county}}. A fitted truck will cost about {{truck}}, so before going ahead {{p1_first}} wants to be sure there is enough demand.",
      "{{p1_first}} began with desk research, looking at CSO population figures for the area, the county council's rules for street trading and reviews of other food trucks online. Next, {{p1_first}} designed a questionnaire and asked {{sample}} people at the Saturday market what they would buy and how much they would pay.",
      "{{p2}}, a friend who works in marketing, warned that the market-day sample might not represent office workers, the group {{p1_first}} most wants to target at lunchtime. {{p2_first}} suggested running a pop-up stall for two weeks and holding a small tasting session with a group of office workers.",
    ],
    questions: [
      { text: "Distinguish between desk research and field research, using examples from the scenario.", answer: "Desk research uses existing (secondary) information – e.g. CSO population figures, council street-trading rules, online reviews.\nField research collects new (primary) information first-hand – e.g. the questionnaire given to {{sample}} people at the market, the tasting session.", difficulty: "Easy" },
      { text: "Outline the benefits to {{p1_first}} of carrying out market research before buying a truck costing {{truck}}.", answer: "Reduces risk of a costly mistake; identifies target market and what customers want; sets the right price; identifies competitors; finds the best locations/times; supports a bank loan application.", difficulty: "Medium" },
      { text: "Explain the term ‘sample’ and evaluate the sample used by {{p1_first}}.", answer: "A sample is a small group chosen to represent the whole target market.\nEvaluation: {{sample}} market-goers may not represent office workers (the main target) – the sample is biased; a better sample would include people near office parks at lunchtime.", difficulty: "Medium" },
      { text: "Draft four questions {{p1_first}} could include in a questionnaire for office workers. Explain two features of a good questionnaire.", answer: "Sample questions: How often do you buy lunch out? How much do you usually spend? Which cuisine would you choose? What time do you take lunch?\nFeatures: short and simple; closed questions that are easy to analyse; no leading questions; logical order; tested on a small group first.", difficulty: "Hard" },
      { text: "Describe what a focus group is and assess whether it would be useful for {{business}}.", answer: "A focus group is a small group of consumers who discuss a product in depth, led by a researcher.\nUseful: detailed feedback on taste, price and menu; can test dishes (tasting session). Limitations: small group, may not be representative; costs of food and time.", difficulty: "Hard", levels: LC },
    ],
  },
  // ------------------------------------------------------------------ Break-even (engine)
  {
    id: "be-candles",
    topic: "break-even",
    keywords: ["candle", "craft", "gift", "wexford", "manufacturing", "soy"],
    businessType: "Candle maker",
    businessNames: ["{{town}} Candle Co.", "Glow by {{p1_first}}", "{{p1_surname}} Home Scents"],
    title: "Will the candle business break even?",
    people: 2,
    engineParams: { unit: "candles", priceMin: 18, priceMax: 40 },
    paragraphs: [
      "{{p1}} makes hand-poured soy wax candles in a converted shed in {{town}}, Co. {{county}}, trading as {{business}}. The candles are sold through craft shops and online. {{p1_first}} has prepared the cost and sales information below for the coming year and wants to know how many candles must be sold to cover all costs.",
      "Fixed costs include rent of the workshop, insurance, website hosting and repayments on a small loan from the credit union. Variable costs include wax, wicks, fragrance oils, glass jars and packaging. {{p1_first}} has received orders from three new gift shops and is confident of reaching the forecast output.",
      "{{p2}}, a friend who runs a gift shop, warns that a large retailer has started selling cheaper scented candles. {{p2_first}} thinks {{p1_first}} may have to reduce the selling price to keep customers.",
    ],
    questions: [
      { text: "Distinguish between fixed costs and variable costs, giving two examples of each for {{business}}.", answer: "Fixed costs stay the same regardless of output – rent, insurance, website hosting, loan repayments.\nVariable costs change with output – wax, wicks, fragrance oils, jars, packaging.", difficulty: "Easy" },
      { text: "Outline two limitations of break-even analysis for {{p1_first}}.", answer: "Assumes all output is sold; assumes the selling price and variable cost per unit stay constant (bulk discounts ignored); fixed costs may change (e.g. a new workshop); only as accurate as the forecasts; ignores competitors and demand.", difficulty: "Medium", levels: LC },
      { text: "Suggest two ways {{p1_first}} could reduce the break-even point.", answer: "Increase the selling price (higher contribution); reduce variable costs, e.g. buy wax in bulk; reduce fixed costs, e.g. cheaper premises or insurance. (Any change that raises contribution or lowers fixed costs.)", difficulty: "Medium" },
    ],
  },
  {
    id: "be-surf-school",
    topic: "break-even",
    keywords: ["surf", "tourism", "sport", "lessons", "sligo", "beach", "outdoor", "adventure"],
    businessType: "Surf school",
    businessNames: ["Atlantic Edge Surf School", "{{town}} Surf Academy", "{{p1_surname}} Surf Co."],
    title: "Catching the break-even wave",
    people: 2,
    counties: ["Sligo", "Donegal", "Clare", "Kerry", "Mayo", "Waterford"],
    engineParams: { unit: "lessons", priceMin: 30, priceMax: 60 },
    paragraphs: [
      "{{p1}} and {{p2}} run {{business}} from a beach near {{town}}, Co. {{county}}. They provide group surf lessons to tourists, schools and stag and hen parties. They are preparing their plan for next season and have estimated the costs and forecast number of lessons below.",
      "Fixed costs include the lease of the surf hut, public liability insurance, wetsuits and boards, and marketing. Variable costs per lesson include instructor wages, wetsuit cleaning and a booking-website commission. Most bookings come between May and September, and bad weather can cause cancellations.",
      "A new surf school has opened on the same beach, offering lessons at a lower price. {{p2_first}} wants to match their price, while {{p1_first}} believes the school should compete on safety and quality instead.",
    ],
    questions: [
      { text: "Explain why public liability insurance is essential for {{business}}.", answer: "Public liability insurance covers claims from members of the public (e.g. a customer injured during a lesson) caused by the business's negligence. In a risky outdoor activity, one claim could otherwise close the business.", difficulty: "Medium" },
      { text: "Outline two non-price ways {{business}} could compete with the new surf school.", answer: "Promote safety record and qualified instructors; better customer service / reviews; packages (e.g. school tours, multi-lesson discounts, accommodation partners); strong social media presence; loyalty scheme.", difficulty: "Medium" },
      { text: "Explain how the seasonal nature of the business affects the reliability of the break-even forecast.", answer: "Lessons are concentrated in May–September and weather cancellations are common, so forecast output may not be reached; fixed costs must be paid all year; a poor summer could mean sales fall below the break-even point.", difficulty: "Hard", levels: LC },
    ],
  },
  // ------------------------------------------------------------------ Cash flow (engine)
  {
    id: "cf-glamping",
    topic: "cash-flow",
    keywords: ["glamping", "tourism", "kerry", "accommodation", "holiday", "pods"],
    businessType: "Glamping site",
    businessNames: ["{{p1_surname}}'s Glamping", "Starlight Pods {{town}}", "Ring of Pods"],
    title: "Cash flow at the glamping site",
    people: 2,
    counties: ["Kerry", "Cork", "Mayo", "Donegal", "Clare"],
    engineParams: { equipment: "two new glamping pods", grantLabel: "Fáilte Ireland grant" },
    paragraphs: [
      "{{p1}} and {{p2}} run {{business}}, a glamping site with eight wooden pods on their farm near {{town}}, Co. {{county}}. They have prepared the cash flow forecast below for the next four months, starting in {{cf_first_month}}. They plan to buy {{cf_equipment}} for {{cf_equip}} in {{cf_equip_month}}, paying in full from their business account.",
      "Receipts come from bookings and a once-off {{cf_grant_label}} of {{cf_grant}} expected in {{cf_grant_month}}. Payments include buying food hampers and supplies for guests, wages for two part-time cleaners, and overheads such as electricity and insurance. The business starts the period with {{cf_opening}} in the bank.",
      "{{p2_first}} is worried that paying for the pods in one lump sum will leave the business short of cash, and has suggested speaking to the bank manager before the season starts.",
    ],
    questions: [
      { text: "Outline two reasons why the bank manager would want to see this cash flow forecast.", answer: "To check the business can afford repayments; to see when and how much finance (overdraft/loan) is needed; to judge whether the owners plan carefully; to assess risk before lending.", difficulty: "Medium", levels: LC },
    ],
  },
  {
    id: "cf-bike-repair",
    topic: "cash-flow",
    keywords: ["bike", "bicycle", "cycling", "repair", "dublin", "shop", "e-bike"],
    businessType: "Bicycle repair shop",
    businessNames: ["Spoke & Chain {{town}}", "{{p1_surname}} Cycles", "Pedal Power Repairs"],
    title: "Cash flow at the bike shop",
    people: 2,
    counties: ["Dublin", "Galway", "Cork", "Limerick", "Kildare"],
    engineParams: { equipment: "an e-bike diagnostic workstation", grantLabel: "LEO grant" },
    paragraphs: [
      "{{p1}} owns {{business}}, a bicycle sales and repair shop in {{town}}, Co. {{county}}. Business has grown quickly as more people cycle to work under the Cycle to Work scheme and buy e-bikes. {{p1_first}} has prepared the cash flow forecast below for {{cf_first_month}} to {{cf_last_month}}.",
      "{{p1_first}} plans to buy {{cf_equipment}} for {{cf_equip}} in {{cf_equip_month}} so the shop can repair e-bikes, which customers currently have to send to Dublin. A {{cf_grant_label}} of {{cf_grant}} is expected in {{cf_grant_month}}. The shop has {{cf_opening}} in the bank at the start of {{cf_first_month}}.",
      "{{p2}}, the shop's accountant, has noticed that several companies using the Cycle to Work scheme pay their invoices late, and has advised {{p1_first}} to review how the shop collects money from customers.",
    ],
    questions: [
      { text: "Explain two ways {{business}} could improve the collection of money owed by customers (debtors).", answer: "Offer a discount for prompt payment; shorten credit terms; send reminders / statements promptly; charge interest on overdue accounts; require deposits; use factoring/invoice discounting.", difficulty: "Medium" },
    ],
  },
  // ------------------------------------------------------------------ Ratios (engine)
  {
    id: "rt-furniture",
    topic: "ratios",
    keywords: ["furniture", "manufacturing", "wood", "mayo", "company", "ltd"],
    businessType: "Furniture manufacturer",
    businessNames: ["{{town}} Furniture Ltd", "{{p1_surname}} Woodcraft Ltd", "Oakline Interiors Ltd"],
    title: "Reading the accounts of a furniture company",
    people: 2,
    counties: ["Mayo", "Longford", "Roscommon", "Cavan", "Monaghan"],
    engineParams: { scale: 1 },
    paragraphs: [
      "{{business}} manufactures solid-wood kitchen and bedroom furniture in {{town}}, Co. {{county}}. The company was founded by {{p1}} and now employs 22 people. The extracts below come from the company's final accounts for {{rt_y1}} and {{rt_y2}}.",
      "During {{rt_y2}} the company won a contract to supply a hotel group, invested in new machinery and took on extra staff. Timber prices rose sharply during the year. Managing director {{p1_first}} believes the company is in a strong position, but the financial controller, {{p2}}, is concerned about cash.",
      "The company wants to expand into the UK market and has applied to its bank for a loan of {{rt_loan}}. The bank manager has asked for an analysis of the company's profitability, liquidity and gearing before making a decision.",
    ],
    questions: [
      { text: "Explain why each of the following stakeholders would be interested in {{business}}'s ratios: (i) the bank, (ii) the employees.", answer: "(i) Bank – to judge whether the company can repay a loan of {{rt_loan}} (liquidity, gearing, profitability).\n(ii) Employees – job security and whether the company can afford pay increases.", difficulty: "Easy" },
    ],
  },
  // ------------------------------------------------------------------ Sources of finance
  {
    id: "fin-dairy",
    topic: "sources-of-finance",
    keywords: ["dairy", "farm", "cheese", "yoghurt", "tipperary", "food", "expansion"],
    businessType: "Farmhouse dairy producer",
    businessNames: ["{{p1_surname}} Farmhouse Dairy Ltd", "{{town}} Creamery Ltd", "Glen Meadow Dairy Ltd"],
    title: "Financing the farmhouse dairy expansion",
    people: 2,
    counties: ["Tipperary", "Cork", "Limerick", "Waterford", "Cavan"],
    figures: { building: { min: 300000, max: 600000, step: 10000 }, van: { min: 30000, max: 60000, step: 1000 }, stock: { min: 10000, max: 30000, step: 1000 } },
    paragraphs: [
      "{{business}} is a family company near {{town}}, Co. {{county}}, run by {{p1}}. It makes farmhouse cheese and yoghurt that are sold in supermarkets across Ireland. Demand is growing, and the company plans to expand.",
      "The expansion requires three things: a new production building costing {{building}}; a refrigerated delivery van costing {{van}}; and an extra {{stock}} of milk, cultures and packaging each month to meet bigger supermarket orders, which the supermarkets will only pay for after 60 days.",
      "{{p1_first}} does not want to give up control of the company to outsiders. {{p2}}, a business adviser from Enterprise Ireland, has suggested that the company look at a mix of short, medium and long-term finance, and explained that matching the source of finance to the purpose is important.",
    ],
    questions: [
      { text: "Recommend a suitable source of finance for each of the three needs, explaining your choice: (i) the building ({{building}}), (ii) the van ({{van}}), (iii) the monthly stock ({{stock}}).", answer: "(i) Long-term: e.g. long-term loan/mortgage, Enterprise Ireland grant, retained earnings, debenture – building lasts many years. (Equity would reduce {{p1_first}}'s control.)\n(ii) Medium-term: leasing, hire purchase or term loan – van lasts 3–5 years.\n(iii) Short-term: bank overdraft, trade credit from suppliers, invoice discounting/factoring to cover the 60-day wait.", difficulty: "Medium" },
      { text: "Explain the term ‘trade credit’ and outline one advantage and one disadvantage for {{business}}.", answer: "Trade credit: buying goods now and paying the supplier later (e.g. 30–60 days).\nAdvantage: interest-free; matches the 60-day wait for supermarket payments.\nDisadvantage: loses cash discounts; late payment damages supplier relationships/credit rating.", difficulty: "Easy" },
      { text: "Distinguish between leasing and hire purchase as ways to finance the delivery van.", answer: "Leasing: renting the van; never owned; repairs often included; payments are a tax-deductible expense.\nHire purchase: pay deposit + instalments with interest; ownership passes after the final payment; more expensive overall.", difficulty: "Medium" },
      { text: "Explain why {{p1_first}} may be reluctant to raise finance by selling shares to outside investors.", answer: "Selling equity means giving up part ownership and control (voting rights); profits shared as dividends; possible disagreements with new shareholders about the company's direction.", difficulty: "Medium" },
      { text: "Outline the factors {{business}} should consider when choosing a source of finance.", answer: "Purpose and time period (matching); cost (interest, fees); control (equity vs debt); security/collateral required; risk and ability to repay (gearing); amount needed; tax implications.", difficulty: "Hard", levels: LC },
    ],
  },
  // ------------------------------------------------------------------ Management skills
  {
    id: "mgmt-hotel",
    topic: "management-skills",
    keywords: ["hotel", "tourism", "hospitality", "staff", "waterford", "manager", "leadership"],
    businessType: "Hotel",
    businessNames: ["The {{town}} Harbour Hotel", "{{p1_surname}}'s Hotel & Spa", "The Riverside Hotel"],
    title: "A new manager at the hotel",
    people: 3,
    counties: ["Waterford", "Kerry", "Galway", "Wicklow", "Clare"],
    figures: { staffno: { min: 35, max: 90, step: 5, kind: "int" }, turnover: { min: 20, max: 45, step: 5, kind: "pct" } },
    paragraphs: [
      "{{p1}} has just been appointed general manager of {{business}} in {{town}}, Co. {{county}}, which employs {{staffno}} staff. The previous manager made every decision personally, rarely explained them to staff and was quick to criticise. Staff turnover last year was {{turnover}}, and online reviews mention ‘unhappy staff’ and slow service.",
      "In the first month {{p1_first}} held meetings with every department and asked staff for their ideas. {{p1_first}} learned that kitchen staff felt nobody listened to them, and that housekeeping staff had not had a pay review in three years. {{p1_first}} set up a staff suggestion scheme and started a weekly ‘team of the week’ award.",
      "Not all managers agree with the new approach. {{p2}}, the restaurant manager, believes staff ‘need to be watched all the time or they will do as little as possible’. Meanwhile {{p3}}, a talented receptionist, has asked for more responsibility and is considering leaving to work for a competitor.",
    ],
    questions: [
      { text: "Identify the leadership styles of the previous manager and of {{p1_first}}. Explain one advantage of {{p1_first}}'s style.", answer: "Previous manager: autocratic – made all decisions alone, did not explain or consult.\n{{p1_first}}: democratic – consults staff, holds meetings, suggestion scheme.\nAdvantage: staff feel valued and motivated; better ideas; lower staff turnover.", difficulty: "Easy" },
      { text: "Explain McGregor's Theory X and Theory Y. Which theory does {{p2_first}} hold? Justify your answer.", answer: "Theory X: workers are lazy, avoid responsibility and must be controlled/threatened.\nTheory Y: workers enjoy work, want responsibility and are self-motivated.\n{{p2_first}} holds Theory X – believes staff ‘need to be watched all the time’.", difficulty: "Medium" },
      { text: "Using Maslow's hierarchy of needs, explain how {{p1_first}} could motivate the hotel's staff.", answer: "Physiological – fair pay review for housekeeping; Safety – secure contracts, safe workplace; Social – team events, ‘team of the week’; Esteem – recognition, awards, listening to ideas; Self-actualisation – promotion, training, responsibility (e.g. for {{p3_first}}). Each level explained and applied.", difficulty: "Hard" },
      { text: "Outline the importance of good communication in {{business}}, and identify two barriers to communication evident in the scenario.", answer: "Importance: staff understand decisions; better customer service; fewer mistakes; higher morale.\nBarriers: manager did not explain decisions (one-way communication); staff felt nobody listened (no feedback); poor relationships/attitude; departments working separately.", difficulty: "Medium" },
      { text: "Explain ‘delegation’ and discuss how delegation could help {{p1_first}} keep {{p3_first}}.", answer: "Delegation: a manager gives authority to a subordinate to carry out tasks while keeping overall responsibility.\nGiving {{p3_first}} responsibility (e.g. managing online reviews or training new receptionists) gives esteem/self-actualisation, develops skills and frees {{p1_first}}'s time, making {{p3_first}} less likely to leave.", difficulty: "Hard", levels: LC },
    ],
  },
  // ------------------------------------------------------------------ HRM
  {
    id: "hrm-tech",
    topic: "hrm",
    keywords: ["tech", "software", "it", "computer", "athlone", "recruitment", "app", "digital"],
    businessType: "Software company",
    businessNames: ["{{town}} Digital Ltd", "Cloudbridge Software Ltd", "{{p1_surname}} Apps Ltd"],
    title: "Growing the team at a software company",
    people: 3,
    counties: ["Westmeath", "Galway", "Limerick", "Cork", "Louth"],
    figures: { hires: { min: 8, max: 20, step: 1, kind: "int" }, salary: { min: 38000, max: 55000, step: 1000 }, bonus: { min: 5, max: 15, step: 1, kind: "pct" } },
    paragraphs: [
      "{{business}}, based in {{town}}, Co. {{county}}, develops booking apps for hotels and gyms. It has won a large contract and HR manager {{p1}} must recruit {{hires}} new software developers in the next six months. Starting salaries are about {{salary}}, but larger multinationals in the area offer more.",
      "{{p1_first}} has drawn up a job description and person specification. Some positions will be advertised internally, while others will be advertised on LinkedIn, through a recruitment agency and at college careers fairs. Shortlisted candidates will complete a coding test and an interview with a panel.",
      "To keep staff, {{p1_first}} is considering a bonus of {{bonus}} of salary linked to team targets, flexible and hybrid working, and a training budget for each developer. {{p2}}, a senior developer, has suggested introducing yearly performance appraisals, but {{p3}} worries that appraisals ‘only lead to arguments’.",
    ],
    questions: [
      { text: "Distinguish between a job description and a person specification.", answer: "Job description: details of the job itself – title, duties, responsibilities, pay, location, who the person reports to.\nPerson specification: the qualities of the ideal candidate – qualifications, skills, experience, personal qualities.", difficulty: "Easy" },
      { text: "Outline one advantage and one disadvantage of internal recruitment for {{business}}.", answer: "Advantage: cheaper and quicker; candidate already knows the business; motivates staff (promotion prospects).\nDisadvantage: limited pool; no new ideas; creates another vacancy; possible resentment among colleagues not chosen.", difficulty: "Medium" },
      { text: "Explain the term ‘selection’ and describe two selection methods {{business}} is using.", answer: "Selection: choosing the most suitable candidate from those who applied.\nMethods: coding (aptitude/skills) test – checks actual ability; panel interview – assesses communication, attitude and fit; also CVs/application forms and references.", difficulty: "Medium" },
      { text: "Evaluate the financial and non-financial rewards {{p1_first}} is considering.", answer: "Financial: {{bonus}} team bonus – motivates, links pay to performance, encourages teamwork; may cause tension if targets missed.\nNon-financial: flexible/hybrid working – work-life balance, attracts talent; training budget – develops skills, career progression.\nJudgement: e.g. a combination is needed to compete with multinationals paying more.", difficulty: "Hard" },
      { text: "Outline the benefits of performance appraisal, and respond to {{p3_first}}'s concern.", answer: "Benefits: identifies training needs; gives feedback and recognition; sets targets; basis for promotion/pay decisions; improves communication.\nResponse: if run fairly – two-way, based on agreed targets, managers trained – appraisals reduce conflict rather than cause it.", difficulty: "Hard", levels: LC },
    ],
  },
  // ------------------------------------------------------------------ Industrial relations
  {
    id: "ir-meat-plant",
    topic: "industrial-relations",
    keywords: ["factory", "union", "strike", "dispute", "meath", "food processing", "workers", "pay"],
    businessType: "Food-processing plant",
    businessNames: ["{{town}} Foods Ltd", "Boyne Valley Meats Ltd", "{{p1_surname}} Food Processors Ltd"],
    title: "Dispute at the food-processing plant",
    people: 3,
    counties: ["Meath", "Cavan", "Monaghan", "Kildare", "Offaly"],
    figures: { workers: { min: 120, max: 400, step: 10, kind: "int" }, claim: { min: 6, max: 12, step: 1, kind: "pct" }, offer: { min: 2, max: 4, step: 1, kind: "pct" } },
    paragraphs: [
      "{{business}} employs {{workers}} people at its plant in {{town}}, Co. {{county}}. Most production workers are members of a trade union. The union, led locally by shop steward {{p1}}, has submitted a claim for a {{claim}} pay increase, pointing to the rising cost of living and record company profits.",
      "Management, led by HR director {{p2}}, offered {{offer}} and said that any higher increase would have to be linked to new work practices, including a change to shift patterns. Talks broke down. Some workers began refusing all overtime, and the union is now preparing to hold a secret ballot on strike action.",
      "Supermarket customers have warned the company that they will switch suppliers if deliveries are disrupted. Both sides have been invited to attend the Workplace Relations Commission. {{p3}}, a newly hired worker who is not a union member, is unsure whether to pass a picket if a strike goes ahead.",
    ],
    questions: [
      { text: "Explain the role of a shop steward such as {{p1}}.", answer: "Elected by union members in the workplace; represents members in dealings with management; recruits members; passes information between the union and members; negotiates on local issues; helps members with grievances.", difficulty: "Easy" },
      { text: "Identify the type of industrial action already taken, and describe one other type of industrial action the union could take.", answer: "Already taken: overtime ban (refusing all overtime).\nOther: official strike (after a secret ballot and one week's notice); work-to-rule; go-slow; token stoppage; all-out strike.", difficulty: "Medium" },
      { text: "Outline the conditions under the Industrial Relations Act 1990 that the union must meet for the strike to be official and legal.", answer: "Must be a legitimate trade dispute (pay is one); a secret ballot of members must be held and a majority must vote in favour; at least one week's notice must be given to the employer; picketing must be peaceful and at the employer's place of work.", difficulty: "Medium" },
      { text: "Describe how the Workplace Relations Commission (WRC) and the Labour Court could help to resolve this dispute.", answer: "WRC: conciliation service – a conciliation officer chairs talks and helps both sides reach their own agreement.\nLabour Court: if conciliation fails, investigates the dispute, hears both sides and issues a recommendation (usually not legally binding, but carries great weight). ‘Court of last resort’.", difficulty: "Hard" },
      { text: "Discuss the impact of a strike on {{business}}, its employees and its customers.", answer: "Business: lost production and profits, lost supermarket contracts, damaged reputation.\nEmployees: lost wages, stress, possible job losses if customers switch.\nCustomers: supply disruption; may switch suppliers.\nReasoned discussion required.", difficulty: "Hard", levels: LC },
    ],
  },
  // ------------------------------------------------------------------ Ethics & CSR
  {
    id: "csr-fashion",
    topic: "ethics-csr",
    keywords: ["fashion", "clothes", "retail", "clothing", "louth", "supply chain", "sustainable"],
    businessType: "Fashion retailer",
    businessNames: ["{{p1_surname}} & Co. Fashion Ltd", "Thread Ireland Ltd", "{{town}} Style Ltd"],
    title: "Ethical questions at a fashion retailer",
    people: 3,
    counties: ["Louth", "Dublin", "Cork", "Galway", "Kildare"],
    figures: { shops: { min: 6, max: 25, step: 1, kind: "int" }, saving: { min: 8, max: 20, step: 1, kind: "pct" } },
    paragraphs: [
      "{{business}} is an Irish fashion retailer with {{shops}} shops, headquartered in {{town}}, Co. {{county}}. Its clothes are made by suppliers in several countries. Chief executive {{p1}} has been offered a new supplier that would cut clothing costs by {{saving}}.",
      "A journalist has contacted the company claiming that the new supplier's factory pays workers below the legal minimum wage and has poor fire safety. Buyer {{p2}} says the claims are ‘just rumours’ and the saving is too good to turn down. At the same time, {{p3}}, a store manager, has discovered that unsold clothes are being sent to landfill rather than donated or recycled.",
      "{{p1_first}} is preparing a corporate social responsibility (CSR) report for the company's website and wants to introduce a code of ethics for all staff and suppliers.",
    ],
    questions: [
      { text: "Explain the term ‘business ethics’ and identify the ethical dilemma facing {{p1_first}}.", answer: "Business ethics: the moral principles that guide how a business behaves – acting honestly and fairly.\nDilemma: choose the cheaper supplier (cut costs by {{saving}}, more profit) versus the risk of exploiting workers and unsafe conditions.", difficulty: "Easy" },
      { text: "Outline what should be included in a code of ethics for {{business}}.", answer: "Commitment to honesty and fairness; treatment of employees and supplier workers (pay, safety, no child labour); environmental standards (waste, recycling); relations with customers (honest advertising); procedures for reporting wrongdoing (whistleblowing) and penalties for breaches.", difficulty: "Medium" },
      { text: "Explain the social responsibility {{business}} has to two stakeholder groups.", answer: "e.g. Employees – fair pay, safe conditions, training; Customers – quality, honest information; Suppliers' workers – fair wages, safe factories; Community/environment – reduce landfill waste, recycle/donate; Investors – honest reporting.", difficulty: "Medium" },
      { text: "Evaluate the costs and benefits to {{business}} of acting in a socially responsible way.", answer: "Costs: higher supply costs (losing the {{saving}} saving); cost of audits and recycling schemes; possibly higher prices.\nBenefits: protects reputation/brand; attracts ethical consumers and staff; avoids bad publicity and legal problems; investors prefer responsible firms.\nOverall judgement required.", difficulty: "Hard" },
      { text: "Suggest how {{business}} could deal with unsold clothes in an environmentally responsible way.", answer: "Donate to charity shops; partner with textile recyclers; discount sales/outlets; ‘take-back’ scheme for customers; reduce over-ordering with better stock control; upcycling collections.", difficulty: "Medium", levels: ["JC", "LCO"] },
      { text: "Discuss the role of a whistleblower and the protection available to {{p3_first}} if {{p3_first}} reported wrongdoing.", answer: "A whistleblower reports wrongdoing inside an organisation. The Protected Disclosures Act 2014 (amended 2022) protects workers in Ireland who report wrongdoing from dismissal or penalisation.", difficulty: "Hard", levels: HL },
    ],
  },
  // ------------------------------------------------------------------ Consumer rights
  {
    id: "cons-laptop",
    topic: "consumer-rights",
    keywords: ["laptop", "electronics", "shop", "faulty", "refund", "navan", "consumer", "technology"],
    businessType: "Electronics retailer",
    businessNames: ["{{town}} Electronics", "TechZone {{town}}", "{{p2_surname}} Computers"],
    title: "The faulty laptop",
    people: 3,
    figures: { price: { min: 600, max: 1500, step: 50 }, days: { min: 10, max: 25, step: 1, kind: "int" } },
    paragraphs: [
      "{{p1}}, a college student from {{town}}, Co. {{county}}, bought a new laptop for {{price}} from {{business}}, a local electronics shop owned by {{p2}}. After {{days}} days the laptop's screen began to flicker and it shut down without warning. {{p1_first}} returned to the shop with the laptop and the receipt.",
      "The shop assistant, {{p3}}, told {{p1_first}} that the shop ‘does not give refunds’, pointing to a sign beside the till, and said {{p1_first}} would have to contact the manufacturer directly. {{p3_first}} offered a credit note instead.",
      "{{p1_first}} has decided to write a letter of complaint to {{p2_first}}. If the matter is not resolved, {{p1_first}} intends to look for help from the Competition and Consumer Protection Commission (CCPC) and may use the Small Claims procedure.",
    ],
    questions: [
      { text: "Under the Consumer Rights Act 2022, explain two rights {{p1_first}} has in relation to the laptop.", answer: "Any two: goods must be of satisfactory/merchantable quality; fit for purpose; as described; match any sample. Also the short-term right to reject faulty goods within 30 days for a full refund.", difficulty: "Easy" },
      { text: "Was the shop assistant correct to say the shop ‘does not give refunds’ and that {{p1_first}} must contact the manufacturer? Explain.", answer: "No. The consumer's contract is with the retailer, so the shop must deal with the complaint. Signs such as ‘No refunds’ cannot remove statutory rights. As the fault appeared within {{days}} days (within 30 days), {{p1_first}} can reject the laptop and get a full refund of {{price}}; {{p1_first}} does not have to accept a credit note.", difficulty: "Medium" },
      { text: "Outline four points {{p1_first}} should include in a letter of complaint to {{business}}.", answer: "Details of the purchase (date, model, price {{price}}, receipt); description of the fault and when it appeared; reference to rights under the Consumer Rights Act 2022; the remedy sought (refund) and a deadline for response; polite, factual tone; copy of receipt enclosed (keep the original).", difficulty: "Medium" },
      { text: "Explain the role of the CCPC in protecting consumers.", answer: "Enforces consumer and competition law; informs consumers of their rights (website, helpline); investigates and can prosecute businesses breaking the law; issues fines/compliance notices; promotes competition.", difficulty: "Medium" },
      { text: "Describe the Small Claims procedure and assess whether it is suitable for {{p1_first}}.", answer: "Run through the District Court office; for claims up to €2,000; €25 fee; no solicitor needed; online application; the registrar tries to settle, otherwise a District Court judge decides.\nSuitable: {{price}} is under €2,000; cheap and quick for a student.", difficulty: "Hard", levels: LC },
    ],
  },
  // ------------------------------------------------------------------ Insurance (engine)
  {
    id: "ins-restaurant-fire",
    topic: "insurance",
    keywords: ["restaurant", "fire", "insurance", "clare", "food", "kitchen", "claim"],
    businessType: "Restaurant",
    businessNames: ["The {{town}} Kitchen", "{{p1_surname}}'s Bistro", "Salt & Stone Restaurant"],
    title: "Fire at the restaurant",
    people: 2,
    counties: ["Clare", "Galway", "Kerry", "Cork", "Sligo"],
    engineParams: { asset: "premises and contents" },
    paragraphs: [
      "{{p1}} owns {{business}}, a busy restaurant in {{town}}, Co. {{county}}. Last month a fire started in the kitchen extractor fan and caused damage of {{ac_loss}}. When {{p1_first}} made a claim, the insurance assessor discovered that the premises and contents were insured for only {{ac_insured}}, although their actual value is {{ac_actual}}.",
      "{{p1_first}} had taken out the policy through a broker several years ago and had not updated it since buying new kitchen equipment and renovating the dining room. The assessor also found that the fire was caused by a faulty fan installed by an electrical contractor.",
      "{{p1_first}} is now reviewing all of the restaurant's insurance, including cover for staff injuries and for customers who might become ill from food. {{p2}}, the restaurant's accountant, has suggested looking for ways to reduce the premium.",
    ],
    questions: [
      { text: "Explain the principle of subrogation and how it applies to this claim.", answer: "Subrogation: once the insurer has compensated the insured, it takes over the insured's right to recover the loss from a third party who caused it.\nHere: the insurer can sue the electrical contractor who installed the faulty fan.", difficulty: "Medium", levels: LC },
      { text: "Explain the principle of utmost good faith. How might it affect {{p1_first}}'s policy?", answer: "The insured must disclose all material facts truthfully on the proposal form. Failing to tell the insurer about the renovation/new equipment (or any material fact) could allow the insurer to reduce or refuse a claim or cancel the policy.", difficulty: "Medium" },
      { text: "Identify two other types of insurance {{business}} should have, and explain why.", answer: "Employer's liability – covers claims from staff injured at work.\nProduct liability / public liability – covers customers who become ill from food or are injured on the premises.\nAlso: PRSI (compulsory), motor, fidelity guarantee (staff theft of cash).", difficulty: "Easy" },
      { text: "Suggest two ways {{business}} could reduce its insurance premium.", answer: "Improve risk management – fire extinguishers, sprinklers, regular servicing of fans; staff training; higher voluntary excess; shop around / use a broker; no-claims bonus; security systems/alarms.", difficulty: "Medium" },
    ],
  },
  // ------------------------------------------------------------------ Business organisations
  {
    id: "org-bakery",
    topic: "business-organisations",
    keywords: ["bakery", "bread", "cake", "offaly", "sole trader", "partnership", "company", "food"],
    businessType: "Bakery",
    businessNames: ["{{p1_surname}}'s Bakery", "The {{town}} Bakehouse", "Rise & Shine Bakery"],
    title: "From sole trader to limited company",
    people: 3,
    counties: ["Offaly", "Laois", "Westmeath", "Longford", "Roscommon"],
    figures: { debt: { min: 40000, max: 120000, step: 5000 }, investment: { min: 50000, max: 150000, step: 5000 } },
    paragraphs: [
      "{{p1}} has run {{business}} in {{town}}, Co. {{county}} as a sole trader for eight years. The bakery supplies bread and cakes to local shops and cafés. {{p1_first}} enjoys being in full control, but works very long hours and worries about unlimited liability, especially after a competitor in the next town closed owing {{debt}} and lost the family home.",
      "{{p2}}, an experienced pastry chef, has offered to invest {{investment}} and become a partner. {{p1_first}}'s solicitor has advised drawing up a deed of partnership if they go ahead.",
      "Alternatively, {{p1_first}}'s accountant {{p3}} has suggested forming a private limited company. {{p2_first}} would become a shareholder, and the business would need to be registered with the Companies Registration Office and file annual returns.",
    ],
    questions: [
      { text: "Explain the term ‘unlimited liability’ using the example in the scenario.", answer: "The owner is personally responsible for all the business's debts, so personal assets (e.g. the family home) can be taken to pay them – as happened to the competitor who closed owing {{debt}}.", difficulty: "Easy" },
      { text: "Outline two advantages and two disadvantages of operating as a sole trader for {{p1_first}}.", answer: "Advantages: full control and quick decisions; keeps all profits; few legal formalities; privacy of accounts.\nDisadvantages: unlimited liability; long hours / no one to share workload; limited capital to expand; business may not continue if the owner is ill.", difficulty: "Medium" },
      { text: "Outline four items that should be included in a deed of partnership between {{p1_first}} and {{p2_first}}.", answer: "Capital invested by each partner (e.g. {{investment}} by {{p2_first}}); how profits and losses are shared; duties/roles of each partner; salaries/drawings; procedures for admitting new partners or a partner leaving; how disputes are resolved; procedure for dissolving the partnership.", difficulty: "Medium" },
      { text: "Explain two benefits to {{p1_first}} of forming a private limited company instead of a partnership.", answer: "Limited liability – owners can only lose what they invested, not personal assets; separate legal entity – company can own property, sue and be sued; continuity of existence; easier to raise capital by selling shares (1–149 shareholders); possibly lower tax (corporation tax rate).", difficulty: "Hard" },
      { text: "Recommend, with reasons, the most suitable form of business for {{business}}.", answer: "Credit any reasoned recommendation, e.g. private limited company: limited liability protects {{p1_first}}'s home, brings in {{p2_first}}'s {{investment}} as share capital, continuity, credibility with larger customers. Must weigh costs/formalities (CRO registration, annual returns, less privacy).", difficulty: "Hard", levels: LC },
    ],
  },
  // ------------------------------------------------------------------ Globalisation & EU
  {
    id: "glob-mushrooms",
    topic: "globalisation-eu",
    keywords: ["mushroom", "export", "monaghan", "agriculture", "eu", "brexit", "uk", "trade", "food"],
    businessType: "Mushroom grower and exporter",
    businessNames: ["{{county}} Mushrooms Ltd", "{{p1_surname}} Fresh Produce Ltd", "Emerald Mushrooms Ltd"],
    title: "Exporting after Brexit",
    people: 2,
    counties: ["Monaghan", "Cavan", "Louth", "Donegal"],
    figures: { ukpct: { min: 55, max: 80, step: 5, kind: "pct" }, exports: { min: 2000000, max: 8000000, step: 250000 } },
    paragraphs: [
      "{{business}} grows fresh mushrooms near {{town}}, Co. {{county}}, and exports produce worth {{exports}} a year. Around {{ukpct}} of its sales go to UK supermarkets. Since Brexit, each lorry to Britain needs customs and health documentation, deliveries are slower and costs have risen.",
      "Managing director {{p1}} wants to reduce the company's dependence on the UK by selling to supermarkets in France and Germany, taking advantage of the EU Single Market. The company has contacted Enterprise Ireland for help in finding customers in continental Europe.",
      "{{p2}}, the sales manager, notes that a large transnational food company has offered to buy {{business}}. {{p2_first}} also suggests the company could develop a branded range of ready-to-cook mushroom dishes for global markets.",
    ],
    questions: [
      { text: "Explain the term ‘globalisation’ and outline one way it has affected {{business}}.", answer: "Globalisation: the growth of trade and business links so the world operates as one market.\nEffect: access to international customers (UK, EU); exposure to international competition; trade agreements/Brexit affecting costs; interest from a transnational buyer.", difficulty: "Easy" },
      { text: "Outline the effects of Brexit on {{business}}.", answer: "Customs and health documentation for each lorry; slower deliveries (fresh produce at risk); higher costs; currency risk (sterling); possible loss of competitiveness in UK; need to find new markets (EU).", difficulty: "Medium" },
      { text: "Explain how the EU Single Market benefits {{business}} as it expands into France and Germany.", answer: "Free movement of goods – no tariffs, quotas or customs checks; common standards; a market of about 450 million consumers; trade in euro removes exchange-rate risk and costs; easier price comparison.", difficulty: "Medium" },
      { text: "Describe two ways Enterprise Ireland could help {{business}} to export.", answer: "Overseas offices with market research and introductions to buyers; trade missions and trade fairs; financial supports/grants for market development; training and mentoring; advice on standards and documentation.", difficulty: "Medium" },
      { text: "Discuss the advantages and disadvantages for {{business}} of selling a standardised global brand of mushroom dishes.", answer: "Global marketing (standardised mix): economies of scale in production and advertising; consistent brand image; lower costs.\nDisadvantages: different tastes and cultures, languages, regulations and labelling; may need an adapted marketing mix. Reasoned conclusion.", difficulty: "Hard", levels: LC },
      { text: "Evaluate the impact on the local community if {{business}} were bought by a transnational company.", answer: "Positives: investment, possible expansion and jobs, access to global markets and expertise.\nNegatives: decisions made abroad; profits repatriated; risk the plant is closed or moved to a cheaper location; loss of Irish ownership. Evaluation required.", difficulty: "Hard", levels: HL },
    ],
  },
  // ------------------------------------------------------------------ Business plans
  {
    id: "plan-eco-glamping",
    topic: "business-plans",
    keywords: ["business plan", "tourism", "eco", "leitrim", "start-up", "loan", "bank", "cabins", "greenway"],
    businessType: "Eco-tourism start-up",
    businessNames: ["Shannon Eco Cabins", "{{p1_surname}} Eco Escapes", "{{town}} Greenway Lodges"],
    title: "Writing the business plan",
    people: 3,
    counties: ["Leitrim", "Roscommon", "Longford", "Cavan", "Sligo"],
    figures: { loan: { min: 60000, max: 150000, step: 5000 }, own: { min: 20000, max: 50000, step: 5000 }, nights: { min: 40, max: 70, step: 5, kind: "pct" } },
    paragraphs: [
      "{{p1}} and {{p2}} plan to open {{business}}, four eco-friendly cabins powered by solar panels beside a greenway near {{town}}, Co. {{county}}. They will invest {{own}} of their own money and need a bank loan of {{loan}}. The bank manager, {{p3}}, has asked them for a detailed business plan.",
      "Their research shows growing numbers of walkers and cyclists using the greenway, but few places to stay nearby. They expect cabins to be occupied on {{nights}} of nights in their first year, rising in later years. They have identified a nearby hotel and an Airbnb as competitors.",
      "{{p1_first}} has written a first draft of the plan. It describes the cabins in detail but has no SWOT analysis and no cash flow forecast. {{p2_first}} believes the plan is only needed ‘to get the loan’ and can be put away afterwards.",
    ],
    questions: [
      { text: "Outline three reasons why {{business}} should prepare a business plan.", answer: "To obtain finance – the bank needs it before approving the {{loan}} loan; to set clear objectives and strategy; to identify strengths, weaknesses and risks in advance; to monitor and control performance (compare actual vs plan); to attract investors/grants (LEO).", difficulty: "Easy" },
      { text: "Describe four sections that should be included in the business plan for {{business}}.", answer: "Executive summary; business details (owners, legal structure, objectives); product/service (eco cabins, USP); market analysis (greenway users, competitors – hotel and Airbnb, occupancy {{nights}}); marketing plan (4Ps); production/operations (solar power, staffing); finance (capital {{own}}, loan {{loan}}, cash flow forecast, projected profit); SWOT.", difficulty: "Medium" },
      { text: "Prepare a SWOT analysis for {{business}}.", answer: "Strengths: eco-friendly USP, location on greenway, owners' investment.\nWeaknesses: new business, no track record, seasonal demand, loan repayments.\nOpportunities: growth in greenway tourism, few places to stay, Fáilte Ireland supports.\nThreats: competitors (hotel, Airbnb), bad weather, economic downturn, rising interest rates.", difficulty: "Medium" },
      { text: "Explain why the bank manager would want to see a cash flow forecast in the plan.", answer: "To see whether the business will have enough cash each month to make loan repayments; to identify when deficits may occur; to judge the owners' planning skills; to assess the risk of lending {{loan}}.", difficulty: "Medium" },
      { text: "Do you agree with {{p2_first}} that the plan can be ‘put away’ once the loan is approved? Explain your view.", answer: "Disagree: the plan is a control tool – actual results should be compared with targets (e.g. {{nights}} occupancy) and corrective action taken; it should be updated as conditions change; it guides decisions and keeps the partners focused on the same goals.", difficulty: "Hard", levels: LC },
    ],
  },
];
