import mongoose from 'mongoose'

const savedBusinessPlanSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  budget: { type: Number, required: true },
  location: { type: String, default: 'India' },
  experienceLevel: { type: String, default: 'Beginner' },
  businessType: { type: String, default: 'Home-based' },
  userInputs: {
    budget: Number,
    interests: String,
    businessType: String,
    targetMarket: String,
    preference: String,
    experienceLevel: String,
  },
  executiveSummary: { type: String, required: true },
  ideas: [{
    name: { type: String, required: true },
    tagline: { type: String, default: '' },
    initialInvestment: { type: String, required: true },
    operatingCosts: { type: String, required: true },
    equipmentMaterials: [{ type: String }],
    targetAudience: [{ type: String }],
    suggestedSellingPrice: { type: String, required: true },
    profitMargin: { type: String, required: true },
    assumptions: { type: String, required: true },
    marketingStrategy: [{ type: String }],
    competitorAnalysis: { type: String, default: '' },
    roadmap30Days: [{
      week: { type: String, required: true },
      tasks: [{ type: String }],
    }],
  }],
  userEmail: { type: String, default: '' },
  userName: { type: String, default: 'Eco Entrepreneur' },
}, { timestamps: true })

export default mongoose.models.SavedBusinessPlan || mongoose.model('SavedBusinessPlan', savedBusinessPlanSchema)

