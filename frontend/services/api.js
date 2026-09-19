export const api = {
  auth: {
    login: async () => ({ success: true, token: 'mock-jwt-token' }),
    signup: async () => ({ success: true, token: 'mock-jwt-token' }),
    forgotPassword: async () => ({ success: true, message: 'Reset link sent to your email.' }),
  },
  dashboard: {
    summary: async () => ({
      income: 128000,
      spending: 48250,
      savings: 31500,
      creditScore: 742,
    }),
  },
  loans: {
    list: async () => [
      { id: 1, amount: 250000, tenure: 36, status: 'Approved', emi: 8250 },
      { id: 2, amount: 500000, tenure: 60, status: 'Disbursed', emi: 10600 },
    ],
  },
};
