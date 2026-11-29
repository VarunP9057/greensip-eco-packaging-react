/**
 * GreenSip AI Evaluation Benchmarks & Golden Test Sets
 * Ground truth datasets for evaluating:
 * 1. GreenScan CV & OCR Polymer Classifier & Vector Matcher
 * 2. Green Business Advisor Feasibility & Unit Economics
 * 3. GreenBot Intent Classification & Grounded RAG
 * 4. Sustainability & Eco-Impact LCA Mathematical Engine
 * 5. AI Bottle Customization Stencil & Projection Engine
 */

export const GOLDEN_BENCHMARKS = {
  // 1. GreenScan Golden Test Cases (Polymer, Resin Code, Text, Expected Match)
  greenScan: [
    {
      id: 'scan_01_pet_mineral',
      description: '500ml Commercial PET Mineral Water Bottle with visible recycling code',
      sampleText: 'Bisleri 500ml PETE 1 Packaged Drinking Water',
      notes: 'clear plastic bottle with green cap',
      groundTruth: {
        polymer: 'PET',
        resinCode: '#1 PET / PETE',
        recyclable: true,
        degradationYears: 450,
        expectedTopCatalogMatchId: 'paper-bottle',
        expectedMinCarbonSavingsPct: 75,
      },
    },
    {
      id: 'scan_02_hdpe_shaker',
      description: '1000ml HDPE Gym Shaker Bottle',
      sampleText: '1000ml Sports Shaker HDPE 2 BPA Free',
      notes: 'gym shaker plastic',
      groundTruth: {
        polymer: 'HDPE',
        resinCode: '#2 HDPE',
        recyclable: true,
        degradationYears: 400,
        expectedTopCatalogMatchId: 'glass-travel',
        expectedMinCarbonSavingsPct: 70,
      },
    },
    {
      id: 'scan_03_poly_coffee_cup',
      description: 'Disposable takeaway coffee cup with polyethylene inner lining',
      sampleText: 'Cafe Latte Starbucks Paper Cup Plastic Lining Caution Hot',
      notes: 'takeaway coffee cup',
      groundTruth: {
        polymer: 'Poly-Coated',
        resinCode: '#7 OTHER',
        recyclable: false,
        degradationYears: 30,
        expectedTopCatalogMatchId: ['paper-cup', 'edible-cup'],
        expectedMinCarbonSavingsPct: 80,
      },
    },
    {
      id: 'scan_04_unknown_noisy',
      description: 'Heavily obscured, blurry plastic fragment with no label or resin code',
      sampleText: '',
      notes: 'unclear blurry fragment',
      groundTruth: {
        shouldAbstain: true,
        abstainMessageContains: 'couldn\'t confidently identify',
      },
    },
  ],

  // 2. Green Business Advisor Golden Test Cases
  businessAdvisor: [
    {
      id: 'biz_01_campus_popup',
      inputs: {
        budget: 15000,
        interests: 'Campus hydration and sustainable coffee cups',
        businessType: 'Pop-up / Retail Stall',
        targetMarket: 'College Campuses & Cafes',
      },
      groundTruth: {
        isFeasible: true,
        minIdeasCount: 3,
        maxBudgetVariancePct: 15, // Total startup Capex must be within budget
        expectedKeywords: ['Pop-Up', 'Wholesale', 'Roadmap'],
      },
    },
    {
      id: 'biz_02_unrealistic_low_budget',
      inputs: {
        budget: 1000,
        interests: 'Setting up automated industrial bottle manufacturing factory',
        businessType: 'Large Scale Manufacturing',
        targetMarket: 'National Export',
      },
      groundTruth: {
        isFeasible: false,
        warningContains: 'insufficient',
        suggestedPivot: 'Micro-retailing',
      },
    },
    {
      id: 'biz_03_gifting_studio',
      inputs: {
        budget: 50000,
        interests: 'Corporate luxury zero-waste eco-gifting',
        businessType: 'Online / Direct-to-Consumer',
        targetMarket: 'Tech Companies & Weddings',
      },
      groundTruth: {
        isFeasible: true,
        minIdeasCount: 3,
        expectedMinGrossMarginPct: 35,
      },
    },
  ],

  // 3. GreenBot Intent Classification & Grounded RAG Test Cases
  greenBot: [
    {
      query: 'Hi',
      expectedIntent: 'GREETING',
      mustNotContainProducts: true,
      expectedReplyKeywords: ['Hello', 'Welcome to GreenSip'],
    },
    {
      query: 'Good morning, how does this shop work?',
      expectedIntent: 'GREETING',
      mustNotContainProducts: true,
      expectedReplyKeywords: ['Welcome', 'GreenSip'],
    },
    {
      query: 'Show me paper bottles under 500',
      expectedIntent: 'PRODUCT_SEARCH',
      expectedProductId: 'paper-bottle',
      maxPriceConstraint: 500,
      disallowHallucinations: true,
    },
    {
      query: 'Compare paper bottle vs glass bottle',
      expectedIntent: 'PRODUCT_COMPARE',
      expectedKeywords: ['Borosilicate', 'Unbleached', '1-year', '1-day'],
    },
    {
      query: 'Do you sell nylon umbrellas and plastic raincoats?',
      expectedIntent: 'OUT_OF_CATALOG',
      expectedReplyKeywords: ['No match found', 'exclusively'],
      mustNotContainProducts: true,
    },
    {
      query: 'What is the carbon footprint difference between glass and plastic?',
      expectedIntent: 'SUSTAINABILITY_QUERY',
      expectedKeywords: ['CO2', 'emissions', 'lifecycle'],
    },
  ],

  // 4. Sustainability & LCA Math Benchmark (EPA WARM Baseline)
  sustainabilityMath: [
    {
      inputs: { bottlesPerWeek: 7, cupsPerWeek: 5, strawsPerWeek: 4, householdSize: 1 },
      expected: {
        // Annual items = (7 + 5 + 4) * 52 * 1 = 832 items
        annualPlasticsDiverted: 832,
        // Carbon: 7*52*0.0828 + 5*52*0.0426 + 4*52*0.0048 = 30.1392 + 11.076 + 0.9984 = 42.21 kg
        carbonSavedKgMin: 40,
        carbonSavedKgMax: 45,
        // Water: 7*52*1.4 = 509.6 L
        waterSavedLitersMin: 500,
        waterSavedLitersMax: 520,
        // Trees: 42.21 / 21.8 ~ 2 trees
        expectedTrees: 2,
      },
    },
    {
      inputs: { bottlesPerWeek: 21, cupsPerWeek: 14, strawsPerWeek: 7, householdSize: 3 },
      expected: {
        // (21 + 14 + 7) * 52 * 3 = 42 * 156 = 6552 items
        annualPlasticsDiverted: 6552,
        carbonSavedKgMin: 350,
        carbonSavedKgMax: 380,
      },
    },
  ],

  // 5. Material LCA Ground Truth Pairs
  lcaMaterials: [
    {
      pair: ['glass', 'plastic'],
      expectedWinner: 'glass',
      expectedMinCarbonSavingsPct: 60,
      expectedMicroplasticDifference: { glass: 'Zero', plastic: 'High' },
    },
    {
      pair: ['paper', 'plastic'],
      expectedWinner: 'paper',
      expectedMinCarbonSavingsPct: 75,
      expectedDegradation: { paper: '90-180 days', plastic: '450 years' },
    },
  ],
}
