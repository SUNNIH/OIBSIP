// SUNNYS Pizza — production catalogue seeder.
// Run from server/: node src/scripts/seedProduction.js [--apply]
// Dry run by default.
// Only targets the approved MongoDB Atlas database.

import mongoose from 'mongoose';
import Ingredient from '../models/Ingredient.js';
import Pizza from '../models/Pizza.js';

// ============================================
// APPROVED PRODUCTION DATABASE
// ============================================

const EXPECTED_HOST = 'cluster0.ndjxbnv.mongodb.net';
const EXPECTED_DB = 'test';

// ============================================
// INGREDIENT DEFINITIONS
// ============================================

const ingredientsData = [
  // Bases (5)
  { name: 'Thin Crust', category: 'base', pricePaise: 15000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Thick Crust', category: 'base', pricePaise: 18000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Stuffed Crust', category: 'base', pricePaise: 22000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Gluten-Free', category: 'base', pricePaise: 25000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Whole Wheat', category: 'base', pricePaise: 16000, stock: 1000, reserved: 0, lowStockThreshold: 50 },

  // Sauces (5)
  { name: 'Classic Tomato', category: 'sauce', pricePaise: 8000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Pesto', category: 'sauce', pricePaise: 12000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'White Garlic', category: 'sauce', pricePaise: 10000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'BBQ', category: 'sauce', pricePaise: 11000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Spicy Marinara', category: 'sauce', pricePaise: 9000, stock: 1000, reserved: 0, lowStockThreshold: 50 },

  // Cheeses (3)
  { name: 'Mozzarella', category: 'cheese', pricePaise: 15000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Cheddar', category: 'cheese', pricePaise: 13000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Parmesan', category: 'cheese', pricePaise: 18000, stock: 1000, reserved: 0, lowStockThreshold: 50 },

  // Vegetables (8)
  { name: 'Bell Peppers', category: 'vegetable', pricePaise: 7000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Onions', category: 'vegetable', pricePaise: 5000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Mushrooms', category: 'vegetable', pricePaise: 8000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Olives', category: 'vegetable', pricePaise: 9000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Tomatoes', category: 'vegetable', pricePaise: 6000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Jalapeños', category: 'vegetable', pricePaise: 7500, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Spinach', category: 'vegetable', pricePaise: 7000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
  { name: 'Corn', category: 'vegetable', pricePaise: 6000, stock: 1000, reserved: 0, lowStockThreshold: 50 },
];

// ============================================
// PROTEIN INGREDIENTS
// ============================================

const newProteins = [
  {
    name: 'Chicken',
    category: 'protein',
    pricePaise: 20000,
    stock: 1000,
    reserved: 0,
    lowStockThreshold: 50,
    isActive: true,
  },
  {
    name: 'Pepperoni',
    category: 'protein',
    pricePaise: 18000,
    stock: 1000,
    reserved: 0,
    lowStockThreshold: 50,
    isActive: true,
  },
  {
    name: 'Sausage',
    category: 'protein',
    pricePaise: 17000,
    stock: 1000,
    reserved: 0,
    lowStockThreshold: 50,
    isActive: true,
  },
];

// ============================================
// VEGAN CHEESE
// ============================================

const veganCheese = {
  name: 'Vegan Mozzarella',
  category: 'cheese',
  pricePaise: 18000,
  stock: 1000,
  reserved: 0,
  lowStockThreshold: 50,
  isActive: true,
};

// ============================================
// VEGETARIAN PIZZAS
// ============================================

const pizzasData = [
  {
    name: 'Margherita Classic',
    description: 'Classic Italian pizza with fresh tomatoes and mozzarella',
    category: 'vegetarian',
    ingredients: {
      base: 'Thin Crust',
      sauce: 'Classic Tomato',
      cheese: 'Mozzarella',
      vegetables: ['Tomatoes'],
    },
  },
  {
    name: 'Veggie Supreme',
    description: 'Loaded with fresh vegetables on thick crust',
    category: 'vegetarian',
    ingredients: {
      base: 'Thick Crust',
      sauce: 'Classic Tomato',
      cheese: 'Mozzarella',
      vegetables: [
        'Bell Peppers',
        'Onions',
        'Mushrooms',
        'Olives',
      ],
    },
  },
  {
    name: 'Mediterranean',
    description: 'Mediterranean flavors with white garlic sauce',
    category: 'vegetarian',
    ingredients: {
      base: 'Thin Crust',
      sauce: 'White Garlic',
      cheese: 'Parmesan',
      vegetables: ['Spinach', 'Olives', 'Tomatoes'],
    },
  },
  {
    name: 'Spicy Veggie',
    description: 'Spicy kick with jalapeños on whole wheat',
    category: 'vegetarian',
    ingredients: {
      base: 'Whole Wheat',
      sauce: 'Spicy Marinara',
      cheese: 'Cheddar',
      vegetables: ['Jalapeños', 'Onions', 'Bell Peppers'],
    },
  },
];

// ============================================
// NON-VEGETARIAN PIZZAS
// ============================================

const nonVegetarianRecipes = [
  {
    name: 'BBQ Chicken Supreme',
    description:
      'Chicken, onions and bell peppers with BBQ sauce and mozzarella on thick crust.',
    base: 'Thick Crust',
    sauce: 'BBQ',
    cheese: 'Mozzarella',
    vegetables: ['Onions', 'Bell Peppers'],
    proteins: ['Chicken'],
  },
  {
    name: 'Pepperoni Classic',
    description:
      'Pepperoni, classic tomato sauce and mozzarella on thin crust.',
    base: 'Thin Crust',
    sauce: 'Classic Tomato',
    cheese: 'Mozzarella',
    vegetables: [],
    proteins: ['Pepperoni'],
  },
  {
    name: 'Meat Lovers Special',
    description:
      'Chicken, pepperoni and sausage with onions, tomato sauce and mozzarella on thick crust.',
    base: 'Thick Crust',
    sauce: 'Classic Tomato',
    cheese: 'Mozzarella',
    vegetables: ['Onions'],
    proteins: ['Chicken', 'Pepperoni', 'Sausage'],
  },
];

// ============================================
// VEGAN PIZZAS
// ============================================

const veganRecipes = [
  {
    name: 'Vegan Garden',
    description:
      'Tomato sauce, plant-based mozzarella, mushrooms, and spinach on thin crust.',
    category: 'vegan',
    base: 'Thin Crust',
    sauce: 'Classic Tomato',
    cheese: 'Vegan Mozzarella',
    vegetables: ['Mushrooms', 'Spinach'],
    expectedPricePaise: 56000,
  },
  {
    name: 'Spicy Vegan Delight',
    description:
      'Spicy marinara, plant-based mozzarella, jalapeños, onions, and bell peppers on whole wheat.',
    category: 'vegan',
    base: 'Whole Wheat',
    sauce: 'Spicy Marinara',
    cheese: 'Vegan Mozzarella',
    vegetables: ['Jalapeños', 'Onions', 'Bell Peppers'],
    expectedPricePaise: 62500,
  },
  {
    name: 'Vegan Mediterranean',
    description:
      'Tomato sauce, plant-based mozzarella, olives, tomatoes, and spinach on thin crust.',
    category: 'vegan',
    base: 'Thin Crust',
    sauce: 'Classic Tomato',
    cheese: 'Vegan Mozzarella',
    vegetables: ['Olives', 'Tomatoes', 'Spinach'],
    expectedPricePaise: 63000,
  },
];

// ============================================
// COMBINE ALL SEED DATA
// ============================================

const ingredients = [
  ...ingredientsData,
  ...newProteins,
  veganCheese,
];

const pizzas = [
  ...pizzasData.map(p => ({
    ...p,
    ingredients: {
      ...p.ingredients,
      proteins: [],
    },
  })),

  ...nonVegetarianRecipes.map(({
    name,
    description,
    base,
    sauce,
    cheese,
    vegetables,
    proteins,
  }) => ({
    name,
    description,
    category: 'non-vegetarian',
    ingredients: {
      base,
      sauce,
      cheese,
      vegetables,
      proteins,
    },
  })),

  ...veganRecipes.map(({
    name,
    description,
    category,
    base,
    sauce,
    cheese,
    vegetables,
  }) => ({
    name,
    description,
    category,
    ingredients: {
      base,
      sauce,
      cheese,
      vegetables,
      proteins: [],
    },
  })),
];

// ============================================
// DATABASE SAFETY VALIDATION
// ============================================

function assertTarget() {
  if (process.env.NODE_ENV !== 'production') {
    throw new Error(
      'Expected NODE_ENV=production for this dedicated bootstrap.'
    );
  }

  const uri = process.env.MONGODB_URI;

  let target;

  try {
    target = new URL(uri);
  } catch {
    throw new Error('Missing or invalid MONGODB_URI.');
  }

  if (
    target.protocol !== 'mongodb+srv:' ||
    target.hostname !== EXPECTED_HOST ||
    target.pathname !== `/${EXPECTED_DB}` ||
    [...target.searchParams.keys()].some(
      key => key.toLowerCase() === 'dbname'
    )
  ) {
    throw new Error(
      'Blocked: URI must explicitly target the approved Atlas cluster and /test database.'
    );
  }

  return uri;
}

// ============================================
// DUPLICATE RECORD DETECTION
// ============================================

function uniqueMap(records, label) {
  const map = new Map();

  for (const record of records) {
    if (map.has(record.name)) {
      throw new Error(
        `Duplicate ${label} name: ${record.name}`
      );
    }

    map.set(record.name, record);
  }

  return map;
}

// ============================================
// MAIN PRODUCTION SEED FUNCTION
// ============================================

async function main() {
  const args = process.argv.slice(2);

  if (
    args.length > 1 ||
    (args.length === 1 && args[0] !== '--apply')
  ) {
    throw new Error(
      'Usage: node src/scripts/seedProduction.js [--apply]'
    );
  }

  const apply = args.includes('--apply');

  const uri = assertTarget();

  // Disable automatic collection and index creation
  // during the initial connection and dry run.
  await mongoose.connect(uri, {
    autoIndex: false,
    autoCreate: false,
    serverSelectionTimeoutMS: 10000,
  });

  // Verify the actual connected database.
  if (
    mongoose.connection.db?.databaseName !== EXPECTED_DB ||
    mongoose.connection.readyState !== 1
  ) {
    throw new Error(
      'Blocked: active connection does not match the approved database.'
    );
  }

  console.log(
    '\n===================================='
  );
  console.log(
    'SUNNYS PIZZA - PRODUCTION SEEDER'
  );
  console.log(
    '====================================\n'
  );

  console.log(
    `Mode: ${apply ? 'APPLY' : 'DRY RUN'} | Database: ${EXPECTED_DB}`
  );

  uniqueMap(ingredients, 'seed ingredient');
  uniqueMap(pizzas, 'seed pizza');

  // Fetch existing catalogue records.
  const [savedIngredients, savedPizzas] =
    await Promise.all([
      Ingredient.find({
        name: {
          $in: ingredients.map(i => i.name),
        },
      }),
      Pizza.find({
        name: {
          $in: pizzas.map(p => p.name),
        },
      }),
    ]);

  const byName = uniqueMap(
    savedIngredients,
    'existing ingredient'
  );

  const pizzaByName = uniqueMap(
    savedPizzas,
    'existing pizza'
  );

  const newIngredients = [];
  const newPizzas = [];

  // ==========================================
  // PREPARE MISSING INGREDIENTS
  // ==========================================

  for (const seed of ingredients) {
    const saved = byName.get(seed.name);

    if (saved) {
      if (saved.category !== seed.category) {
        throw new Error(
          `Ingredient category conflict: ${seed.name}`
        );
      }

      console.log(
        `SKIP ingredient: ${seed.name} (preserving existing record)`
      );

      continue;
    }

    const candidate = new Ingredient({
      ...seed,
      isActive: true,
    });

    await candidate.validate();

    byName.set(seed.name, candidate);

    newIngredients.push(candidate);

    console.log(
      `CREATE ingredient: ${seed.name}`
    );
  }

  // ==========================================
  // RESOLVE INGREDIENT REFERENCES
  // ==========================================

  function ingredientId(name, category) {
    const ingredient = byName.get(name);

    if (
      !ingredient ||
      ingredient.category !== category
    ) {
      throw new Error(
        `Missing or incorrect ${category}: ${name}`
      );
    }

    return ingredient._id;
  }

  // ==========================================
  // PREPARE MISSING PIZZAS
  // ==========================================

  for (const seed of pizzas) {
    if (pizzaByName.has(seed.name)) {
      // Preserve existing administrator changes.
      console.log(
        `SKIP pizza: ${seed.name} (preserving existing recipe and status)`
      );

      continue;
    }

    const {
      base,
      sauce,
      cheese,
      vegetables,
      proteins,
    } = seed.ingredients;

    const names = [
      base,
      sauce,
      cheese,
      ...vegetables,
      ...proteins,
    ];

    if (new Set(names).size !== names.length) {
      throw new Error(
        `Duplicate topping: ${seed.name}`
      );
    }

    const resolved = {
      base: ingredientId(base, 'base'),
      sauce: ingredientId(sauce, 'sauce'),
      cheese: ingredientId(cheese, 'cheese'),

      vegetables: vegetables.map(
        name => ingredientId(name, 'vegetable')
      ),

      proteins: proteins.map(
        name => ingredientId(name, 'protein')
      ),
    };

    const candidate = new Pizza({
      name: seed.name,
      description: seed.description,
      category: seed.category,
      ingredients: resolved,
      isActive: true,
    });

    // Prevent older schemas from silently dropping
    // protein ingredient references.
    const actualProteins = (
      candidate.get('ingredients.proteins') || []
    ).map(String);

    if (
      JSON.stringify(actualProteins) !==
      JSON.stringify(resolved.proteins.map(String))
    ) {
      throw new Error(
        `Pizza schema does not preserve protein references: ${seed.name}`
      );
    }

    await candidate.validate();

    newPizzas.push(candidate);

    console.log(
      `CREATE pizza: ${seed.name}`
    );
  }

  // ==========================================
  // DISPLAY EXECUTION PLAN
  // ==========================================

  console.log(
    `\nPlan: ${newIngredients.length} ingredients and ${newPizzas.length} pizzas to insert.`
  );

  // Dry run is the default.
  if (!apply) {
    console.log(
      '\nDRY RUN COMPLETE — no records inserted.'
    );

    return;
  }

  // ==========================================
  // INSERT MISSING INGREDIENTS
  // ==========================================

  console.log('\nInserting ingredients...\n');

  for (const doc of newIngredients) {
    await doc.save();

    console.log(
      `Created ingredient: ${doc.name}`
    );
  }

  // ==========================================
  // INSERT MISSING PIZZAS
  // ==========================================

  console.log('\nInserting pizzas...\n');

  for (const doc of newPizzas) {
    await doc.save();

    console.log(
      `Created pizza: ${doc.name}`
    );
  }

  // ==========================================
  // FINAL DATABASE SUMMARY
  // ==========================================

  const totalIngredients =
    await Ingredient.countDocuments();

  const totalPizzas =
    await Pizza.countDocuments();

  console.log(
    '\n===================================='
  );

  console.log(
    'PRODUCTION CATALOGUE BOOTSTRAP COMPLETE'
  );

  console.log(
    `Total ingredients: ${totalIngredients}`
  );

  console.log(
    `Total pizzas: ${totalPizzas}`
  );

  console.log(
    'Existing catalogue records preserved.'
  );

  console.log(
    '====================================\n'
  );
}

// ============================================
// EXECUTE PRODUCTION SEEDER
// ============================================

try {
  await main();
} catch (error) {
  // Avoid exposing MongoDB connection credentials.
  const message = String(
    error?.message || 'Unknown error'
  ).replace(
    /mongodb(?:\+srv)?:\/\/[^\s]+/gi,
    '[redacted MongoDB URI]'
  );

  console.error(`Seed stopped: ${message}`);

  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
