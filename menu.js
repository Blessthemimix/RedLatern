const restaurant =
  'At Red Lantern we cook Chinese food for a shared table. Start with a cool cucumber salad, pass around a basket of dumplings and leave room for a bowl of warm sesame tang yuan.';
const stockSeed = {};
function ingredients(area, unit, quantity, minLevel, names) {
  for (const [id, name] of Object.entries(names)) {
    stockSeed[id] = { name, quantity, unit, minLevel, storageArea: area };
  }
}
ingredients('Refrigerator', 'g', 3000, 500, {
  chicken: 'Chicken thigh',
  pork: 'Ground pork',
  beef: 'Beef flank',
  tofu: 'Soft tofu',
  cabbage: 'Napa cabbage',
  cucumber: 'Cucumber',
  broccoli: 'Broccoli',
  tomato: 'Tomato',
  carrot: 'Carrot',
  mushroom: 'Shiitake mushrooms',
  mango: 'Mango',
  greens: 'Bok choy',
});
ingredients('Refrigerator', 'g', 600, 100, {
  ginger: 'Ginger',
  garlic: 'Garlic',
  onion: 'Scallions',
  bean: 'Doubanjiang',
});
ingredients('Refrigerator', 'pcs', 60, 10, { egg: 'Eggs' });
ingredients('Freezer', 'g', 2000, 300, { shrimp: 'Peeled shrimp', peas: 'Green peas' });
ingredients('Freezer', 'pcs', 120, 20, { wrapper: 'Dumpling wrappers', roll: 'Spring roll wrappers' });
ingredients('Dry storage', 'g', 5000, 800, {
  rice: 'Jasmine rice',
  flour: 'Wheat flour',
  sticky: 'Glutinous rice flour',
  noodles: 'Wheat noodles',
});
ingredients('Dry storage', 'g', 500, 80, {
  nuts: 'Roasted peanuts',
  chili: 'Dried chili',
  pepper: 'Sichuan pepper',
  sesame: 'Black sesame',
  sugar: 'Sugar',
  starch: 'Cornstarch',
  salt: 'Salt',
  agar: 'Agar powder',
});
ingredients('Dry storage', 'ml', 1500, 200, {
  soy: 'Soy sauce',
  vinegar: 'Black vinegar',
  oil: 'Cooking oil',
  chiliOil: 'Chili oil',
  coconut: 'Coconut milk',
});
ingredients('Refrigerator', 'ml', 5000, 800, { broth: 'Chicken stock' });
const menuSeed = {};
function dish(id, name, zh, category, price, prepTime, description, recipe) {
  const number = String(Object.keys(menuSeed).length + 1).padStart(2, '0');
  menuSeed[id] = {
    number,
    name,
    zh,
    category,
    price,
    prepTime,
    description,
    recipe,
    photoPath: `images/${id}.jpg`,
  };
}
dish(
  'kung-pao',
  'Kung Pao Chicken',
  '宫保鸡丁',
  'Mains',
  14,
  16,
  'Seared chicken and crunchy peanuts in a tangy glaze with a flicker of dried chili.',
  { chicken: 180, nuts: 25, chili: 4, pepper: 2, soy: 15, vinegar: 12, sugar: 8, oil: 12, onion: 15 },
);
dish(
  'jiaozi',
  'Pork Dumplings',
  '猪肉饺子',
  'Dim sum',
  9,
  14,
  'Six pleated dumplings with juicy pork, cabbage and a black vinegar dip.',
  { wrapper: 6, pork: 90, cabbage: 45, ginger: 4, soy: 8, vinegar: 15 },
);
dish(
  'dan-dan',
  'Dan Dan Noodles',
  '担担面',
  'Noodles',
  12,
  12,
  'Toss the noodles through the chili oil at the bottom of the bowl to catch every crumb of crisp pork.',
  { noodles: 110, pork: 65, chiliOil: 18, pepper: 2, soy: 12, nuts: 15, greens: 50 },
);
dish(
  'cucumber',
  'Smashed Cucumber',
  '拍黄瓜',
  'Sides',
  6,
  5,
  'Cool cucumber pieces with ragged edges that soak up garlic and black vinegar.',
  { cucumber: 200, garlic: 8, vinegar: 15, chiliOil: 6, salt: 2 },
);
dish(
  'mapo',
  'Mapo Tofu',
  '麻婆豆腐',
  'Mains',
  13,
  15,
  'Soft tofu nestled in a bubbling beef and broad bean sauce, finished with ground Sichuan pepper.',
  { tofu: 200, beef: 60, bean: 18, pepper: 2, broth: 90, oil: 10, garlic: 5, starch: 4 },
);
dish(
  'fried-rice',
  'Yangzhou Fried Rice',
  '扬州炒饭',
  'Rice',
  12,
  12,
  'Golden grains of rice tossed over high heat with shrimp, peas and ribbons of egg.',
  { rice: 95, shrimp: 70, peas: 35, egg: 1, carrot: 30, oil: 12, salt: 2 },
);
dish(
  'rolls',
  'Spring Rolls',
  '春卷',
  'Dim sum',
  7,
  10,
  'Three thin, crackling rolls filled with cabbage, carrot and earthy shiitake.',
  { roll: 3, cabbage: 70, carrot: 30, mushroom: 35, soy: 8, oil: 25 },
);
dish(
  'beef',
  'Beef with Broccoli',
  '西兰花牛肉',
  'Mains',
  16,
  18,
  'Thin slices of beef and bright broccoli florets coated in a glossy ginger sauce.',
  { beef: 160, broccoli: 140, ginger: 8, soy: 18, oil: 12, starch: 6 },
);
dish(
  'wonton',
  'Wonton Soup',
  '馄饨汤',
  'Dim sum',
  10,
  16,
  'Delicate pork and prawn parcels float in a clear scallion broth.',
  { wrapper: 7, pork: 55, shrimp: 45, broth: 300, onion: 12, ginger: 3, soy: 8 },
);
dish(
  'scallion',
  'Scallion Pancake',
  '葱油饼',
  'Sides',
  6,
  18,
  'A pan-fried spiral of flaky dough with scallions tucked into each layer.',
  { flour: 120, onion: 35, oil: 20, salt: 3 },
);
dish(
  'chow',
  'Chicken Chow Mein',
  '鸡肉炒面',
  'Noodles',
  13,
  14,
  'Wok-browned noodles tangled with chicken, shredded cabbage and sweet carrot.',
  { noodles: 110, chicken: 120, cabbage: 60, carrot: 35, soy: 18, oil: 15 },
);
dish(
  'tomato',
  'Tomato & Egg Rice',
  '番茄鸡蛋饭',
  'Rice',
  9,
  10,
  'Soft folds of egg and ripe tomato spooned over jasmine rice with all the pan juices.',
  { rice: 90, tomato: 180, egg: 2, onion: 10, salt: 2, sugar: 4, oil: 10 },
);
dish(
  'greens',
  'Garlic Bok Choy',
  '蒜蓉青菜',
  'Sides',
  7,
  7,
  'Quick-seared bok choy with crisp stems and a scattering of golden garlic.',
  { greens: 220, garlic: 12, oil: 10, salt: 2 },
);
dish(
  'shrimp',
  'Salt & Pepper Shrimp',
  '椒盐虾',
  'Mains',
  17,
  15,
  'Lightly dusted shrimp fried until crisp and shaken with chili and crushed pepper.',
  { shrimp: 190, pepper: 3, chili: 4, starch: 20, oil: 25, salt: 3, garlic: 8 },
);
dish(
  'soup',
  'Beef Noodle Soup',
  '牛肉面',
  'Noodles',
  15,
  35,
  'A deep bowl of ginger broth with sliced beef, wheat noodles and tender greens.',
  { beef: 140, noodles: 100, broth: 350, ginger: 10, soy: 15, greens: 60, chiliOil: 8 },
);
dish(
  'congee',
  'Chicken Congee',
  '鸡粥',
  'Rice',
  9,
  40,
  'Rice simmered slowly in stock until creamy, topped with shredded chicken and fine ginger strips.',
  { rice: 65, broth: 450, chicken: 85, ginger: 6, onion: 12 },
);
dish(
  'shumai',
  'Shrimp Shumai',
  '鲜虾烧卖',
  'Dim sum',
  10,
  18,
  'Four open-top dumplings steamed around a springy mixture of shrimp, pork and shiitake.',
  { wrapper: 4, shrimp: 80, pork: 55, mushroom: 20, ginger: 3, soy: 7 },
);
dish(
  'tangyuan',
  'Sesame Tang Yuan',
  '芝麻汤圆',
  'Desserts',
  7,
  20,
  'Chewy rice balls with a molten black sesame centre served in sweet ginger soup.',
  { sticky: 75, sesame: 25, sugar: 24, ginger: 8, oil: 8 },
);
dish(
  'mango',
  'Mango Pudding',
  '芒果布丁',
  'Desserts',
  6,
  90,
  'Chilled mango and coconut pudding set with agar and topped with fresh fruit.',
  { mango: 140, coconut: 100, agar: 2, sugar: 12 },
);
dish(
  'jian-dui',
  'Sesame Balls',
  '煎堆',
  'Desserts',
  6,
  22,
  'Three hollow rice flour puffs with a brittle sesame crust and a soft, stretchy bite.',
  { sticky: 85, sesame: 18, sugar: 20, oil: 25 },
);
