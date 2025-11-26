export const mockProfile = {
  id: 1,
  name: 'Demo Farmer',
  email: 'farmer@example.com',
  phone: '0123456789',
  language: 'bn',
  badges: ['first_harvest'],
  batches: [1]
}

export const mockBatches = [
  {
    id: 1,
    ownerId: 1,
    name: 'Demo Paddy Batch',
    cropType: 'Paddy/Rice',
    estimatedWeightKg: 150,
    harvestDate: '2025-11-18',
    division: 'Dhaka',
    district: 'Dhaka',
    storageType: 'Jute Bag Stack',
    events: [],
    createdAt: new Date().toISOString()
  }
]
