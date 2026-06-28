const squads = {
  CSK: {
    WK: ["MS Dhoni", "Sanju Samson", "Urvil Patel"],
    BAT: ["Ruturaj Gaikwad", "Dewald Brevis", "Ayush Mhatre", "Andre Siddarth", "Matthew Short", "Shaik Rasheed"],
    AR: ["Shivam Dube", "Jamie Overton", "Ramakrishna Ghosh", "Prashant Veer", "Akeal Hosein", "Aman Hakim Khan"],
    BOWL: ["Noor Ahmad", "Khaleel Ahmed", "Anshul Kamboj", "Gurjapneet Singh", "Mukesh Choudhary", "Shreyas Gopal", "Simarjeet Singh", "Matt Henry", "Tushar Raheja", "Kuldip Yadav"]
  },
  DC: {
    WK: ["KL Rahul", "Tristan Stubbs", "Abishek Porel"],
    BAT: ["Karun Nair", "Jake Fraser-McGurk", "Sameer Rizvi", "Ashutosh Sharma", "Pathum Nissanka", "Harry Brook"],
    AR: ["Axar Patel", "Vipraj Nigam", "Ajay Mandal", "Madhav Tiwari", "Roston Chase", "Tripurana Vijay"],
    BOWL: ["Kuldeep Yadav", "Mitchell Starc", "T. Natarajan", "Mukesh Kumar", "Dushmantha Chameera", "Jhye Richardson", "Chetan Sakariya", "Nathan Ellis", "Vijay Kumar Vyshak", "Arjun Tendulkar"]
  },
  GT: {
    WK: ["Jos Buttler", "Kumar Kushagra", "Anuj Rawat"],
    BAT: ["Shubman Gill", "Sai Sudharsan", "Shahrukh Khan", "Glenn Phillips", "Abhinav Manohar", "David Miller"],
    AR: ["Rahul Tewatia", "Washington Sundar", "Arshad Khan", "Nishant Sindhu", "Mahipal Lomror", "Karim Janat"],
    BOWL: ["Rashid Khan", "Mohammed Siraj", "Kagiso Rabada", "Prasidh Krishna", "R. Sai Kishore", "Ishant Sharma", "Jayant Yadav", "Gurnoor Singh Brar", "Manav Suthar", "Kulwant Khejroliya"]
  },
  KKR: {
    WK: ["Finn Allen", "Tim Seifert", "Tejasvi Singh Dahiya", "Angkrish Raghuvanshi"],
    BAT: ["Ajinkya Rahane", "Rinku Singh", "Manish Pandey", "Rovman Powell", "Rahul Tripathi"],
    AR: ["Sunil Narine", "Ramandeep Singh", "Anukul Roy", "Cameron Green", "Rachin Ravindra", "Sarthak Ranjan", "Daksh Kamra"],
    BOWL: ["Varun Chakravarthy", "Vaibhav Arora", "Umran Malik", "Matheesha Pathirana", "Kartik Tyagi", "Blessing Muzarabani", "Saurabh Dubey", "Navdeep Saini", "Prashant Solanki"]
  },
  LSG: {
    WK: ["Rishabh Pant", "Nicholas Pooran", "Aryan Juyal"],
    BAT: ["Aiden Markram", "Deepak Hooda", "Himmat Singh", "Mukul Choudhary", "Matthew Breetzke", "Abdul Samad"],
    AR: ["Mitchell Marsh", "Ayush Badoni", "Shahbaz Ahmed", "Rajvardhan Hangargekar", "Yuvraj Chaudhary", "Arshin Kulkarni"],
    BOWL: ["Ravi Bishnoi", "Mayank Yadav", "Mohsin Khan", "Avesh Khan", "Naveen-ul-Haq", "Akash Deep", "Digvesh Rathi", "Prince Yadav", "M. Siddharth", "Shamar Joseph"]
  },
  MI: {
    WK: ["Ryan Rickelton", "Robin Minz", "Quinton de Kock"],
    BAT: ["Rohit Sharma", "Suryakumar Yadav", "Tilak Varma", "Naman Dhir", "Danish Malewar", "Mayank Rawat"],
    AR: ["Hardik Pandya", "Will Jacks", "Shardul Thakur", "Bevon Jacobs", "Corbin Bosch", "Raj Angad Bawa"],
    BOWL: ["Jasprit Bumrah", "Trent Boult", "Deepak Chahar", "Allah Ghazanfar", "Mitchell Santner", "Mayank Markande", "Ashwani Kumar", "Raghu Sharma", "Krish Bhagat", "Keshav Maharaj"]
  },
  PBKS: {
    WK: ["Prabhsimran Singh", "Josh Inglis", "Vishnu Vinod"],
    BAT: ["Shreyas Iyer", "Priyansh Arya", "Nehal Wadhera", "Harnoor Pannu", "Atharva Taide", "Sahibzada Farhan"],
    AR: ["Marcus Stoinis", "Marco Jansen", "Shashank Singh", "Azmatullah Omarzai", "Musheer Khan", "Suryansh Shedge"],
    BOWL: ["Arshdeep Singh", "Yuzvendra Chahal", "Lockie Ferguson", "Vijaykumar Vyshak", "Yash Thakur", "Harpreet Brar", "Xavier Bartlett", "Pyla Avinash", "Gurnoor Brar", "Praveen Dubey"]
  },
  RR: {
    WK: ["Dhruv Jurel", "Lhuan-dre Pretorius", "Donovan Ferreira"],
    BAT: ["Yashasvi Jaiswal", "Vaibhav Sooryavanshi", "Shimron Hetmyer", "Shubham Dubey", "Kunal Rathore", "Nitish Rana"],
    AR: ["Riyan Parag", "Ravindra Jadeja", "Sam Curran", "Wanindu Hasaranga", "Yudhvir Singh", "Dasun Shanaka"],
    BOWL: ["Jofra Archer", "Tushar Deshpande", "Sandeep Sharma", "Nandre Burger", "Kwena Maphaka", "Maheesh Theekshana", "Akash Madhwal", "Fazalhaq Farooqi", "Kumar Kartikeya", "Ashok Sharma"]
  },
  RCB: {
    WK: ["Phil Salt", "Jitesh Sharma", "Luvnith Sisodia"],
    BAT: ["Virat Kohli", "Rajat Patidar", "Devdutt Padikkal", "Tim David", "Swastik Chikara", "Mayank Agarwal"],
    AR: ["Krunal Pandya", "Jacob Bethell", "Romario Shepherd", "Liam Livingstone", "Swapnil Singh", "Manoj Bhandage"],
    BOWL: ["Josh Hazlewood", "Bhuvneshwar Kumar", "Yash Dayal", "Rasikh Salam", "Suyash Sharma", "Nuwan Thushara", "Abhinandan Singh", "Mohit Rathee", "Lungi Ngidi", "Tim Southee"]
  },
  SRH: {
    WK: ["Heinrich Klaasen", "Ishan Kishan", "Aniket Verma"],
    BAT: ["Travis Head", "Abhishek Sharma", "Smaran Ravichandran", "Sachin Baby", "Sediqullah Atal", "Anmolpreet Singh"],
    AR: ["Pat Cummins", "Nitish Kumar Reddy", "Kamindu Mendis", "Harsh Dubey", "Jack Edwards", "Wiaan Mulder"],
    BOWL: ["Harshal Patel", "Jaydev Unadkat", "Eshan Malinga", "Brydon Carse", "Zeeshan Ansari", "Adam Zampa", "Rahul Chahar", "Mohammed Shami", "David Payne", "RS Ambrish"]
  }
};

const baseCredits = { WK: 8.5, BAT: 8.5, AR: 8, BOWL: 8 };
const premiumPlayers = new Set([
  "Virat Kohli",
  "Rohit Sharma",
  "Jasprit Bumrah",
  "Hardik Pandya",
  "Rishabh Pant",
  "Nicholas Pooran",
  "Shubman Gill",
  "Rashid Khan",
  "Jos Buttler",
  "KL Rahul",
  "Axar Patel",
  "Ravindra Jadeja",
  "Yashasvi Jaiswal",
  "Suryakumar Yadav",
  "Pat Cummins",
  "Heinrich Klaasen",
  "Sunil Narine",
  "Cameron Green",
  "Sanju Samson"
]);

function creditFor(name, role, index) {
  if (premiumPlayers.has(name)) return 10;
  return Number((baseCredits[role] + (index % 4) * 0.5).toFixed(1));
}

export const players = Object.entries(squads).flatMap(([team, roles]) =>
  Object.entries(roles).flatMap(([role, names]) =>
    names.map((name, index) => [name, team, role, creditFor(name, role, index)])
  )
);

const duplicateNames = players
  .map(([name]) => name)
  .filter((name, index, names) => names.indexOf(name) !== index);

if (duplicateNames.length) {
  throw new Error(`Duplicate player entries found: ${Array.from(new Set(duplicateNames)).join(", ")}`);
}

export const contests = [
  { title: "Mega League", category: "Mega", entryFee: 49, prizePool: 100000, maxSpots: 5000 },
  { title: "Head-to-Head", category: "H2H", entryFee: 25, prizePool: 45, maxSpots: 2 },
  { title: "Powerplay Challenge", category: "Practice", entryFee: 0, prizePool: 5000, maxSpots: 1000 },
  { title: "Winner Takes All", category: "Winner", entryFee: 99, prizePool: 25000, maxSpots: 250 },
  { title: "Practice Nets", category: "Practice", entryFee: 0, prizePool: 0, maxSpots: 10000 }
];
