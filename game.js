import { getPortraitSet } from "./portraits.js";

export const MAX_FACES = 40;

export const NAME_POOLS = {
  male: [
    "James", "Noah", "Liam", "Oliver", "Elijah", "William", "Henry", "Lucas", "Benjamin", "Theodore",
    "Jack", "Levi", "Alexander", "Jackson", "Mateo", "Daniel", "Michael", "Mason", "Sebastian", "Ethan",
    "Logan", "Owen", "Samuel", "Jacob", "Asher", "David", "Joseph", "John", "Luke", "Matthew",
    "Isaac", "Gabriel", "Thomas", "Anthony", "Andrew", "Joshua", "Nathan", "Christopher", "Charles", "Adam",
    "Aaron", "Jonathan", "Nicholas", "Robert", "Patrick", "Peter", "Paul", "George", "Edward", "Vincent",
    "Adrian", "Alan", "Albert", "Arthur", "Austin", "Blake", "Bradley", "Brandon", "Brian", "Bruce",
    "Caleb", "Calvin", "Cameron", "Carl", "Christian", "Colin", "Connor", "Craig", "Damian", "Dean",
    "Dennis", "Derek", "Dominic", "Douglas", "Dylan", "Edgar", "Edmund", "Eric", "Evan", "Felix",
    "Francis", "Frank", "Frederick", "Gavin", "Grant", "Gregory", "Harrison", "Harvey", "Hugh", "Ian",
    "Ivan", "Jason", "Jeffrey", "Jeremy", "Joel", "Justin", "Keith", "Kenneth", "Kevin", "Lawrence",
  ],
  female: [
    "Olivia", "Emma", "Charlotte", "Amelia", "Sophia", "Isabella", "Mia", "Evelyn", "Abigail", "Emily",
    "Elizabeth", "Sofia", "Ella", "Scarlett", "Grace", "Chloe", "Victoria", "Aria", "Lily", "Hannah",
    "Zoe", "Nora", "Eleanor", "Hazel", "Violet", "Aurora", "Audrey", "Lucy", "Anna", "Caroline",
    "Natalie", "Alice", "Claire", "Sadie", "Ruby", "Eva", "Julia", "Madeline", "Sarah", "Clara",
    "Cora", "Vivian", "Lydia", "Josephine", "Adeline", "Rose", "Sophie", "Naomi", "Elena", "Isabelle",
    "Ada", "Agnes", "Alexandra", "Alicia", "Allison", "Amanda", "Angela", "Anita", "Annabelle", "April",
    "Beatrice", "Bethany", "Bridget", "Camille", "Cassandra", "Catherine", "Cecilia", "Celia", "Chelsea", "Christina",
    "Daisy", "Danielle", "Daphne", "Deborah", "Diana", "Dorothy", "Edith", "Elaine", "Eliza", "Erica",
    "Esther", "Felicity", "Fiona", "Frances", "Gabrielle", "Georgia", "Giselle", "Gloria", "Heidi", "Helen",
    "Irene", "Iris", "Jacqueline", "Jane", "Jasmine", "Jennifer", "Jessica", "Joanna", "Joy", "Judith",
  ],
};
export const NAMES = [...NAME_POOLS.male, ...NAME_POOLS.female];

export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createRound(count, random = Math.random, style = "cartoon") {
  const portraits = getPortraitSet(style);
  const max = Math.min(MAX_FACES, portraits.length);
  if (!Number.isInteger(count) || count < 1 || count > max) {
    throw new RangeError(`Choose between 1 and ${max} faces.`);
  }
  const names = {
    male: shuffle(NAME_POOLS.male, random),
    female: shuffle(NAME_POOLS.female, random),
  };
  return shuffle(Array.from({ length: portraits.length }, (_, id) => id), random)
    .slice(0, count).map(id => {
      const name = names[portraits[id].gender].pop();
      if (!name) throw new RangeError("Not enough unique names for this portrait set.");
      return { id, name };
    });
}

export function recallOrder(faces, random = Math.random) {
  const order = shuffle(faces, random);
  if (order.length > 1 && order.every((face, i) => face.id === faces[i].id)) {
    order.push(order.shift());
  }
  return order;
}

export function scoreRound(faces, answers) {
  return faces.map(face => {
    const answer = (answers.get(face.id) || "").trim();
    return { ...face, answer, correct: answer.toLowerCase() === face.name.toLowerCase() };
  });
}

export function remainingSeconds(deadline, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
