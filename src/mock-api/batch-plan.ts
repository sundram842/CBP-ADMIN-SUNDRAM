export const batchPlans = {
  data: [
    {
      title: 'current term',
      default: true,
      applicableBatches: [],
      basePrice: 500,
      finalPrice: 500,
      from: '2023-12-30T00:00:00',
      to: '2024-04-30T00:00:00',
    },
    {
      title: '3 Months',
      default: false,
      applicableBatches: [
        {
          batchId: 1,
          code: 'B001',
          title: 'bollywood',
          from: '2023-12-30T00:00:00',
          to: '2023-12-30T00:00:00',
          price: 100,
        },
        {
          batchId: 2,
          code: 'F001',
          title: 'free-style',
          price: 100,
        },
      ],
      discountType: 'flat',
      discountValue: 10,
      basePrice: 800,
      finalPrice: 600,
      from: '2023-12-10T00:00:00',
      to: '2024-06-10T00:00:00',
    },
  ],
};
