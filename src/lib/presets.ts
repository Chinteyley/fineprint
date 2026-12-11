import type { ContractDocument } from "./types";

export const PRESET_CONTRACTS: ContractDocument[] = [
  {
    id: "nyc-lease",
    title: "NYC Residential Lease — Apt 14B",
    subtitle: "12-Month Fixed Term · Chelsea, Manhattan · $4,250/mo",
    category: "lease",
    counterparty: "Meridian Residential Holdings LLC",
    counterpartyEmail: "leasing@meridianresidential.nyc",
    contractValue: 51000,
    contractValueLabel: "$51,000 / yr",
    leverageScore: 76,
    summary:
      "Headline rent looks market-rate at $4,250/mo, but embedded mandatory amenity surcharges, a 60-day auto-renewal trap with an 8% automatic escalation, and an unlawful 60-day deposit hold push real exposure $18,420 above face value.",
    risk: {
      overall: 78,
      grade: "D",
      financial: 86,
      legal: 74,
      flexibility: 88,
      ip: 12,
    },
    scenarioDefaults: {
      exitMultiple: 3,
      tenureMonths: 12,
      earlyExitMonth: 7,
      rentBump: 8,
    },
    rawText: `RESIDENTIAL LEASE AGREEMENT — 245 W 19TH STREET, APT 14B, NEW YORK, NY 10011
Landlord: Meridian Residential Holdings LLC | Monthly Base Rent: $4,250.00 | Term: 12 Months

§ 3.2 Mandatory Amenity & Administrative Surcharges: In addition to Base Rent, Tenant shall pay a non-waivable Monthly Building Amenity Package of $185.00/month plus an annual Lease Processing & Compliance Fee of $450.00. At execution, Tenant shall remit a one-time Broker & Onboarding Fee of $3,800.00 directly to Landlord's exclusive leasing agent.

§ 5.4 Automatic Renewal & Escalation: Unless Tenant delivers written notice via certified mail at least sixty (60) days prior to expiration, this Lease shall automatically renew for an additional twelve (12) month term with an automatic eight percent (8.0%) Base Rent escalation ($4,590/mo).

§ 8.1 Early Termination & Liquidated Damages: Should Tenant vacate prior to Lease expiration for any reason, Tenant shall immediately owe liquidated damages equal to three (3) full months of Base Rent ($12,750.00) in addition to forfeiting the Security Deposit, regardless of whether Landlord re-lets the Premises.

§ 9.3 Security Deposit Return: Landlord shall hold a Security Deposit of $4,250.00 and return any undisputed portion within sixty (60) business days after surrender, subject to a mandatory $475.00 turnover cleaning deduction.

§ 11.2 Landlord Access: Landlord or its agents may enter the Premises upon six (6) hours electronic notice for inspections, showings, or maintenance at Landlord's discretion.

§ 14.1 Renters Insurance: Tenant shall maintain standard HO-4 renters insurance with $100,000 personal liability coverage naming Landlord as additional interest.`,
    clauses: [
      {
        id: "lease-early-exit",
        section: "§ 8.1",
        title: "Punitive Early-Exit Liquidated Damages + Deposit Forfeiture",
        severity: "critical",
        category: "flexibility",
        excerpt:
          "Tenant shall immediately owe liquidated damages equal to three (3) full months of Base Rent ($12,750.00) in addition to forfeiting the Security Deposit, regardless of whether Landlord re-lets the Premises.",
        explanation:
          "Double-penalizes early departure ($17,000 combined hit) and strips your NY RPL § 227-e statutory right requiring landlords to mitigate damages by re-letting the unit.",
        dollarImpact: 8500,
        stance: "pushback",
        talkingPoint:
          "NY Real Property Law § 227-e explicitly mandates landlord duty to mitigate; capping buyout at 1.5 months or actual vacancy loss is standard in Manhattan Class-A buildings.",
        marketNorm: "60-day notice + 1 month buyout OR duty-to-mitigate re-letting",
        redlines: {
          collaborative:
            "Tenant may terminate early upon sixty (60) days written notice and a termination fee equal to one and one-half (1.5) months Base Rent, or actual unmitigated vacancy rent pursuant to NY RPL § 227-e, whichever is less. Security Deposit shall remain governed solely by § 9.3.",
          balanced:
            "Tenant may terminate early upon sixty (60) days written notice subject to Landlord's statutory duty to mitigate under NY RPL § 227-e, with Tenant's maximum liability capped at one (1) month Base Rent and no automatic forfeiture of the Security Deposit.",
          firm:
            "Delete liquidated damages and deposit forfeiture in full. Early termination shall be governed strictly by NY RPL § 227-e duty to mitigate, with Tenant permitted to assign or propose a qualified replacement tenant without unreasonable withholding.",
        },
      },
      {
        id: "lease-hidden-fees",
        section: "§ 3.2",
        title: "Hidden $185/mo Amenity Fee + $3,800 Exclusive Broker Charge",
        severity: "critical",
        category: "financial",
        excerpt:
          "Tenant shall pay a non-waivable Monthly Building Amenity Package of $185.00/month plus an annual Lease Processing Fee of $450.00 and a one-time Broker & Onboarding Fee of $3,800.00.",
        explanation:
          "Adds $6,470 in hidden Year-1 charges ($539/mo effective rent hike). Under NYC FARE Act rules, landlord-engaged exclusive broker fees cannot be shifted to tenants.",
        dollarImpact: 6470,
        stance: "pushback",
        talkingPoint:
          "NYC FARE Act prohibits shifting landlord-retained broker fees onto tenants, and optional building amenities should be opt-in or waived for a 12-month signing.",
        marketNorm: "$0 landlord-agent broker fee; opt-in amenity pass",
        redlines: {
          collaborative:
            "Waive the $3,800 Broker & Onboarding Fee and $450 Processing Fee; reduce the Monthly Amenity Package to an optional $75/month opt-in pass.",
          balanced:
            "Remove the $3,800 Broker & Onboarding Fee and $450 Compliance Fee in compliance with NYC FARE Act rules, and make the $185/month Amenity Package strictly optional.",
          firm:
            "Strike § 3.2 surcharges entirely. Total monthly obligation shall equal Base Rent ($4,250.00) with zero broker, processing, or mandatory amenity fees.",
        },
      },
      {
        id: "lease-auto-renew",
        section: "§ 5.4",
        title: "Silent 60-Day Auto-Renewal with Automatic 8% Rent Jump",
        severity: "critical",
        category: "flexibility",
        excerpt:
          "Unless Tenant delivers written notice via certified mail at least sixty (60) days prior to expiration, this Lease shall automatically renew for 12 months with an automatic 8.0% Base Rent escalation ($4,590/mo).",
        explanation:
          "Locks you into an extra $4,080/yr rent increase automatically if you miss a certified-mail deadline two months early—nearly double NYC renewal averages.",
        dollarImpact: 2450,
        stance: "pushback",
        talkingPoint:
          "Automatic multi-year lock-in at 8% above market is punitive; require affirmative renewal with email notice and cap Year-2 renewal increases at 3%.",
        marketNorm: "Affirmative renewal notice via email; 3%–4% cap",
        redlines: {
          collaborative:
            "Replace certified mail with email notice at 45 days and cap any mutually agreed Year-2 renewal increase at four percent (4.0%).",
          balanced:
            "Convert to affirmative renewal requiring mutual written (including email) agreement at least thirty (30) days prior to expiration, with a renewal cap of three percent (3.0%).",
          firm:
            "Strike automatic renewal entirely. Lease converts to month-to-month upon expiration unless both parties execute a written renewal capped at 2.5%.",
        },
      },
      {
        id: "lease-deposit",
        section: "§ 9.3",
        title: "60-Business-Day Deposit Hold & Mandatory $475 Cleaning Deduction",
        severity: "negotiate",
        category: "legal",
        excerpt:
          "Landlord shall return any undisputed portion within sixty (60) business days after surrender, subject to a mandatory $475.00 turnover cleaning deduction.",
        explanation:
          "Directly violates NY General Obligations Law § 7-108(1-a)(e), which requires itemized deposit return within 14 calendar days and bars automatic cleaning fees for normal wear and tear.",
        dollarImpact: 1000,
        stance: "pushback",
        talkingPoint:
          "NY GOL § 7-108 mandates 14-day return with itemized receipts and forbids automatic cleaning deductions when returned broom-clean.",
        marketNorm: "14 calendar days per NY statute; $0 mandatory cleaning fee",
        redlines: {
          collaborative:
            "Align deposit return with NY GOL § 7-108 (14 calendar days) and waive the $475 cleaning deduction provided Tenant returns the unit broom-clean.",
          balanced:
            "Security Deposit shall be returned within fourteen (14) calendar days of vacate with an itemized statement per NY GOL § 7-108; strike the mandatory $475 turnover fee.",
          firm:
            "Amend § 9.3 to strictly enforce NY GOL § 7-108 14-calendar-day return, pre-move-out walkthrough inspection right, and full deletion of automatic deductions.",
        },
      },
      {
        id: "lease-entry",
        section: "§ 11.2",
        title: "6-Hour Unilateral Landlord Entry Notice",
        severity: "negotiate",
        category: "legal",
        excerpt:
          "Landlord or its agents may enter the Premises upon six (6) hours electronic notice for inspections, showings, or maintenance at Landlord's discretion.",
        explanation:
          "Allows non-emergency walk-ins and apartment showings with almost no warning during work-from-home hours.",
        dollarImpact: 0,
        stance: "accepted",
        talkingPoint:
          "Standard NYC habitability practice is 24 hours written notice for non-emergency repairs and 48 hours for broker showings during business hours.",
        marketNorm: "24h notice for repairs; 48h notice for showings",
        redlines: {
          collaborative:
            "Increase non-emergency entry notice to 24 hours during reasonable daytime hours (9 AM – 6 PM), except for genuine emergencies.",
          balanced:
            "Require at least twenty-four (24) hours written notice for non-emergency maintenance and forty-eight (48) hours for prospective tenant showings during the final 30 days only.",
          firm:
            "Require 24 hours written notice and Tenant consent for non-emergency access; limit showings to scheduled windows in the final 30 days.",
        },
      },
      {
        id: "lease-insurance",
        section: "§ 14.1",
        title: "Standard HO-4 Renters Insurance ($100k Liability)",
        severity: "standard",
        category: "legal",
        excerpt:
          "Tenant shall maintain standard HO-4 renters insurance with $100,000 personal liability coverage naming Landlord as additional interest.",
        explanation:
          "Completely market-standard (~$14/mo). Protects your personal property and adds zero unusual risk.",
        dollarImpact: 0,
        stance: "accepted",
        talkingPoint: "Market standard—accept as written to build goodwill.",
        marketNorm: "Standard HO-4 policy ($100k liability)",
        redlines: {
          collaborative: "Accept as written.",
          balanced: "Accept as written.",
          firm: "Accept as written.",
        },
      },
    ],
    chatGptWall: `Sure! I'd be happy to help you review your NYC residential lease agreement! Reviewing a lease is a very important step before signing, and there are definitely several areas you should think carefully about. Here is a comprehensive overview of the clauses in your lease:

**1. Rent and Additional Fees (§ 3.2)**
First, let's look at the financial obligations. Your base rent is $4,250.00 per month, which comes to $51,000 per year. However, it's important to notice that Section 3.2 includes several additional fees:
- A mandatory Monthly Building Amenity Package of $185.00 per month (which adds up to $2,220 per year).
- An annual Lease Processing & Compliance Fee of $450.00.
- A one-time Broker & Onboarding Fee of $3,800.00 paid to the landlord's exclusive leasing agent.
You may want to ask the landlord whether any of these fees are negotiable, especially given recent regulatory changes in New York City regarding broker fees, though policies can vary depending on who hired the broker. Always consider consulting a licensed New York real estate attorney for specific legal advice!

**2. Automatic Renewal Clause (§ 5.4)**
Next, Section 5.4 states that your lease will automatically renew for another 12-month term unless you send certified mail notice at least 60 days prior to the end of the lease. Additionally, it specifies an automatic 8% rent increase, bringing the rent to $4,590/month. Automatic renewal clauses can sometimes catch tenants off guard, especially when certified mail is required. You might consider setting a calendar reminder 90 days before expiration, or politely asking the landlord if email notice is acceptable and if the 8% escalation could be lowered.

**3. Early Termination & Liquidated Damages (§ 8.1)**
This is another section worth paying close attention to. If you leave early, the lease states you would owe 3 months of base rent ($12,750) plus forfeit your security deposit ($4,250), regardless of whether the landlord re-rents the apartment. Under New York law (specifically the Housing Stability and Tenant Protection Act of 2019), landlords generally have a duty to mitigate damages when a tenant breaks a lease. However, disputing a signed clause later can be stressful and time-consuming, so negotiating clearer language upfront is often recommended.

**4. Security Deposit Return (§ 9.3)**
Section 9.3 mentions a 60-business-day return window and a mandatory $475 turnover cleaning fee. Note that under New York General Obligations Law, landlords are typically required to return residential security deposits within 14 days of move-out with an itemized list of deductions. Mandatory cleaning fees regardless of condition can also be questionable under state law.

**5. Landlord Access (§ 11.2) & Insurance (§ 14.1)**
Finally, Section 11.2 allows entry with 6 hours of notice, which is shorter than the 24 hours many tenants prefer. Section 14.1 requires standard renters insurance ($100k liability), which is very common.

**Next Steps / Suggested Approach:**
Overall, while the base rent may fit your budget, the extra fees and termination terms are fairly landlord-friendly. Would you like me to draft a polite email to the landlord, explain New York tenant laws in more detail, or calculate your total monthly effective rent? Please note I am an AI and not a lawyer!`,
  },
  {
    id: "series-b-offer",
    title: "Series B Staff Engineer Offer & Equity Grant",
    subtitle: "$215k Base · 0.18% Options (180k shares) · 4-yr Vest / 1-yr Cliff",
    category: "offer",
    counterparty: "Vektor Labs Inc. (Series B — $420M Valuation)",
    counterpartyEmail: "talent@vektorlabs.ai",
    contractValue: 404000,
    contractValueLabel: "$215k + $189k/yr eq.",
    leverageScore: 84,
    summary:
      "Strong $215k base and meaningful 0.18% equity stake, but a 90-day post-termination exercise window creates a $333,000 golden-handcuff cash trap if you leave before IPO, alongside an overbroad PIIA IP clause sweeping in personal side projects.",
    risk: {
      overall: 72,
      grade: "C",
      financial: 82,
      legal: 68,
      flexibility: 76,
      ip: 84,
    },
    scenarioDefaults: {
      exitMultiple: 4,
      tenureMonths: 30,
      earlyExitMonth: 18,
      rentBump: 0,
    },
    rawText: `EMPLOYMENT OFFER & EQUITY GRANT — VEKTOR LABS INC.
Role: Staff Software Engineer (L6) | Base Salary: $215,000 | Equity: 180,000 ISOs (0.18% FD) @ $1.85 409A Strike

§ 2.3 Option Exercise Window (PTEW): Upon termination of Continuous Service for any reason other than Cause, Participant shall have ninety (90) calendar days to exercise any vested Options, after which all unexercised Options shall automatically expire and revert to the Company pool.

§ 3.1 Change of Control (Acceleration): Equity shall vest 25% on the 12-month cliff and 1/48th monthly thereafter. No acceleration of unvested equity is provided upon a Change of Control or acquisition unless separately approved by the Board.

§ 6.2 Proprietary Information & Inventions Assignment (PIIA): Employee hereby assigns to the Company all right, title, and interest in all inventions, software, tools, open-source contributions, or works of authorship conceived or developed during Employment, whether during or outside working hours and whether or not related to Company business.

§ 7.4 Post-Employment Non-Solicitation & Non-Disparagement: For eighteen (18) months following separation, Employee shall not directly or indirectly solicit, hire, or engage any Company employee, contractor, customer, or prospective customer approached during the prior 12 months.

§ 4.1 Sign-On Bonus Clawback: Employee receives a $15,000 sign-on bonus, 100% repayable in full if Employee resigns or is terminated for any reason within twenty-four (24) months.

§ 1.4 Benefits & 401(k): Standard medical/dental/vision (90% employer paid), 4% 401(k) match, and flexible PTO.`,
    clauses: [
      {
        id: "offer-ptew",
        section: "§ 2.3",
        title: "90-Day Post-Termination Exercise Window ($333k Cash Trap)",
        severity: "critical",
        category: "financial",
        excerpt:
          "Upon termination of Continuous Service for any reason other than Cause, Participant shall have ninety (90) calendar days to exercise any vested Options, after which all unexercised Options shall automatically expire.",
        explanation:
          "Exercising 180,000 options at $1.85 strike requires $333,000 cash out-of-pocket (+ potential AMT tax) within 90 days of leaving—forcing most engineers to forfeit earned equity.",
        dollarImpact: 145000,
        stance: "pushback",
        talkingPoint:
          "Top Series B companies (Coinbase, Pinterest, Stripe, Linear alumni norms) offer 7–10 year exercise windows after 2 years of tenure so earned equity stays earned.",
        marketNorm: "7–10 year PTEW (converting to NSO after 90 days) after 2yr tenure",
        redlines: {
          collaborative:
            "Extend the post-termination exercise window to five (5) years for vested Options upon completion of twenty-four (24) months of service (with standard ISO-to-NSO conversion after 90 days).",
          balanced:
            "Amend § 2.3 to grant a seven (7) year post-termination exercise window for all vested Options following 18 months of service, or permit net-exercise / cashless settlement upon liquidity.",
          firm:
            "Extend the post-termination exercise window to ten (10) years from grant date for all vested Options upon any separation other than for Cause.",
        },
      },
      {
        id: "offer-ip",
        section: "§ 6.2",
        title: "Overbroad PIIA Sweeping In Personal & Open-Source Projects",
        severity: "critical",
        category: "ip",
        excerpt:
          "Employee hereby assigns to the Company all right, title, and interest in all inventions, software, tools, open-source contributions, or works conceived during Employment, whether during or outside working hours and whether or not related to Company business.",
        explanation:
          "Claims ownership of weekend code, open-source repos, and side tools built on your own laptop with zero overlap with Vektor Labs—even unenforceable in CA/NY/WA without statutory carve-outs.",
        dollarImpact: 50000,
        stance: "pushback",
        talkingPoint:
          "Add standard statutory carve-out (CA Labor Code § 2870 equivalent) plus a Prior Inventions Schedule excluding personal open-source projects built on own time/equipment.",
        marketNorm: "Carve-out for off-hours, own-equipment, non-competing work + Schedule A",
        redlines: {
          collaborative:
            "Add a Prior Inventions Schedule (Exhibit A) and carve out non-competing personal/open-source work developed entirely on personal time and personal equipment.",
          balanced:
            "Limit § 6.2 assignment strictly to inventions created using Company equipment/confidential info OR directly relating to Company's current/demonstrably anticipated business, mirroring CA Labor Code § 2870, plus Exhibit A prior inventions carve-out.",
          firm:
            "Replace § 6.2 with narrow business-related IP assignment only; explicitly exclude all personal open-source software, prior repositories listed on Exhibit A, and off-hours work built without Company resources.",
        },
      },
      {
        id: "offer-accel",
        section: "§ 3.1",
        title: "Zero Acquisition Acceleration (Double-Trigger Missing)",
        severity: "negotiate",
        category: "flexibility",
        excerpt:
          "No acceleration of unvested equity is provided upon a Change of Control or acquisition unless separately approved by the Board.",
        explanation:
          "If Vektor is acquired in Year 2 and the acquirer eliminates your role or restructures engineering, you lose 50% of your unvested grant.",
        dollarImpact: 72000,
        stance: "pushback",
        talkingPoint:
          "Double-trigger acceleration (acquisition + termination without Cause or Good Reason within 12 months) protects both acquirer retention and Staff-level hires.",
        marketNorm: "50%–100% double-trigger acceleration for Staff+ hires",
        redlines: {
          collaborative:
            "Add 50% double-trigger acceleration if terminated without Cause or resigning for Good Reason within 12 months following a Change of Control.",
          balanced:
            "Provide 100% double-trigger acceleration of unvested Options upon termination without Cause or resignation for Good Reason within twelve (12) months of a Change of Control.",
          firm:
            "Provide 100% double-trigger acceleration upon Change of Control + Good Reason/without-Cause separation, plus immediate 25% single-trigger acceleration on close.",
        },
      },
      {
        id: "offer-clawback",
        section: "§ 4.1",
        title: "24-Month 100% Sign-On Clawback (Even on Layoff)",
        severity: "negotiate",
        category: "financial",
        excerpt:
          "Employee receives a $15,000 sign-on bonus, 100% repayable in full if Employee resigns or is terminated for any reason within twenty-four (24) months.",
        explanation:
          "Forces you to write a $15,000 check back if the company conducts layoffs in month 23—and doesn't prorate monthly.",
        dollarImpact: 15000,
        stance: "pushback",
        talkingPoint:
          "Clawbacks should be 12 months max, prorated monthly, and triggered ONLY by voluntary resignation or termination for Cause.",
        marketNorm: "12-month prorated clawback; voluntary resignation or Cause only",
        redlines: {
          collaborative:
            "Shorten clawback to 12 months, prorated monthly, and exempt involuntary terminations without Cause.",
          balanced:
            "Limit § 4.1 repayment to twelve (12) months, prorated monthly on a net-after-tax basis, applicable solely upon voluntary resignation without Good Reason or termination for Cause.",
          firm:
            "Reduce clawback to 12 months prorated monthly, net of taxes, waived entirely on any company-initiated separation without Cause.",
        },
      },
      {
        id: "offer-nonsolicit",
        section: "§ 7.4",
        title: "18-Month Broad Customer & Prospective Customer Non-Solicit",
        severity: "negotiate",
        category: "legal",
        excerpt:
          "For eighteen (18) months following separation, Employee shall not directly or indirectly solicit any Company employee, contractor, customer, or prospective customer approached during the prior 12 months.",
        explanation:
          "As an engineer, you don't even know which 'prospective customers' sales pitched—creating unintentional breach exposure at your next employer.",
        dollarImpact: 12000,
        stance: "accepted",
        talkingPoint:
          "Narrow duration to 12 months, drop 'prospective customers', and carve out general public job postings.",
        marketNorm: "12-month employee-only non-solicit with public job posting carve-out",
        redlines: {
          collaborative:
            "Narrow § 7.4 to 12 months and exclude general job advertisements and customers you had no direct contact with.",
          balanced:
            "Reduce non-solicit to twelve (12) months, remove 'prospective customers', and expressly permit general public recruiting and inbound inquiries.",
          firm:
            "Limit § 7.4 strictly to 12-month direct employee solicitation only; strike customer and prospective customer restrictions entirely.",
        },
      },
      {
        id: "offer-benefits",
        section: "§ 1.4",
        title: "Health Coverage (90% Paid) & 4% 401(k) Match",
        severity: "standard",
        category: "financial",
        excerpt:
          "Standard medical/dental/vision (90% employer paid), 4% 401(k) match, and flexible PTO.",
        explanation: "Competitive Series B benefits package with immediate 401(k) match.",
        dollarImpact: 0,
        stance: "accepted",
        talkingPoint: "Strong standard package—accept without friction.",
        marketNorm: "80%–100% health coverage + 3%–4% match",
        redlines: {
          collaborative: "Accept as written.",
          balanced: "Accept as written.",
          firm: "Accept as written.",
        },
      },
    ],
    chatGptWall: `Congratulations on receiving a Staff Software Engineer offer from Vektor Labs! This looks like a very exciting opportunity at a Series B company. Let's break down the key parts of your offer letter and equity grant so you can evaluate it thoroughly:

**Compensation Overview**
Your base salary of $215,000 is solid for a Staff Engineer role at a Series B startup, and 180,000 ISOs representing 0.18% of the company (at a $420M valuation) could be quite valuable if the company continues to grow. Don't forget to ask for the most recent preferred share price, total outstanding shares, and liquidation preferences so you can properly model what your equity is worth!

**1. Post-Termination Exercise Window (§ 2.3)**
One of the most important things to notice is the 90-day post-termination exercise window (PTEW). With 180,000 options at a $1.85 strike price, exercising all of your vested options after four years would cost $333,000—not counting potential Alternative Minimum Tax (AMT) implications! Many startup employees find 90 days difficult if they leave before a liquidity event. You could ask the recruiter if Vektor Labs offers an extended exercise window (such as 5, 7, or 10 years), although some boards are hesitant due to stock-based compensation accounting charges.

**2. Lack of Change of Control Acceleration (§ 3.1)**
Currently, your grant has a standard 4-year vesting schedule with a 1-year cliff and no acceleration upon acquisition. For senior roles like Staff Engineer, candidates sometimes negotiate "double-trigger" acceleration, which accelerates unvested shares if the company is acquired and you are terminated without cause within 12 months.

**3. IP Assignment / PIIA (§ 6.2)**
Section 6.2 contains fairly broad intellectual property assignment language covering work done outside working hours and unrelated to company business. Depending on which state you live in (for example, California Labor Code § 2870), parts of this might not be fully enforceable, but it is still good practice to request a carve-out for personal projects and list any existing side projects on a Prior Inventions Schedule.

**4. Sign-On Bonus Clawback (§ 4.1)**
Your $15,000 sign-on bonus has a 24-month 100% clawback that even applies if you are terminated "for any reason." Typically, candidates ask for a 12-month prorated schedule that only applies if you voluntarily resign or are terminated for cause.

**5. Non-Solicitation (§ 7.4)**
An 18-month non-solicit covering "prospective customers" is somewhat broad for an engineering role. You may want to ask HR to narrow this to 12 months and remove prospective customers.

**Final Thoughts**
Overall, this is a strong offer with a few standard startup-friendly legal clauses worth discussing before signing. Make sure to approach negotiations collaboratively, prioritize 1–2 items that matter most to you, and consult an employment attorney or CPA for tax/legal guidance. Let me know if you'd like help writing an email to the recruiter!`,
  },
  {
    id: "agency-msa",
    title: "Agency Freelance MSA & SOW — Design System Overhaul",
    subtitle: "$28,000 Fixed Fee · 8-Week Sprint · Independent Studio",
    category: "msa",
    counterparty: "Northstar Commerce Group",
    counterpartyEmail: "procurement@northstarcommerce.io",
    contractValue: 28000,
    contractValueLabel: "$28,000 Fixed",
    leverageScore: 71,
    summary:
      "At $28k fixed fee, uncapped consequential indemnity, unlimited revision rounds, full IP transfer of your pre-existing studio toolkit, and Net-60 payment terms can easily turn a 8-week sprint into an uncompensated 4-month liability sink.",
    risk: {
      overall: 84,
      grade: "F",
      financial: 81,
      legal: 90,
      flexibility: 78,
      ip: 92,
    },
    scenarioDefaults: {
      exitMultiple: 2,
      tenureMonths: 3,
      earlyExitMonth: 2,
      rentBump: 0,
    },
    rawText: `MASTER SERVICES AGREEMENT & STATEMENT OF WORK #01
Client: Northstar Commerce Group | Contractor: Studio Principal | Fixed Project Fee: $28,000.00

§ 3.1 Payment Terms & Approval: Contractor shall invoice 100% upon final project acceptance. Client shall have fourteen (14) business days to approve each invoice, with payment due sixty (60) days following invoice approval (Net-60).

§ 4.3 Revisions & Acceptance: Deliverables shall undergo iterative review until Client grants written Final Acceptance in its sole subjective discretion, with unlimited revision cycles included within the Fixed Fee.

§ 6.1 Intellectual Property Assignment: Contractor irrevocably assigns to Client all right, title, and interest worldwide in all Deliverables, source code, build scripts, design tokens, and any pre-existing libraries, frameworks, or reusable tools incorporated therein.

§ 9.2 Indemnification & Liability: Contractor shall defend, indemnify, and hold harmless Client from any and all claims, damages, lost profits, or consequential liabilities arising out of the Services, without monetary cap.

§ 10.1 Termination for Convenience: Client may terminate this Agreement for convenience upon five (5) days notice, paying solely for Deliverables already granted Final Acceptance prior to termination date.

§ 12.1 Confidentiality: Mutual 3-year confidentiality covering non-public business and technical information.`,
    clauses: [
      {
        id: "msa-indemnity",
        section: "§ 9.2",
        title: "Uncapped Consequential Liability & Broad Indemnification",
        severity: "critical",
        category: "legal",
        excerpt:
          "Contractor shall defend, indemnify, and hold harmless Client from any and all claims, damages, lost profits, or consequential liabilities arising out of the Services, without monetary cap.",
        explanation:
          "Exposes your personal/studio assets to unlimited lost-profit lawsuits over a $28,000 contract—one bad deployment could cost millions.",
        dollarImpact: 28000,
        stance: "pushback",
        talkingPoint:
          "Every commercial MSA caps aggregate liability at fees actually paid under the SOW ($28k) and mutually excludes consequential/lost-profit damages.",
        marketNorm: "Liability capped at 1x fees paid + mutual consequential waiver",
        redlines: {
          collaborative:
            "Cap aggregate liability under this SOW at 1x total fees paid ($28,000) and mutually waive indirect or consequential lost-profit damages.",
          balanced:
            "Limit Contractor's aggregate liability to fees actually paid under the applicable SOW, exclude all consequential/incidental/lost-profit damages mutually, and narrow indemnity strictly to third-party IP infringement caused solely by Contractor's original code.",
          firm:
            "Replace § 9.2 with standard mutual consequential damages waiver and strict liability cap equal to fees received in the preceding 3 months (max $28,000).",
        },
      },
      {
        id: "msa-ip",
        section: "§ 6.1",
        title: "Full Transfer of Pre-Existing Studio Tools & Component Libraries",
        severity: "critical",
        category: "ip",
        excerpt:
          "Contractor irrevocably assigns to Client all right, title, and interest worldwide in all Deliverables, source code, build scripts, design tokens, and any pre-existing libraries, frameworks, or reusable tools incorporated therein.",
        explanation:
          "Accidentally signs away ownership of your reusable boilerplate, CLI tools, and design utilities—making it a breach to reuse them for future clients!",
        dollarImpact: 18500,
        stance: "pushback",
        talkingPoint:
          "Client gets full ownership of custom Deliverables upon full payment, plus a perpetual license to any Background IP—never ownership of your studio toolkit.",
        marketNorm: "Background IP stays Contractor's (perpetual license to Client); transfer conditioned on full payment",
        redlines: {
          collaborative:
            "Retain ownership of Contractor's Background IP (pre-existing utilities and frameworks) while granting Client a perpetual, royalty-free license to use them inside the Deliverables.",
          balanced:
            "Condition Deliverable IP transfer on receipt of full payment; Contractor retains 100% ownership of Background IP and generic know-how, granting Client a perpetual, non-exclusive license strictly for use with the Deliverables.",
          firm:
            "Explicitly carve out all Contractor Background IP, open-source components, and generalized tooling; Deliverable assignment occurs solely upon cleared final payment.",
        },
      },
      {
        id: "msa-revisions",
        section: "§ 4.3",
        title: "Unlimited Subjective Revisions Inside Fixed $28k Fee",
        severity: "critical",
        category: "flexibility",
        excerpt:
          "Deliverables shall undergo iterative review until Client grants written Final Acceptance in its sole subjective discretion, with unlimited revision cycles included within the Fixed Fee.",
        explanation:
          "Turns a $28k / 8-week sprint into endless unpaid scope creep whenever stakeholders change their minds.",
        dollarImpact: 9600,
        stance: "pushback",
        talkingPoint:
          "Cap included revisions at 2 structured rounds per milestone with 5-business-day deemed acceptance and $175/hr change-order billing beyond scope.",
        marketNorm: "2 revision rounds per milestone + 5-day deemed acceptance",
        redlines: {
          collaborative:
            "Include two (2) consolidated revision rounds per milestone with feedback within 5 business days; additional rounds billed via written change order at $175/hr.",
          balanced:
            "Replace subjective acceptance with conformance to SOW specs, limit included revisions to two (2) consolidated rounds per milestone, and add 5-business-day deemed acceptance.",
          firm:
            "Cap revisions strictly at two (2) rounds per milestone; Deliverables not rejected with specific SOW defects within 5 business days are deemed accepted. Out-of-scope work billed at $185/hr.",
        },
      },
      {
        id: "msa-payment",
        section: "§ 3.1",
        title: "0% Upfront + 14-Day Approval Stall + Net-60 Terms",
        severity: "critical",
        category: "financial",
        excerpt:
          "Contractor shall invoice 100% upon final project acceptance. Client shall have fourteen (14) business days to approve each invoice, with payment due sixty (60) days following invoice approval.",
        explanation:
          "You front 100% of labor for 8 weeks, then wait another ~80 calendar days to get paid—nearly 5 months of unpaid cashflow risk!",
        dollarImpact: 4200,
        stance: "pushback",
        talkingPoint:
          "Independent studios cannot finance enterprise Net-60 receivables; 40% deposit, 30% midpoint, 30% delivery on Net-15 keeps both sides aligned.",
        marketNorm: "40/30/30 milestone billing on Net-15 with 1.5%/mo late fee",
        redlines: {
          collaborative:
            "Split billing into 30% kickoff deposit, 40% midpoint milestone, and 30% final delivery on Net-30 terms.",
          balanced:
            "Adopt 40% kickoff deposit (due prior to work), 30% midpoint milestone, and 30% delivery on Net-15 terms from invoice date, with 1.5%/month late interest.",
          firm:
            "Require 50% upfront deposit and 50% on milestone delivery, Net-15 from invoice receipt, with right to pause work on invoices >10 days overdue.",
        },
      },
      {
        id: "msa-killfee",
        section: "§ 10.1",
        title: "5-Day Termination for Convenience Without WIP Compensation",
        severity: "negotiate",
        category: "financial",
        excerpt:
          "Client may terminate this Agreement for convenience upon five (5) days notice, paying solely for Deliverables already granted Final Acceptance prior to termination date.",
        explanation:
          "If the client cancels in Week 7 right before Final Acceptance, you receive $0 for seven weeks of completed work.",
        dollarImpact: 7000,
        stance: "pushback",
        talkingPoint:
          "Require payment for all work-in-progress performed through termination date plus a 20% kill fee for reserved studio calendar.",
        marketNorm: "14-day notice + 100% WIP payment + 15%–25% kill fee",
        redlines: {
          collaborative:
            "Require 14 days notice and full payment for all work performed through the termination date.",
          balanced:
            "Require fourteen (14) days written notice, full prorated payment for all work-in-progress through termination, plus a 20% kill fee on remaining unbilled SOW value.",
          firm:
            "Require 14 days notice, non-refundable deposits, 100% WIP billing at $175/hr, plus 25% cancellation fee for reserved capacity.",
        },
      },
      {
        id: "msa-nda",
        section: "§ 12.1",
        title: "Mutual 3-Year Standard Confidentiality",
        severity: "standard",
        category: "legal",
        excerpt:
          "Mutual 3-year confidentiality covering non-public business and technical information.",
        explanation:
          "Clean, symmetrical, time-bounded NDA protecting both your pricing/methods and the client's roadmap.",
        dollarImpact: 0,
        stance: "accepted",
        talkingPoint: "Balanced mutual term—accept as written.",
        marketNorm: "Mutual 2–3 year confidentiality",
        redlines: {
          collaborative: "Accept as written.",
          balanced: "Accept as written.",
          firm: "Accept as written.",
        },
      },
    ],
    chatGptWall: `Here is a detailed review of your Master Services Agreement and Statement of Work with Northstar Commerce Group! As a freelancer or independent studio, reviewing MSAs carefully is critical because enterprise procurement templates are often heavily tilted toward the client. Here are the key issues I spotted:

**1. Payment Terms (§ 3.1) — High Cash Flow Risk**
Right now, the contract has 0% upfront payment, invoices only upon final acceptance, gives the client 14 business days to approve the invoice, and then pays Net-60 after approval. In practice, that means you could finish an 8-week project and wait nearly 3 more months to receive a single dollar. Many freelancers negotiate milestone payments (like 40% upfront, 30% midpoint, 30% completion) and shorter terms like Net-15 or Net-30.

**2. Unlimited Revisions & Subjective Acceptance (§ 4.3)**
Section 4.3 requires "unlimited revision cycles" until acceptance in the client's "sole subjective discretion." This is one of the biggest sources of scope creep in fixed-fee contracts. You should consider specifying a fixed number of revision rounds (usually 2) and objective acceptance criteria tied to the SOW, plus a deemed acceptance window (such as 5 business days).

**3. Intellectual Property Assignment (§ 6.1) — Background IP Danger**
Look closely at the wording: you are assigning not just the final deliverables, but also "any pre-existing libraries, frameworks, or reusable tools incorporated therein." If you use your own starter kits, design tokens, or helper scripts, this clause could technically transfer ownership of your own toolkit to the client! You'll want to carve out "Background IP" so you retain ownership and grant the client a license instead, and tie IP transfer to full payment.

**4. Uncapped Indemnification & Liability (§ 9.2)**
This is a major legal red flag. Agreeing to unlimited indemnification including "lost profits" and "consequential liabilities" on a $28,000 project could put your business at severe financial risk. Standard agency contracts cap total liability at the fees paid under the SOW and exclude consequential damages.

**5. Termination for Convenience (§ 10.1)**
Allowing termination on 5 days' notice while only paying for "Final Accepted" deliverables means if the project is cancelled in week 7, you might get paid nothing for your work in progress. Ask to be paid for all work completed to date plus a reasonable kill fee.

**6. Confidentiality (§ 12.1)**
The mutual 3-year confidentiality clause looks fair and standard.

**Summary:**
You definitely shouldn't sign this MSA as-is without redlines. Would you like me to draft redline wording for each clause, help prioritize which ones to push back on first, or write an email to their procurement team? Remember, I'm an AI assistant and not a substitute for qualified legal counsel.`,
  },
];

export function getPresetById(id: string): ContractDocument | undefined {
  return PRESET_CONTRACTS.find((p) => p.id === id);
}
