export type Role = 'BAT' | 'BOWL' | 'AR' | 'WK';

export interface PlayerStats {
  matches: number;
  runs?: number;
  average?: number;
  strikeRate?: number;
  wickets?: number;
  economy?: number;
}

export interface Player {
  id: number;
  name: string;
  role: Role;
  price: number;
  team: string;
  stats: PlayerStats;
}

const pseudoRandom = (seed: number) => {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
};

const generateStats = (id: number, role: Role, price: number): PlayerStats => {
  const rand1 = pseudoRandom(id);
  const rand2 = pseudoRandom(id + 1000);
  const rand3 = pseudoRandom(id + 2000);
  
  const matches = Math.floor(rand1 * 50) + 20 + Math.floor(price * 5);
  const stats: PlayerStats = { matches };
  
  if (role === 'BAT' || role === 'WK' || role === 'AR') {
    stats.runs = Math.floor(matches * (15 + rand2 * 15) * (price / 8));
    stats.average = +(20 + rand3 * 20 + (price > 9 ? 10 : 0)).toFixed(1);
    stats.strikeRate = +(120 + rand1 * 40 + (price > 9 ? 10 : 0)).toFixed(1);
  }
  
  if (role === 'BOWL' || role === 'AR') {
    stats.wickets = Math.floor(matches * (0.5 + rand2 * 0.8) * (price / 8));
    stats.economy = +(7.0 + rand3 * 2.5 - (price > 9 ? 1.0 : 0)).toFixed(2);
  }
  
  return stats;
};

const RAW_PLAYERS: Omit<Player, 'stats'>[] = [
  // CSK
  { id: 1, name: "MS Dhoni", role: "WK", price: 8.5, team: "CSK" },
  { id: 2, name: "Ruturaj Gaikwad", role: "BAT", price: 10.0, team: "CSK" },
  { id: 3, name: "Ravindra Jadeja", role: "AR", price: 10.0, team: "CSK" },
  { id: 4, name: "Matheesha Pathirana", role: "BOWL", price: 9.5, team: "CSK" },
  { id: 5, name: "Shivam Dube", role: "AR", price: 8.5, team: "CSK" },
  { id: 6, name: "Deepak Chahar", role: "BOWL", price: 8.0, team: "CSK" },
  { id: 7, name: "Ajinkya Rahane", role: "BAT", price: 7.0, team: "CSK" },
  { id: 8, name: "Shardul Thakur", role: "AR", price: 7.5, team: "CSK" },
  { id: 9, name: "Tushar Deshpande", role: "BOWL", price: 6.5, team: "CSK" },
  { id: 10, name: "Maheesh Theekshana", role: "BOWL", price: 8.0, team: "CSK" },
  { id: 11, name: "Sameer Rizvi", role: "BAT", price: 5.0, team: "CSK" },
  { id: 12, name: "Mukesh Choudhary", role: "BOWL", price: 5.5, team: "CSK" },
  { id: 13, name: "Devon Conway", role: "BAT", price: 9.5, team: "CSK" },
  { id: 14, name: "Moeen Ali", role: "AR", price: 8.0, team: "CSK" },
  { id: 15, name: "Mitchell Santner", role: "AR", price: 7.0, team: "CSK" },

  // MI
  { id: 16, name: "Rohit Sharma", role: "BAT", price: 10.5, team: "MI" },
  { id: 17, name: "Jasprit Bumrah", role: "BOWL", price: 11.5, team: "MI" },
  { id: 18, name: "Hardik Pandya", role: "AR", price: 10.5, team: "MI" },
  { id: 19, name: "Suryakumar Yadav", role: "BAT", price: 11.5, team: "MI" },
  { id: 20, name: "Ishan Kishan", role: "WK", price: 9.0, team: "MI" },
  { id: 21, name: "Tim David", role: "BAT", price: 8.5, team: "MI" },
  { id: 22, name: "Tilak Varma", role: "BAT", price: 8.5, team: "MI" },
  { id: 23, name: "Piyush Chawla", role: "BOWL", price: 7.0, team: "MI" },
  { id: 24, name: "Akash Madhwal", role: "BOWL", price: 6.5, team: "MI" },
  { id: 25, name: "Nehal Wadhera", role: "BAT", price: 6.0, team: "MI" },
  { id: 26, name: "Romario Shepherd", role: "AR", price: 7.0, team: "MI" },
  { id: 27, name: "Gerald Coetzee", role: "BOWL", price: 8.0, team: "MI" },
  { id: 28, name: "Nuwan Thushara", role: "BOWL", price: 7.0, team: "MI" },
  { id: 29, name: "Mohammad Nabi", role: "AR", price: 7.0, team: "MI" },
  { id: 30, name: "Naman Dhir", role: "AR", price: 4.5, team: "MI" },

  // RCB
  { id: 31, name: "Virat Kohli", role: "BAT", price: 11.5, team: "RCB" },
  { id: 32, name: "Faf du Plessis", role: "BAT", price: 10.0, team: "RCB" },
  { id: 33, name: "Glenn Maxwell", role: "AR", price: 10.0, team: "RCB" },
  { id: 34, name: "Mohammed Siraj", role: "BOWL", price: 9.0, team: "RCB" },
  { id: 35, name: "Dinesh Karthik", role: "WK", price: 8.0, team: "RCB" },
  { id: 36, name: "Rajat Patidar", role: "BAT", price: 8.5, team: "RCB" },
  { id: 37, name: "Cameron Green", role: "AR", price: 9.0, team: "RCB" },
  { id: 38, name: "Will Jacks", role: "AR", price: 8.5, team: "RCB" },
  { id: 39, name: "Lockie Ferguson", role: "BOWL", price: 8.0, team: "RCB" },
  { id: 40, name: "Yash Dayal", role: "BOWL", price: 7.0, team: "RCB" },
  { id: 41, name: "Karn Sharma", role: "BOWL", price: 6.5, team: "RCB" },
  { id: 42, name: "Mahipal Lomror", role: "AR", price: 5.5, team: "RCB" },
  { id: 43, name: "Anuj Rawat", role: "WK", price: 5.0, team: "RCB" },
  { id: 44, name: "Reece Topley", role: "BOWL", price: 7.5, team: "RCB" },
  { id: 45, name: "Vijaykumar Vyshak", role: "BOWL", price: 5.5, team: "RCB" },

  // KKR
  { id: 46, name: "Shreyas Iyer", role: "BAT", price: 9.5, team: "KKR" },
  { id: 47, name: "Andre Russell", role: "AR", price: 10.5, team: "KKR" },
  { id: 48, name: "Sunil Narine", role: "AR", price: 10.5, team: "KKR" },
  { id: 49, name: "Rinku Singh", role: "BAT", price: 9.0, team: "KKR" },
  { id: 50, name: "Mitchell Starc", role: "BOWL", price: 9.5, team: "KKR" },
  { id: 51, name: "Varun Chakaravarthy", role: "BOWL", price: 8.5, team: "KKR" },
  { id: 52, name: "Venkatesh Iyer", role: "AR", price: 8.0, team: "KKR" },
  { id: 53, name: "Nitish Rana", role: "BAT", price: 8.0, team: "KKR" },
  { id: 54, name: "Phil Salt", role: "WK", price: 9.0, team: "KKR" },
  { id: 55, name: "Harshit Rana", role: "BOWL", price: 7.5, team: "KKR" },
  { id: 56, name: "Vaibhav Arora", role: "BOWL", price: 6.5, team: "KKR" },
  { id: 57, name: "Suyash Sharma", role: "BOWL", price: 6.5, team: "KKR" },
  { id: 58, name: "Manish Pandey", role: "BAT", price: 5.5, team: "KKR" },
  { id: 59, name: "Rahmanullah Gurbaz", role: "WK", price: 7.5, team: "KKR" },
  { id: 60, name: "Angkrish Raghuvanshi", role: "BAT", price: 5.0, team: "KKR" },

  // SRH
  { id: 61, name: "Pat Cummins", role: "BOWL", price: 10.0, team: "SRH" },
  { id: 62, name: "Travis Head", role: "BAT", price: 10.5, team: "SRH" },
  { id: 63, name: "Heinrich Klaasen", role: "WK", price: 10.5, team: "SRH" },
  { id: 64, name: "Abhishek Sharma", role: "AR", price: 9.0, team: "SRH" },
  { id: 65, name: "Bhuvneshwar Kumar", role: "BOWL", price: 8.5, team: "SRH" },
  { id: 66, name: "T Natarajan", role: "BOWL", price: 8.0, team: "SRH" },
  { id: 67, name: "Aiden Markram", role: "BAT", price: 8.5, team: "SRH" },
  { id: 68, name: "Nitish Kumar Reddy", role: "AR", price: 7.5, team: "SRH" },
  { id: 69, name: "Shahbaz Ahmed", role: "AR", price: 7.0, team: "SRH" },
  { id: 70, name: "Washington Sundar", role: "AR", price: 7.0, team: "SRH" },
  { id: 71, name: "Mayank Agarwal", role: "BAT", price: 7.0, team: "SRH" },
  { id: 72, name: "Rahul Tripathi", role: "BAT", price: 7.0, team: "SRH" },
  { id: 73, name: "Jaydev Unadkat", role: "BOWL", price: 6.0, team: "SRH" },
  { id: 74, name: "Umran Malik", role: "BOWL", price: 6.5, team: "SRH" },
  { id: 75, name: "Fazalhaq Farooqi", role: "BOWL", price: 7.5, team: "SRH" },

  // RR
  { id: 76, name: "Sanju Samson", role: "WK", price: 10.0, team: "RR" },
  { id: 77, name: "Jos Buttler", role: "WK", price: 10.5, team: "RR" },
  { id: 78, name: "Yashasvi Jaiswal", role: "BAT", price: 10.0, team: "RR" },
  { id: 79, name: "Trent Boult", role: "BOWL", price: 9.5, team: "RR" },
  { id: 80, name: "Yuzvendra Chahal", role: "BOWL", price: 9.0, team: "RR" },
  { id: 81, name: "Riyan Parag", role: "BAT", price: 8.5, team: "RR" },
  { id: 82, name: "Ravichandran Ashwin", role: "AR", price: 8.5, team: "RR" },
  { id: 83, name: "Avesh Khan", role: "BOWL", price: 7.5, team: "RR" },
  { id: 84, name: "Sandeep Sharma", role: "BOWL", price: 7.5, team: "RR" },
  { id: 85, name: "Dhruv Jurel", role: "WK", price: 7.5, team: "RR" },
  { id: 86, name: "Shimron Hetmyer", role: "BAT", price: 8.0, team: "RR" },
  { id: 87, name: "Rovman Powell", role: "BAT", price: 7.5, team: "RR" },
  { id: 88, name: "Nandre Burger", role: "BOWL", price: 7.0, team: "RR" },
  { id: 89, name: "Navdeep Saini", role: "BOWL", price: 5.5, team: "RR" },
  { id: 90, name: "Kuldeep Sen", role: "BOWL", price: 5.5, team: "RR" },

  // DC
  { id: 91, name: "Rishabh Pant", role: "WK", price: 10.0, team: "DC" },
  { id: 92, name: "David Warner", role: "BAT", price: 9.5, team: "DC" },
  { id: 93, name: "Axar Patel", role: "AR", price: 9.0, team: "DC" },
  { id: 94, name: "Kuldeep Yadav", role: "BOWL", price: 9.0, team: "DC" },
  { id: 95, name: "Jake Fraser-McGurk", role: "BAT", price: 9.0, team: "DC" },
  { id: 96, name: "Tristan Stubbs", role: "WK", price: 8.5, team: "DC" },
  { id: 97, name: "Mitchell Marsh", role: "AR", price: 8.5, team: "DC" },
  { id: 98, name: "Anrich Nortje", role: "BOWL", price: 8.5, team: "DC" },
  { id: 99, name: "Khaleel Ahmed", role: "BOWL", price: 7.5, team: "DC" },
  { id: 100, name: "Mukesh Kumar", role: "BOWL", price: 7.5, team: "DC" },
  { id: 101, name: "Prithvi Shaw", role: "BAT", price: 7.0, team: "DC" },
  { id: 102, name: "Ishant Sharma", role: "BOWL", price: 6.5, team: "DC" },
  { id: 103, name: "Abishek Porel", role: "WK", price: 6.5, team: "DC" },
  { id: 104, name: "Lalit Yadav", role: "AR", price: 5.5, team: "DC" },
  { id: 105, name: "Yash Dhull", role: "BAT", price: 4.5, team: "DC" },

  // PBKS
  { id: 106, name: "Shikhar Dhawan", role: "BAT", price: 9.0, team: "PBKS" },
  { id: 107, name: "Sam Curran", role: "AR", price: 9.5, team: "PBKS" },
  { id: 108, name: "Kagiso Rabada", role: "BOWL", price: 9.0, team: "PBKS" },
  { id: 109, name: "Arshdeep Singh", role: "BOWL", price: 8.5, team: "PBKS" },
  { id: 110, name: "Liam Livingstone", role: "AR", price: 9.0, team: "PBKS" },
  { id: 111, name: "Jonny Bairstow", role: "WK", price: 8.5, team: "PBKS" },
  { id: 112, name: "Shashank Singh", role: "BAT", price: 8.0, team: "PBKS" },
  { id: 113, name: "Ashutosh Sharma", role: "BAT", price: 7.5, team: "PBKS" },
  { id: 114, name: "Harshal Patel", role: "BOWL", price: 8.0, team: "PBKS" },
  { id: 115, name: "Jitesh Sharma", role: "WK", price: 7.5, team: "PBKS" },
  { id: 116, name: "Prabhsimran Singh", role: "BAT", price: 7.0, team: "PBKS" },
  { id: 117, name: "Rahul Chahar", role: "BOWL", price: 7.0, team: "PBKS" },
  { id: 118, name: "Sikandar Raza", role: "AR", price: 7.5, team: "PBKS" },
  { id: 119, name: "Harpreet Brar", role: "AR", price: 6.5, team: "PBKS" },
  { id: 120, name: "Nathan Ellis", role: "BOWL", price: 7.0, team: "PBKS" },

  // LSG
  { id: 121, name: "KL Rahul", role: "WK", price: 10.0, team: "LSG" },
  { id: 122, name: "Nicholas Pooran", role: "WK", price: 10.0, team: "LSG" },
  { id: 123, name: "Marcus Stoinis", role: "AR", price: 9.0, team: "LSG" },
  { id: 124, name: "Quinton de Kock", role: "WK", price: 9.0, team: "LSG" },
  { id: 125, name: "Ravi Bishnoi", role: "BOWL", price: 8.5, team: "LSG" },
  { id: 126, name: "Mayank Yadav", role: "BOWL", price: 8.0, team: "LSG" },
  { id: 127, name: "Krunal Pandya", role: "AR", price: 8.0, team: "LSG" },
  { id: 128, name: "Ayush Badoni", role: "BAT", price: 7.0, team: "LSG" },
  { id: 129, name: "Mohsin Khan", role: "BOWL", price: 7.5, team: "LSG" },
  { id: 130, name: "Naveen-ul-Haq", role: "BOWL", price: 7.5, team: "LSG" },
  { id: 131, name: "Deepak Hooda", role: "BAT", price: 7.0, team: "LSG" },
  { id: 132, name: "Devdutt Padikkal", role: "BAT", price: 7.0, team: "LSG" },
  { id: 133, name: "Amit Mishra", role: "BOWL", price: 6.5, team: "LSG" },
  { id: 134, name: "Yash Thakur", role: "BOWL", price: 7.0, team: "LSG" },
  { id: 135, name: "Prerak Mankad", role: "AR", price: 4.5, team: "LSG" },

  // GT
  { id: 136, name: "Shubman Gill", role: "BAT", price: 10.5, team: "GT" },
  { id: 137, name: "Rashid Khan", role: "BOWL", price: 10.5, team: "GT" },
  { id: 138, name: "Mohammed Shami", role: "BOWL", price: 9.5, team: "GT" },
  { id: 139, name: "David Miller", role: "BAT", price: 9.0, team: "GT" },
  { id: 140, name: "Sai Sudharsan", role: "BAT", price: 8.5, team: "GT" },
  { id: 141, name: "Rahul Tewatia", role: "AR", price: 8.0, team: "GT" },
  { id: 142, name: "Mohit Sharma", role: "BOWL", price: 8.0, team: "GT" },
  { id: 143, name: "Noor Ahmad", role: "BOWL", price: 8.0, team: "GT" },
  { id: 144, name: "Wriddhiman Saha", role: "WK", price: 7.5, team: "GT" },
  { id: 145, name: "Spencer Johnson", role: "BOWL", price: 7.5, team: "GT" },
  { id: 146, name: "Azmatullah Omarzai", role: "AR", price: 7.5, team: "GT" },
  { id: 147, name: "Shahrukh Khan", role: "BAT", price: 7.0, team: "GT" },
  { id: 148, name: "Vijay Shankar", role: "AR", price: 6.0, team: "GT" },
  { id: 149, name: "Umesh Yadav", role: "BOWL", price: 7.0, team: "GT" },
  { id: 150, name: "Sai Kishore", role: "BOWL", price: 6.0, team: "GT" }
];

export const PLAYERS: Player[] = RAW_PLAYERS.map(p => ({
  ...p,
  stats: generateStats(p.id, p.role, p.price)
}));
