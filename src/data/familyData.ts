export type Person = {
  id: string;
  name: string;
  gender: "male" | "female";
  image: string;
  fatherId?: string;
  motherId?: string;
  spouseIds?: string[];
  userId?: string; // linked user account (if any)
  dob?: string; // date of birth (ISO string)
};

export const initialFamilyData: Person[] = [
  // ── Generation 0 ──────────────────────────────────────────────
  {
    id: "1777798638465",
    name: "Bhikhabhai Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Bhikhabhai&backgroundColor=b6e3f4",
    spouseIds: ["1777798687683", "1777798666599"],
  },
  {
    id: "1777798687683",
    name: "Nanduben Visavadiya",
    gender: "female",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Nanduben&backgroundColor=ffd5dc",
    spouseIds: ["1777798638465"],
  },
  {
    id: "1777798666599",
    name: "Ramiben Visavadiya",
    gender: "female",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Ramiben&backgroundColor=ffd5dc",
    spouseIds: ["1777798638465"],
  },

  // ── Generation 1 ──────────────────────────────────────────────
  {
    id: "1777798713600",
    name: "Parshotambhai Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Parshotambhai&backgroundColor=b6e3f4",
    fatherId: "1777798638465",
    motherId: "1777798687683",
    spouseIds: ["1777798803300"],
  },
  {
    id: "1777798803300",
    name: "Jayaben Visavadiya",
    gender: "female",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Jayaben&backgroundColor=ffd5dc",
    spouseIds: ["1777798713600"],
  },
  {
    id: "1777798775767",
    name: "Bharatbhai Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Bharatbhai&backgroundColor=b6e3f4",
    fatherId: "1777798638465",
    motherId: "1777798666599",
    spouseIds: ["1777799101201"],
  },
  {
    id: "1777799101201",
    name: "Bhavna Visavadiya",
    gender: "female",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Bhavna&backgroundColor=ffd5dc",
    spouseIds: ["1777798775767"],
  },
  {
    id: "1777798739150",
    name: "Kiritbhai Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Kiritbhai&backgroundColor=b6e3f4",
    fatherId: "1777798638465",
    motherId: "1777798666599",
    spouseIds: ["1777799020201"],
  },
  {
    id: "1777799020201",
    name: "Kirtiben Visavadiya",
    gender: "female",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Kirtiben&backgroundColor=ffd5dc",
    spouseIds: ["1777798739150"],
  },

  // ── Generation 2 ──────────────────────────────────────────────
  {
    id: "1777798836100",
    name: "Tejal Devaliya",
    gender: "female",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Tejal&backgroundColor=ffd5dc",
    fatherId: "1777798713600",
    motherId: "1777798803300",
    spouseIds: [],
  },
  {
    id: "1777798891851",
    name: "Meghana Changegara",
    gender: "female",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Meghana&backgroundColor=ffd5dc",
    fatherId: "1777798713600",
    motherId: "1777798803300",
    spouseIds: [],
  },
  {
    id: "1777798936217",
    name: "Dipen Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Dipen&backgroundColor=b6e3f4",
    fatherId: "1777798713600",
    motherId: "1777798803300",
    spouseIds: ["1777798964200"],
  },
  {
    id: "1777798964200",
    name: "Pragna Visavadiya",
    gender: "female",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Pragna&backgroundColor=ffd5dc",
    spouseIds: ["1777798936217"],
  },
  {
    id: "1777799124617",
    name: "Chintan Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Chintan&backgroundColor=b6e3f4",
    fatherId: "1777798775767",
    motherId: "1777799101201",
    spouseIds: [],
  },
  {
    id: "1777799158151",
    name: "Bhushan Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Bhushan&backgroundColor=b6e3f4",
    fatherId: "1777798775767",
    motherId: "1777799101201",
    spouseIds: [],
  },
  {
    id: "1777799181184",
    name: "Devang Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Devang&backgroundColor=b6e3f4",
    fatherId: "1777798739150",
    motherId: "1777799020201",
    spouseIds: ["1777799226135"],
  },
  {
    id: "1777799226135",
    name: "Devangi Visavadiya",
    gender: "female",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Devangi&backgroundColor=ffd5dc",
    spouseIds: ["1777799181184"],
  },
  {
    id: "1777799248001",
    name: "Vrushik Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Vrushik&backgroundColor=b6e3f4",
    fatherId: "1777798739150",
    motherId: "1777799020201",
    spouseIds: [],
  },

  // ── Generation 3 ──────────────────────────────────────────────
  {
    id: "1777798982601",
    name: "Jiyansh Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Jiyansh&backgroundColor=b6e3f4",
    fatherId: "1777798936217",
    motherId: "1777798964200",
    spouseIds: [],
  },
  {
    id: "1777799265101",
    name: "Raghav Visavadiya",
    gender: "male",
    image:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=Raghav&backgroundColor=b6e3f4",
    fatherId: "1777799181184",
    motherId: "1777799226135",
    spouseIds: [],
  },
];
