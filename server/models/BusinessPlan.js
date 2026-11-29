import mongoose from 'mongoose'

const businessPlanSchema = new mongoose.Schema({
  userId: { type: String, default: 'guest-founder' },
  assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'FounderAssessment' },
  title: { type: String, required: true },
  category: { type: String, required: true },
  budget: { type: Number, required: true },
  operatingStructure: { type: String, default: 'Home-based' },
  location: { type: String, default: 'India' },
  executiveSummary: { type: String, required: true },
  isFeasible: { type: Boolean, default: true },
  feasibilityScore: { type: Number, default: 85 },
  ideas: [{
    id: { type: String },
    title: { type: String, required: true },
    name: { type: String, required: true },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    targetMarket: { type: String, default: '' },
    investmentEstimate: { type: String, required: true },
    totalCapexINR: { type: Number, required: true },
    equipmentBreakdown: [{
      item: { type: String },
      cost: { type: Number }
    }],
    budgetAllocation: {
      type: mongoose.Schema.Types.Mixed
    },
    unitEconomics: {
      wholesaleUnitCost: { type: String },
      suggestedRetailPrice: { type: String },
      grossMarginPercentage: { type: String },
      breakEvenUnitSales: { type: String },
      estimatedMonthlyNetProfit: { type: String },
      contributionMargin: { type: Number }
    },
    scenarios: {
      conservative: mongoose.Schema.Types.Mixed,
      base: mongoose.Schema.Types.Mixed,
      optimistic: mongoose.Schema.Types.Mixed
    },
    competitors: [{
      name: { type: String },
      type: { type: String },
      advantage: { type: String }
    }],
    suppliers: [{
      category: { type: String },
      recommendedSource: { type: String },
      verificationStatus: { type: String, default: 'Verified GreenSip Partner' }
    }],
    risks: [{
      risk: { type: String },
      mitigation: { type: String }
    }],
    marketingStrategy: { type: String },
    thirtyDayRoadmap: [{
      phase: { type: String },
      focus: { type: String },
      task: { type: String }
    }],
    ninetyDayRoadmap: [{
      month: { type: String },
      milestone: { type: String }
    }]
  }],
  modelVersions: {
    type: mongoose.Schema.Types.Mixed,
    default: () => ({
      feasibility: 'rf-feasibility-v1.2',
      pricingEngine: 'deterministic-v2.0'
    })
  }
}, { timestamps: true })

export default mongoose.models.BusinessPlan || mongoose.model('BusinessPlan', businessPlanSchema)
