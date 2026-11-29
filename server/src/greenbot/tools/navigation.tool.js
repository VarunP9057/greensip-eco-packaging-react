export function executeNavigation(targetPath = '/') {
  const titles = {
    '/bottle-studio': 'Launch 3D Customization Studio',
    '/greenscan': 'Launch GreenScan AI™ Bottle Scanner',
    '/ai-business-advisor': 'Launch AI Business Advisor',
    '/eco-advisor': 'Open Eco-Advisor LCA Calculator',
    '/orders': 'Go to Order Tracking',
    '/about': 'Read Our Story',
    '/faq': 'Visit Help & FAQ',
    '/shop': 'Browse All Products',
  }

  const label = titles[targetPath] || 'Open Link'
  return {
    actions: [
      {
        label: `${label} →`,
        type: 'navigate',
        payload: { path: targetPath },
      },
    ],
  }
}

export default { executeNavigation }
