import mongoose from 'mongoose'

const sustainabilityReportSchema = new mongoose.Schema({
  reportId: { type: String, required: true, unique: true },
  userName: { type: String, default: 'Green Champion' },
  userEmail: { type: String, default: '' },
  inputs: {
    singleUseBottlesPerWeek: { type: Number, default: 7 },
    singleUseCupsPerWeek: { type: Number, default: 5 },
    plasticStrawsPerWeek: { type: Number, default: 3 },
    householdSize: { type: Number, default: 1 },
  },
  metrics: {
    annualPlasticsDiverted: { type: Number, required: true },
    annualCarbonSavedKg: { type: Number, required: true },
    annualWaterSavedLiters: { type: Number, required: true },
    annualFinancialSavingsINR: { type: Number, required: true },
    equivalentTreesPlanted: { type: Number, required: true },
  },
  assumptions: [{
    metric: String,
    assumption: String,
  }],
  recommendations: [{
    category: String,
    title: String,
    description: String,
    suggestedProduct: String,
    productId: String,
  }],
}, { timestamps: true })

export default mongoose.models.SustainabilityReport || mongoose.model('SustainabilityReport', sustainabilityReportSchema)

