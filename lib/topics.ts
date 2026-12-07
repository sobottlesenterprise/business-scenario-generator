import type { CalcSpec, KeyTerm } from "./types";

export interface Topic {
  id: string;
  name: string;
  unit: string;
  /** Numeric topics get their figures and answers from a calculation engine, never from the AI. */
  engine?: CalcSpec["engine"];
  /** Extra guidance given to the AI about what this topic covers on the Irish syllabus. */
  syllabusNotes: string;
  keyTerms: KeyTerm[];
}

export const TOPICS: Topic[] = [
  // ---------- Unit 1: People in Business ----------
  {
    id: "consumer-rights",
    name: "Consumer Rights",
    unit: "Unit 1 – People in Business",
    syllabusNotes:
      "Consumer Rights Act 2022 (goods must be of merchantable/satisfactory quality, fit for purpose, as described; remedies: repair, replacement, price reduction, refund / right to reject within 30 days), Competition and Consumer Protection Commission (CCPC), Small Claims procedure (claims up to €2,000, €25 fee), Ombudsman, methods of resolving consumer complaints (letter of complaint).",
    keyTerms: [
      { term: "Consumer", definition: "A person who buys goods or services for their own personal use, not for business purposes." },
      { term: "Consumer Rights Act 2022", definition: "Irish law that sets out consumers' rights when buying goods, services and digital content, including the right to repair, replacement, price reduction or refund for faulty goods." },
      { term: "Merchantable quality", definition: "Goods must be of a reasonable standard, taking into account their price, description and durability." },
      { term: "Fit for purpose", definition: "Goods must do the job they were designed for, and any specific purpose the consumer told the seller about." },
      { term: "Short-term right to reject", definition: "Under the Consumer Rights Act 2022 a consumer can reject faulty goods and get a full refund within 30 days of delivery." },
      { term: "CCPC", definition: "The Competition and Consumer Protection Commission – the state body that enforces consumer law, informs consumers of their rights and promotes competition." },
      { term: "Small Claims procedure", definition: "A cheap, quick way to resolve consumer disputes worth up to €2,000 through the District Court office, without needing a solicitor." },
      { term: "Redress", definition: "The remedy a consumer receives to put right a complaint, such as a refund, replacement, repair or credit note." },
    ],
  },
  {
    id: "industrial-relations",
    name: "Industrial Relations",
    unit: "Unit 1 – People in Business",
    syllabusNotes:
      "Industrial Relations Act 1990 (legitimate trade dispute, picketing rules, secret ballot, one week's notice), types of industrial action (official/unofficial strike, all-out strike, work-to-rule, go-slow, overtime ban), Workplace Relations Commission (WRC) – conciliation, mediation, adjudication; Labour Court; trade unions and shop stewards; non-legislative methods (negotiation, conciliation, arbitration).",
    keyTerms: [
      { term: "Industrial relations", definition: "The quality of the relationship between employers (management) and employees (workers), usually represented by trade unions." },
      { term: "Trade union", definition: "An organisation that represents workers and negotiates with employers on pay and working conditions." },
      { term: "Shop steward", definition: "A worker elected by union members in a workplace to represent them in dealings with management." },
      { term: "Legitimate trade dispute", definition: "A dispute between employer and workers about pay, conditions of employment, dismissal or trade union membership, protected by the Industrial Relations Act 1990." },
      { term: "Official strike", definition: "Strike action approved by the trade union after a secret ballot, with at least one week's notice given to the employer." },
      { term: "Work-to-rule", definition: "Industrial action where workers do only the exact duties in their contract and refuse any extra tasks, slowing down production." },
      { term: "Conciliation", definition: "A neutral third party (e.g. a WRC conciliation officer) helps both sides discuss the dispute and reach their own agreement." },
      { term: "Labour Court", definition: "A state body that investigates industrial disputes and issues recommendations; it is the 'court of last resort' in industrial relations." },
      { term: "Workplace Relations Commission (WRC)", definition: "The state body that offers conciliation, mediation and adjudication services and enforces employment law in Ireland." },
    ],
  },
  // ---------- Unit 2: Enterprise ----------
  {
    id: "entrepreneurship",
    name: "Entrepreneurship",
    unit: "Unit 2 – Enterprise",
    syllabusNotes:
      "Characteristics of entrepreneurs (risk-taker, innovative, self-confident, decisive, realistic, resilient), enterprise skills (planning, human relations, risk management, reality perception), intrapreneurship, importance of entrepreneurs to the economy, supports for start-ups (Local Enterprise Office, Enterprise Ireland), barriers to entrepreneurship.",
    keyTerms: [
      { term: "Entrepreneur", definition: "A person who sees an opportunity, takes the initiative and risk to set up a business, and combines resources to make a profit." },
      { term: "Enterprise", definition: "Taking the initiative to turn an idea into a reality, whether in business, the community or at home." },
      { term: "Intrapreneur", definition: "An employee who shows enterprise inside an existing business, e.g. by developing a new product or process." },
      { term: "Risk-taker", definition: "An entrepreneur is willing to risk money, time and reputation, having weighed up the likely costs and rewards." },
      { term: "Innovation", definition: "Turning a new idea into a new or improved product, service or process." },
      { term: "Local Enterprise Office (LEO)", definition: "A state-funded office in each county that gives advice, training, mentoring and grants to small start-ups." },
      { term: "Opportunity cost", definition: "The next best alternative given up when a choice is made, e.g. the salary an entrepreneur gives up to start a business." },
    ],
  },
  // ---------- Unit 3: Managing (1) ----------
  {
    id: "management-skills",
    name: "Management Skills",
    unit: "Unit 3 – Managing (1)",
    syllabusNotes:
      "Management skills: leading (leadership styles – autocratic, democratic, laissez-faire), motivating (Maslow's hierarchy of needs, McGregor's Theory X and Theory Y), communicating (methods, barriers, internal/external, meetings). Management activities: planning, organising, controlling. Delegation.",
    keyTerms: [
      { term: "Leadership", definition: "The ability to influence and direct people to work willingly towards the goals of the business." },
      { term: "Autocratic leader", definition: "A leader who makes all decisions alone, gives orders and does not consult staff." },
      { term: "Democratic leader", definition: "A leader who consults and involves staff in decision-making, while keeping final responsibility." },
      { term: "Laissez-faire leader", definition: "A leader who sets goals and then leaves staff to decide how to achieve them, with little interference." },
      { term: "Motivation", definition: "The willingness of a person to work hard and well to achieve goals." },
      { term: "Maslow's hierarchy of needs", definition: "A theory that people are motivated by five levels of needs – physiological, safety, social, esteem and self-actualisation – satisfied from the bottom up." },
      { term: "Theory X / Theory Y", definition: "McGregor's theory: Theory X managers believe workers are lazy and need control; Theory Y managers believe workers enjoy work and want responsibility." },
      { term: "Delegation", definition: "A manager giving authority to a subordinate to carry out a task, while the manager keeps overall responsibility." },
    ],
  },
  // ---------- Unit 4: Managing (2) ----------
  {
    id: "hrm",
    name: "Human Resource Management",
    unit: "Unit 4 – Managing (2)",
    syllabusNotes:
      "HRM functions: manpower planning, recruitment (internal/external) and selection (application forms, CVs, interviews, aptitude tests), training and development (induction, on-the-job, off-the-job), performance appraisal, rewards (financial – wages, salary, commission, bonus, profit sharing, share options; non-financial – benefits in kind, job enrichment), employer–employee relationship, teams.",
    keyTerms: [
      { term: "Human resource management", definition: "Managing the people in a business – recruiting, training, appraising and rewarding them – so the business achieves its goals." },
      { term: "Manpower planning", definition: "Estimating the number and type of staff a business will need in future and planning how to provide them." },
      { term: "Recruitment", definition: "Attracting suitable candidates to apply for a vacant job, either from inside or outside the business." },
      { term: "Selection", definition: "Choosing the most suitable candidate from those who applied, using interviews, tests and references." },
      { term: "Induction training", definition: "Introducing a new employee to the business, its staff, procedures and health and safety rules." },
      { term: "Performance appraisal", definition: "A formal review of an employee's performance against agreed targets, usually done yearly with their manager." },
      { term: "Benefit in kind", definition: "A non-cash reward given to employees, such as a company car, phone or health insurance." },
      { term: "Job enrichment", definition: "Making a job more interesting by giving the employee more responsibility and a wider range of more challenging tasks." },
    ],
  },
  {
    id: "insurance",
    name: "Insurance",
    unit: "Unit 4 – Managing (2)",
    engine: "averageClause",
    syllabusNotes:
      "Principles of insurance: utmost good faith, insurable interest, indemnity, contribution, subrogation, proximate cause. Average clause (compensation = loss × value insured ÷ actual value). Types of business insurance (property, public liability, employer's liability, product liability, motor, fidelity guarantee, PRSI). Premium, proposal form, claim form, actuary, assessor, broker, excess, no-claims bonus.",
    keyTerms: [
      { term: "Insurance", definition: "A contract where the insured pays a premium to the insurer in return for compensation if a specified loss occurs." },
      { term: "Premium", definition: "The price paid, usually yearly, to the insurance company for insurance cover." },
      { term: "Utmost good faith", definition: "The insured must disclose all material facts truthfully on the proposal form; otherwise the policy can be cancelled." },
      { term: "Insurable interest", definition: "The insured must benefit from the existence of the item and suffer financially from its loss in order to insure it." },
      { term: "Indemnity", definition: "Insurance restores the insured to the same financial position as before the loss – they cannot profit from a claim." },
      { term: "Average clause", definition: "If an item is under-insured, the insurer pays only a proportion of the loss: compensation = loss × (value insured ÷ actual value)." },
      { term: "Subrogation", definition: "Once the insurer pays out, it takes over the insured's right to claim from any third party who caused the loss." },
      { term: "Contribution", definition: "If the same item is insured with more than one insurer, each pays its share of the loss – the insured cannot claim twice." },
      { term: "Excess", definition: "The first part of a claim that the insured must pay themselves." },
    ],
  },
  {
    id: "cash-flow",
    name: "Cash Flow Forecasts",
    unit: "Unit 4 – Managing (2)",
    engine: "cashFlow",
    syllabusNotes:
      "Household and business cash flow forecasts (budgets): receipts, payments, net cash flow, opening and closing cash, identifying deficits, solutions to cash shortages (bank overdraft, delay payments, reduce costs, sell surplus assets, chase debtors), importance of cash flow management.",
    keyTerms: [
      { term: "Cash flow forecast", definition: "A plan of a business's expected cash receipts and payments over a future period, showing the cash balance each month." },
      { term: "Receipts", definition: "Cash coming into the business, e.g. cash sales, money from debtors, loans and grants." },
      { term: "Payments", definition: "Cash going out of the business, e.g. purchases, wages, rent, loan repayments and buying assets." },
      { term: "Net cash flow", definition: "Total receipts minus total payments for a period." },
      { term: "Opening cash", definition: "The amount of cash the business has at the start of the month – the closing cash of the previous month." },
      { term: "Closing cash", definition: "Opening cash plus net cash flow – the cash available at the end of the month." },
      { term: "Deficit", definition: "A shortfall of cash, where payments exceed receipts or the closing balance is negative." },
      { term: "Bank overdraft", definition: "A short-term source of finance that allows a business to withdraw more money than it has in its current account, up to an agreed limit." },
    ],
  },
  {
    id: "ratios",
    name: "Ratio Analysis",
    unit: "Unit 4 – Managing (2)",
    engine: "ratios",
    syllabusNotes:
      "Monitoring the business: profitability ratios (gross margin %, net margin %, return on capital employed), liquidity ratios (current ratio – ideal 2:1, acid test ratio – ideal 1:1), gearing (debt/equity ratio), interpretation for stakeholders, trends over two years.",
    keyTerms: [
      { term: "Gross profit margin", definition: "Gross profit as a percentage of sales: (Gross profit ÷ Sales) × 100. Shows the profit made on trading before expenses." },
      { term: "Net profit margin", definition: "Net profit as a percentage of sales: (Net profit ÷ Sales) × 100. Shows how well expenses are controlled." },
      { term: "Return on capital employed (ROCE)", definition: "Net profit as a percentage of capital employed. Shows how well the business uses its capital to earn profit." },
      { term: "Current ratio", definition: "Current assets ÷ current liabilities. Measures the ability to pay short-term debts; the ideal is 2 : 1." },
      { term: "Acid test ratio", definition: "(Current assets − closing stock) ÷ current liabilities. A stricter liquidity test; the ideal is 1 : 1." },
      { term: "Liquidity", definition: "The ability of a business to pay its short-term debts as they fall due." },
      { term: "Gearing (debt/equity ratio)", definition: "Long-term debt ÷ equity (share capital + reserves). Above 1 : 1 a business is highly geared and more risky." },
      { term: "Capital employed", definition: "The total long-term finance in the business: equity plus long-term loans." },
    ],
  },
  {
    id: "sources-of-finance",
    name: "Sources of Finance",
    unit: "Unit 4 – Managing (2)",
    syllabusNotes:
      "Short-term (bank overdraft, trade credit, accrued expenses, factoring, invoice discounting), medium-term (term loan, leasing, hire purchase), long-term (equity/share capital, debenture, grants, retained earnings, venture capital, sale and leaseback). Matching the source to the purpose; cost, control, risk, security/collateral.",
    keyTerms: [
      { term: "Short-term finance", definition: "Finance that must be repaid within one year, used for day-to-day expenses (e.g. overdraft, trade credit)." },
      { term: "Medium-term finance", definition: "Finance repaid over 1 to 5 years, used for buying equipment and vehicles (e.g. term loan, leasing, hire purchase)." },
      { term: "Long-term finance", definition: "Finance for more than 5 years or never repaid, used for buildings and expansion (e.g. equity, debentures, grants)." },
      { term: "Trade credit", definition: "Buying goods from a supplier now and paying for them later, typically 30 to 60 days – an interest-free source of finance." },
      { term: "Leasing", definition: "Renting an asset for a fixed period with regular payments; the business uses the asset but never owns it." },
      { term: "Equity capital", definition: "Money raised by selling shares in a company; it is never repaid and shareholders receive dividends and voting rights." },
      { term: "Debenture", definition: "A long-term loan to a company, often secured on its assets, with fixed interest paid each year." },
      { term: "Collateral (security)", definition: "An asset offered to a lender that can be sold to repay the loan if the borrower defaults." },
    ],
  },
  // ---------- Unit 5: Business in Action ----------
  {
    id: "market-research",
    name: "Market Research",
    unit: "Unit 5 – Business in Action",
    syllabusNotes:
      "Purpose of market research, desk research (secondary data – CSO, internet, trade journals) vs field research (primary data – questionnaires, surveys, interviews, observation, focus groups, consumer panels), sampling, questionnaire design, costs and limitations. Links to product development and the marketing concept.",
    keyTerms: [
      { term: "Market research", definition: "Gathering, recording and analysing information about the market, customers and competitors to help a business make decisions." },
      { term: "Desk research", definition: "Using information that already exists (secondary data), e.g. the CSO, the internet, trade magazines and company reports." },
      { term: "Field research", definition: "Collecting new, first-hand information (primary data) directly from customers, e.g. questionnaires and interviews." },
      { term: "Questionnaire", definition: "A list of carefully designed questions used to collect information from a sample of people." },
      { term: "Sample", definition: "A small group of people chosen to represent the whole target market in a survey." },
      { term: "Focus group", definition: "A small group of consumers brought together to discuss a product in detail, led by a researcher." },
      { term: "Target market", definition: "The specific group of customers that a business aims to sell its product to." },
    ],
  },
  {
    id: "marketing-mix",
    name: "Marketing Mix",
    unit: "Unit 5 – Business in Action",
    syllabusNotes:
      "The 4 Ps: Product (product life cycle, branding, packaging, USP, product portfolio), Price (cost-plus, penetration, skimming, premium, psychological, loss leader, competitive pricing), Place (channels of distribution, direct selling, online), Promotion (advertising – informative/persuasive/reminder, sales promotion, public relations, personal selling, sponsorship, social media). Market segmentation, target market, positioning, the marketing concept.",
    keyTerms: [
      { term: "Marketing mix", definition: "The combination of Product, Price, Place and Promotion (the 4 Ps) a business uses to meet the needs of its target market." },
      { term: "Unique selling point (USP)", definition: "A feature that makes a product different from and better than competitors' products." },
      { term: "Branding", definition: "Giving a product a name, symbol or design that identifies it and distinguishes it from competitors." },
      { term: "Product life cycle", definition: "The stages a product goes through: introduction, growth, maturity, saturation and decline." },
      { term: "Penetration pricing", definition: "Setting a low price at launch to attract customers and gain market share quickly." },
      { term: "Premium pricing", definition: "Setting a high price to create an image of quality and exclusivity." },
      { term: "Channel of distribution", definition: "The route a product takes from manufacturer to consumer, e.g. manufacturer → wholesaler → retailer → consumer." },
      { term: "Sales promotion", definition: "Short-term incentives to encourage customers to buy, such as free samples, loyalty cards and special offers." },
      { term: "Public relations", definition: "Activities that create and maintain a positive public image of the business, e.g. press releases and sponsorship." },
    ],
  },
  {
    id: "break-even",
    name: "Break-even Analysis",
    unit: "Unit 5 – Business in Action",
    engine: "breakEven",
    syllabusNotes:
      "Fixed costs, variable costs, contribution per unit, break-even point (units and sales revenue), margin of safety, profit at forecast output, break-even chart, effect of a change in price or costs on the break-even point.",
    keyTerms: [
      { term: "Fixed costs", definition: "Costs that stay the same no matter how many units are produced, e.g. rent, insurance and loan repayments." },
      { term: "Variable costs", definition: "Costs that change directly with the number of units produced, e.g. raw materials and packaging." },
      { term: "Contribution per unit", definition: "Selling price per unit minus variable cost per unit – the amount each unit contributes towards fixed costs and profit." },
      { term: "Break-even point", definition: "The level of output where total revenue equals total costs, so the business makes neither profit nor loss: Fixed costs ÷ Contribution per unit." },
      { term: "Margin of safety", definition: "The difference between forecast output and break-even output – how far sales could fall before the business makes a loss." },
      { term: "Total revenue", definition: "Selling price per unit × number of units sold." },
      { term: "Break-even chart", definition: "A graph showing fixed costs, total costs and total revenue lines; the break-even point is where total costs and total revenue cross." },
    ],
  },
  {
    id: "business-plans",
    name: "Business Plans",
    unit: "Unit 5 – Business in Action",
    syllabusNotes:
      "Purpose of a business plan (to plan, to raise finance, to identify strengths and weaknesses, to monitor progress), sections (executive summary, business details, product, market, production, finance, SWOT), users (banks, investors, LEO/Enterprise Ireland, management), product development process (idea generation, screening, concept development, feasibility study, prototype, test marketing, launch).",
    keyTerms: [
      { term: "Business plan", definition: "A written document setting out the business's objectives and how it will achieve them, covering marketing, production and finance." },
      { term: "Executive summary", definition: "A short overview at the start of a business plan that summarises the key points for busy readers such as bank managers." },
      { term: "SWOT analysis", definition: "An analysis of a business's internal Strengths and Weaknesses and external Opportunities and Threats." },
      { term: "Feasibility study", definition: "Research to find out whether a product idea is technically and commercially possible and likely to be profitable." },
      { term: "Prototype", definition: "A working model of a new product used to test its design and function before full production." },
      { term: "Test marketing", definition: "Launching a product in a small area first to measure customer reaction before a full launch." },
      { term: "Stakeholder", definition: "Any person or group with an interest in the business, e.g. investors, banks, employees and customers." },
    ],
  },
  // ---------- Unit 6: Domestic Environment ----------
  {
    id: "business-organisations",
    name: "Business Organisations",
    unit: "Unit 6 – Domestic Environment",
    syllabusNotes:
      "Sole trader (unlimited liability, full control, keeps all profit), partnership (2–20 partners, Partnership Act 1890, deed of partnership, unlimited liability), private limited company (LTD – 1 to 149 shareholders, limited liability, Companies Act 2014, constitution, registered with the CRO, separate legal entity, continuity), public limited company (PLC), co-operatives, franchises, transition from one form to another.",
    keyTerms: [
      { term: "Sole trader", definition: "A business owned and controlled by one person who keeps all the profit but has unlimited liability." },
      { term: "Partnership", definition: "A business owned by 2 to 20 people who share the capital, the workload and the profits, usually under a deed of partnership." },
      { term: "Private limited company (LTD)", definition: "A business owned by 1 to 149 shareholders that is a separate legal entity, with limited liability for its owners." },
      { term: "Unlimited liability", definition: "The owner is personally responsible for all the debts of the business and may lose personal assets such as their house." },
      { term: "Limited liability", definition: "Shareholders can only lose the amount they invested in the company, not their personal assets." },
      { term: "Separate legal entity", definition: "A company exists in law separately from its owners – it can own property, sue and be sued in its own name." },
      { term: "Deed of partnership", definition: "A legal agreement between partners setting out capital invested, profit sharing, duties and how to resolve disputes." },
      { term: "Companies Registration Office (CRO)", definition: "The state office where companies must register and file their annual returns." },
    ],
  },
  {
    id: "ethics-csr",
    name: "Business Ethics & CSR",
    unit: "Unit 6 – Domestic Environment",
    syllabusNotes:
      "Business ethics (code of ethics, ethical dilemmas, whistleblowing), corporate social responsibility to stakeholders (customers, employees, community, suppliers, investors, government), environmental responsibility (sustainability, carbon footprint, recycling, environmental audit), fair trade, costs and benefits of acting responsibly.",
    keyTerms: [
      { term: "Business ethics", definition: "The moral principles and values that guide how a business behaves, so it acts honestly and fairly." },
      { term: "Corporate social responsibility (CSR)", definition: "A business taking responsibility for the impact of its actions on all stakeholders, the community and the environment." },
      { term: "Code of ethics", definition: "A written document setting out the standards of behaviour expected of everyone in the business." },
      { term: "Whistleblower", definition: "An employee who reports wrongdoing inside their organisation to management or the authorities." },
      { term: "Sustainability", definition: "Meeting the needs of today without damaging the ability of future generations to meet their needs." },
      { term: "Environmental audit", definition: "An independent check of a business's impact on the environment, e.g. waste, emissions and energy use." },
      { term: "Fair trade", definition: "Paying producers in developing countries a fair price and ensuring decent working conditions." },
    ],
  },
  // ---------- Unit 7: International Environment ----------
  {
    id: "globalisation-eu",
    name: "Globalisation & EU",
    unit: "Unit 7 – International Environment",
    syllabusNotes:
      "Globalisation, transnational companies (TNCs/MNCs) and their impact on Ireland, global marketing (standardised vs adapted marketing mix), international trade (exports, imports, balance of trade), trade barriers, EU single market (free movement of goods, services, people and capital), the euro, EU institutions, EU policies (CAP, competition policy), Brexit and its effect on Irish businesses, Enterprise Ireland supports for exporters.",
    keyTerms: [
      { term: "Globalisation", definition: "The growth of trade, communication and business links between countries so that the world operates as one large market." },
      { term: "Transnational company (TNC)", definition: "A company with its headquarters in one country and operations (branches or factories) in several other countries." },
      { term: "Global marketing", definition: "Selling the same product, with a standardised marketing mix where possible, throughout the world." },
      { term: "EU Single Market", definition: "The free movement of goods, services, people and capital between EU member states without tariffs or quotas." },
      { term: "Tariff", definition: "A tax placed on imported goods to make them more expensive and protect domestic producers." },
      { term: "Exports", definition: "Goods and services produced in Ireland and sold to other countries, bringing money into the economy." },
      { term: "Enterprise Ireland", definition: "The state agency that helps Irish businesses grow, innovate and win export sales in global markets." },
      { term: "Brexit", definition: "The United Kingdom's withdrawal from the EU in 2020, which created customs checks and extra costs for some Irish exporters." },
    ],
  },
];

export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

export function topicGroups(): { unit: string; topics: Topic[] }[] {
  const groups: { unit: string; topics: Topic[] }[] = [];
  for (const t of TOPICS) {
    let g = groups.find((x) => x.unit === t.unit);
    if (!g) groups.push((g = { unit: t.unit, topics: [] }));
    g.topics.push(t);
  }
  return groups;
}
