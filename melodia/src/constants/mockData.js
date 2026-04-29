// ============================================================
// src/constants/mockData.js
// Users mock data for the music store
// ============================================================

export const MOCK_USERS = [
  {
    id: "u001",
    name: "Marcus Rodriguez",
    email: "marcus@example.com",
    password: "password123",
    role: "user",
    avatar: null,
    createdAt: "2024-01-10",
    addresses: [
      {
        id: "addr001",
        label: "Home",
        fullName: "Marcus Rodriguez",
        street: "123 Music Lane",
        city: "Nashville",
        state: "TN",
        zip: "37201",
        country: "US",
        phone: "+1 615-555-0192",
        isDefault: true,
      },
    ],
  },
  {
    id: "u002",
    name: "Admin User",
    email: "admin@justsoulfulstore.com",
    password: "admin123",
    role: "admin",
    avatar: null,
    createdAt: "2023-12-01",
    addresses: [],
  },
];
