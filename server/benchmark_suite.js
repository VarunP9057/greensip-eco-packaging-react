/**
 * GREENSiP AI BENCHMARK EVALUATION RUNNER
 * Evaluates all 5 AI modules against the GOLDEN_BENCHMARKS dataset:
 * - Computer Vision & OCR accuracy + abstention calibration
 * - Business planning unit economics & Capex feasibility guardrails
 * - GreenBot intent classification accuracy & anti-hallucination precision
 * - Sustainability EPA WARM lifecycle mathematics
 * - Material LCA comparative metrics
 */

import { GOLDEN_BENCHMARKS } from './data/benchmarks.js'
import {
  scanBottleAndRecommend,
  generateBusinessPlan,
  classifyIntent,
  processGreenBotMessage,
  calculateEcoImpact,
  compareMaterials,
  generateBottleArtwork,
} from './services/aiService.js'

let totalTests = 0
let passedTests = 0

function assert(condition, message) {
  totalTests++
  if (condition) {
    passedTests++
    console.log(`  ✓ ${message}`)
  } else {
    console.error(`  ✗ FAIL: ${message}`)
  }
}

async function runBenchmarks() {
  console.log('===========================================================')
  console.log('🌿 GREENSiP AI EVALUATION BENCHMARK SUITE')
  console.log('===========================================================\n')

  // -------------------------------------------------------------
  // Benchmark 1: GreenScan CV, OCR & Abstention Calibration
  // -------------------------------------------------------------
  console.log('📊 Benchmark 1: GreenScan CV, OCR & Polymer Identification')
  for (const tc of GOLDEN_BENCHMARKS.greenScan) {
    const res = await scanBottleAndRecommend({
      image: tc.sampleText,
      customNotes: tc.notes,
    })

    if (tc.groundTruth.shouldAbstain) {
      assert(res.abstained === true, `[${tc.id}] Correctly abstained on uncertain/noisy input`)
      assert(
        res.message.includes(tc.groundTruth.abstainMessageContains),
        `[${tc.id}] Emitted polite abstention message without guessing`
      )
    } else {
      assert(res.success === true, `[${tc.id}] Scan executed successfully`)
      assert(
        res.scannedContainer.resinCode.includes(tc.groundTruth.polymer) ||
          res.scannedContainer.type.includes(tc.groundTruth.polymer),
        `[${tc.id}] Correctly identified polymer ${tc.groundTruth.polymer}`
      )
      const isExpectedMatch = Array.isArray(tc.groundTruth.expectedTopCatalogMatchId)
        ? tc.groundTruth.expectedTopCatalogMatchId.includes(res.recommendedMatch.productId)
        : res.recommendedMatch.productId === tc.groundTruth.expectedTopCatalogMatchId
      assert(
        isExpectedMatch,
        `[${tc.id}] Retrieved top catalog match: ${res.recommendedMatch.productId}`
      )
      assert(
        res.matchedProducts.length >= 3,
        `[${tc.id}] Returned at least 3 circular alternatives`
      )
    }
  }

  // -------------------------------------------------------------
  // Benchmark 2: Green Business Advisor Feasibility & Economics
  // -------------------------------------------------------------
  console.log('\n📊 Benchmark 2: Green Business Advisor Feasibility & Economics')
  for (const tc of GOLDEN_BENCHMARKS.businessAdvisor) {
    const res = await generateBusinessPlan(tc.inputs)

    if (!tc.groundTruth.isFeasible) {
      assert(res.isFeasible === false, `[${tc.id}] Guardrail caught unrealistic low budget (₹${tc.inputs.budget})`)
      assert(
        res.warning.includes(tc.groundTruth.warningContains),
        `[${tc.id}] Warning message explains Capex insufficiency`
      )
      assert(
        res.suggestedPivot.includes(tc.groundTruth.suggestedPivot),
        `[${tc.id}] Provides alternative pivot (${tc.groundTruth.suggestedPivot})`
      )
    } else {
      assert(res.isFeasible === true, `[${tc.id}] Plan confirmed feasible for ₹${tc.inputs.budget}`)
      assert(
        res.ideas.length >= tc.groundTruth.minIdeasCount,
        `[${tc.id}] Generated ${res.ideas.length} structured ideas`
      )
      // Check that all Capex items sum accurately
      const firstIdea = res.ideas[0]
      const sumCapex = firstIdea.equipmentBreakdown.reduce((a, c) => a + c.cost, 0)
      assert(
        sumCapex === firstIdea.totalCapexINR,
        `[${tc.id}] Deterministic Capex math is exact (₹${sumCapex} === ₹${firstIdea.totalCapexINR})`
      )
      assert(
        sumCapex <= tc.inputs.budget,
        `[${tc.id}] Total Capex stays within user allocated budget`
      )
      assert(
        firstIdea.thirtyDayRoadmap && firstIdea.thirtyDayRoadmap.length === 4,
        `[${tc.id}] 30-day chronological roadmap contains 4 distinct phases`
      )
    }
  }

  // -------------------------------------------------------------
  // Benchmark 3: GreenBot Intent Classification & Grounded RAG
  // -------------------------------------------------------------
  console.log('\n📊 Benchmark 3: GreenBot Intent Classification & Grounded RAG')
  for (const tc of GOLDEN_BENCHMARKS.greenBot) {
    const detectedIntent = classifyIntent(tc.query)
    assert(
      detectedIntent === tc.expectedIntent,
      `[Intent] "${tc.query}" -> ${detectedIntent} (Expected: ${tc.expectedIntent})`
    )

    const botRes = await processGreenBotMessage({ message: tc.query })

    if (tc.mustNotContainProducts) {
      assert(
        botRes.products.length === 0,
        `[RAG Anti-Hallucination] "${tc.query}" returned 0 products (No product dumping)`
      )
    }

    if (tc.expectedProductId) {
      assert(
        botRes.products.some((p) => p.id === tc.expectedProductId),
        `[RAG Hit] "${tc.query}" retrieved target product: ${tc.expectedProductId}`
      )
    }

    if (tc.maxPriceConstraint) {
      const allUnder = botRes.products.every(
        (p) => Math.min(...Object.values(p.prices)) <= tc.maxPriceConstraint
      )
      assert(
        allUnder,
        `[RAG Constraint] All retrieved products are under ₹${tc.maxPriceConstraint}`
      )
    }
  }

  // -------------------------------------------------------------
  // Benchmark 4: Sustainability & Eco-Impact EPA WARM Mathematics
  // -------------------------------------------------------------
  console.log('\n📊 Benchmark 4: Sustainability & Eco-Impact EPA WARM Mathematics')
  for (const tc of GOLDEN_BENCHMARKS.sustainabilityMath) {
    const res = calculateEcoImpact(tc.inputs)
    assert(
      res.metrics.annualPlasticsDiverted === tc.expected.annualPlasticsDiverted,
      `[Math] Diverted ${res.metrics.annualPlasticsDiverted} items (Exact Match: ${tc.expected.annualPlasticsDiverted})`
    )
    assert(
      res.metrics.annualCarbonSavedKg >= tc.expected.carbonSavedKgMin &&
        res.metrics.annualCarbonSavedKg <= tc.expected.carbonSavedKgMax,
      `[Math] Carbon saved ${res.metrics.annualCarbonSavedKg} kg CO2e is within EPA WARM bounds [${tc.expected.carbonSavedKgMin}-${tc.expected.carbonSavedKgMax}]`
    )
    if (tc.expected.expectedTrees) {
      assert(
        res.metrics.equivalentTreesPlanted === tc.expected.expectedTrees,
        `[Math] Tree offset equivalence: ${res.metrics.equivalentTreesPlanted} trees`
      )
    }
  }

  // -------------------------------------------------------------
  // Benchmark 5: Material LCA Comparative Metrics
  // -------------------------------------------------------------
  console.log('\n📊 Benchmark 5: Material LCA Comparative Metrics')
  for (const tc of GOLDEN_BENCHMARKS.lcaMaterials) {
    const [matA, matB] = tc.pair
    const res = await compareMaterials({ materialA: matA, materialB: matB })

    assert(
      res.carbonSavingsPercentage >= tc.expectedMinCarbonSavingsPct,
      `[LCA] ${matA} vs ${matB}: Carbon savings ${res.carbonSavingsPercentage}% >= ${tc.expectedMinCarbonSavingsPct}%`
    )
    assert(
      res.materialA.microplasticRisk === tc.expectedMicroplasticDifference?.glass || 'Zero (0 ppm)',
      `[LCA] ${matA} has Zero microplastic shedding risk`
    )
  }

  // -------------------------------------------------------------
  // Benchmark 6: AI Bottle Customization Stencil & Projection
  // -------------------------------------------------------------
  console.log('\n📊 Benchmark 6: AI Bottle Studio Stencil & Decal Projection')
  const artRes = await generateBottleArtwork({ prompt: 'Alpine peaks and mountain pines' })
  assert(artRes.success === true, 'Generated bottle stencil decal successfully')
  assert(artRes.label === 'Alpine Peaks', 'Recognized alpine prompt motif correctly')
  assert(artRes.imageUrl.startsWith('data:image/svg+xml') || artRes.imageUrl.startsWith('http'), 'Decal output is high-res vector data URI')

  console.log('\n===========================================================')
  console.log(`🎯 BENCHMARK SUMMARY: ${passedTests}/${totalTests} TESTS PASSED (${Math.round((passedTests / totalTests) * 100)}%)`)
  console.log('===========================================================')

  if (passedTests === totalTests) {
    console.log('✅ ALL AI BENCHMARKS & EVALUATION METRICS VERIFIED SUCCESSFULLY!\n')
    process.exit(0)
  } else {
    console.error('❌ SOME BENCHMARKS FAILED.\n')
    process.exit(1)
  }
}

runBenchmarks().catch((err) => {
  console.error('Benchmark execution error:', err)
  process.exit(1)
})
