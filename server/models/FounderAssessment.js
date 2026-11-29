import mongoose from 'mongoose'

const founderAssessmentSchema = new mongoose.Schema({
  userId: { type: String, default: 'guest-founder' },
  budget: { type: Number, required: true, min: 1000 },
  interests: [{ type: String }],
  operatingStructure: { type: String, default: 'Home-based' },
  location: {
    country: { type: String, default: 'India' },
    state: { type: String, default: 'Maharashtra' },
    city: { type: String, default: 'Mumbai' },
    locality: { type: String, default: '' },
    targetCustomer: { type: String, default: 'Eco-conscious cafes and urban consumers' }
  },
  operationalPreference: { type: String, default: 'Online / Direct-to-Consumer' },
  experience: { type: String, default: 'Beginner' },
  additionalDetails: {
    skills: [{ type: String }],
    hoursPerDay: { type: Number, default: 4 },
    teamSize: { type: Number, default: 1 },
    riskTolerance: { type: String, default: 'Moderate' },
    launchTimeframe: { type: String, default: '30 Days' }
  }
}, { timestamps: true })

export default mongoose.models.FounderAssessment || mongoose.model('FounderAssessment', founderAssessmentSchema)
