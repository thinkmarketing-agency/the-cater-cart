export type PlatterSize = "small" | "medium" | "large";
export type PlatterPrices = Partial<Record<PlatterSize, number>>;
export type PlatterServings = Partial<Record<PlatterSize, readonly [number, number]>>;

const sideDishServings = { small: [10, 15], medium: [25, 30], large: [50, 60] } as const;

export type MenuItemEntry = {
  name: string;
  description?: string;
  addon?: string;
  upgradePerPerson?: number;
  baseRatePerPerson?: number;
  optionalUpgrade?: { label: string; pricePerPerson: number };
  platterPrices?: PlatterPrices;
};

export type MenuSection = {
  heading: string;
  choiceNote?: string;
  platterPrices?: PlatterPrices;
  pricePerPerson?: number;
  items: MenuItemEntry[];
  flavors?: string[];
};

export type SampleMenu = {
  slug: string;
  title: string;
  titleLine2?: string;
  category: string;
  pricePerPerson: number;
  priceLabel?: string;
  pricingType: "per-person" | "platter";
  previewSections?: number;
  servingGuide?: string;
  platterServings?: PlatterServings;
  sections: MenuSection[];
};

export const sampleMenus: SampleMenu[] = [
  {
    slug: "classic-bbq",
    title: "Classic BBQ",
    category: "BBQ",
    pricePerPerson: 21,
    pricingType: "per-person",
    sections: [
      {
        heading: "Proteins",
        items: [
          { name: "Pork Spare Ribs", description: "slow smoked with dry rub" },
          { name: "Roasted BBQ Chicken Parts", description: "seasoned and roasted bone in chicken parts" },
        ],
      },
      {
        heading: "Sauces",
        items: [
          { name: "House BBQ Sauce" },
          { name: "Alabama White Sauce" },
        ],
      },
      {
        heading: "Sides",
        items: [
          {
            name: "Maple Bacon Baked Beans",
            description: "house maple bacon sauce · seasoned white beans · bacon bits · green onion garnish",
          },
          {
            name: "Baked Mac & Cheese",
            description: "short mac noodle · creamy cheddar cheese sauce · topped with toasted herb panko crumb",
          },
        ],
      },
      {
        heading: "Salad",
        choiceNote: "Choice of 1",
        items: [
          {
            name: "Caesar Salad",
            description: "romaine · house Caesar · focaccia crouton · cherry tomato · parmesan",
          },
          {
            name: "Fresh Corn on the Cob",
            description: "roasted garlic butter",
          },
        ],
      },
      {
        heading: "Bread",
        items: [
          {
            name: "Assorted Bread & Butter",
            description: "local breads & rolls · classic, honey & roasted garlic butter",
          },
        ],
      },
    ],
  },
  {
    slug: "upscale-bbq",
    title: "Upscale BBQ",
    category: "BBQ",
    pricePerPerson: 25,
    pricingType: "per-person",
    sections: [
      {
        heading: "Proteins",
        choiceNote: "Choice of 2",
        items: [
          {
            name: "Roasted BBQ Chicken Parts",
            description: "seasoned and roasted bone in chicken parts · house bbq sauce · alabama white bbq sauce",
          },
          {
            name: "Grilled Chicken with Creamy Herb Sauce",
            description: "grilled & sliced chicken thighs · fresh creamy herb sauce with a hint of lemon",
          },
          {
            name: "Pork Spare Ribs",
            description: "slow smoked with dry rub",
          },
          {
            name: "Pulled Pork",
            description: "smoked & shredded pork · house bbq sauce · alabama white bbq sauce",
          },
          {
            name: "Grilled Flank Steak with Chimichurri Sauce",
            description: "marinated flank steak · house chimichurri sauce",
          },
          {
            name: "Garlic and Herb Roasted Tri Tip",
            description: "roasted Tri Tip · house BBQ sauce · alabama white sauce",
          },
          {
            name: "Grilled Salmon or Steelhead with Lemon Caper Sauce",
            description:
              "grilled fish slab (steelhead preferred but limited due to availability) · lemon caper white wine sauce",
            addon: "+$3 per person",
            upgradePerPerson: 3,
          },
        ],
      },
      {
        heading: "Sides",
        items: [
          {
            name: "Maple Bacon Baked Beans",
            description: "house maple bacon sauce · seasoned white beans · bacon bits · green onion garnish",
          },
          {
            name: "Baked Mac & Cheese",
            description: "short mac noodle · creamy cheddar cheese sauce · topped with toasted herb panko crumb",
          },
        ],
      },
      {
        heading: "Potato",
        choiceNote: "Choice of 1",
        items: [
          {
            name: "Truffle Arugula Roasted Potatoes",
            description: "crispy roasted red potatoes · arugula · truffle oil · shaved parmesan",
          },
          {
            name: "Smashed Baby Potatoes with Asiago Butter Sauce",
            description: "grilled baby potatoes smashed · herb asiago butter sauce",
          },
        ],
      },
      {
        heading: "Salad",
        choiceNote: "Choice of 1",
        items: [
          {
            name: "Caesar Salad",
            description: "romaine · house Caesar · focaccia crouton · cherry tomato · parmesan",
          },
          {
            name: "Spinach Salad",
            description:
              "baby spinach · fresh berries · sliced red onion · fresh button mushrooms · candied walnuts · sweet red wine vinaigrette",
          },
          {
            name: "Garden Salad",
            description: "mixed greens · seasonal veggies · house croutons or nuts · house dressing",
          },
        ],
      },
      {
        heading: "Bread",
        choiceNote: "Choice of 1",
        items: [
          {
            name: "Assorted Bread & Butter",
            description: "local breads & rolls · classic, honey & roasted garlic butter",
          },
          {
            name: "Roasted Garlic Bread",
            description: "grilled baguette · roasted garlic butter",
          },
        ],
      },
    ],
  },
  {
    slug: "bbq-picnic-side-dishes",
    title: "BBQ / Picnic",
    titleLine2: "Side Dishes",
    category: "Sides",
    pricePerPerson: 0,
    priceLabel: "Pricing varies by item",
    pricingType: "platter",
    platterServings: sideDishServings,
    servingGuide: "Small 32 oz. Container (serves 10–15) · Medium 80 oz. Container (serves 25–30) · Large 160 oz. Container (serves 50–60)",
    sections: [
      {
        heading: "Pasta Salads",
        items: [
          {
            name: "Creamy Pesto Pasta Salad",
            description: "Sm. $30 · Med. $70 · Lg. $125 · Pine Nut Pesto · Fresh Basil · Parmesan · Cherry Tomato · Toasted Pine Nut · Mini Penne",
            platterPrices: { small: 30, medium: 70, large: 125 },
          },
          {
            name: "Antipasti Pasta Salad",
            description: "Sm. $25 · Med. $60 · Lg. $100 · Italian Vinaigrette · Sweet Pepper Drops · Parmesan · Olives · Farfalle · Green Onion",
            platterPrices: { small: 25, medium: 60, large: 100 },
          },
          {
            name: "Spicy Orzo Pasta Salad",
            description: "Sm. $20 · Med. $50 · Lg. $90 · Jalapeño Vinaigrette · Orzo · Red Peppers · Red Onion · Cilantro",
            platterPrices: { small: 20, medium: 50, large: 90 },
          },
          {
            name: "Lemon Capellini Pasta Salad",
            description: "Sm. $30 · Med. $70 · Lg. $125 · Lemon Caper Vinaigrette · Short Spaghetti · Capers · Fresh Tomato · Parmesan · Basil",
            platterPrices: { small: 30, medium: 70, large: 125 },
          },
        ],
      },
      {
        heading: "Potato Salads",
        items: [
          {
            name: "Classic Potato Salad",
            description: "Sm. $30 · Med. $70 · Lg. $125 · Red Potato · Aioli · Cheddar · Salt & Pepper · Green Onion",
            platterPrices: { small: 30, medium: 70, large: 125 },
          },
          {
            name: "Loaded Potato Salad",
            description: "Sm. $35 · Med. $85 · Lg. $140 · Red Potato · Sour Cream · Bacon · Cheddar · Green Onion",
            platterPrices: { small: 35, medium: 85, large: 140 },
          },
        ],
      },
      {
        heading: "Vegetable & Grain Salads",
        items: [
          {
            name: "Mediterranean Couscous",
            description: "Sm. $35 · Med. $85 · Lg. $140 · Couscous · Mediterranean Vinaigrette · Feta · Golden Raisin",
            platterPrices: { small: 35, medium: 85, large: 140 },
          },
          {
            name: "Broccoli Salad",
            description: "Sm. $35 · Med. $85 · Lg. $140 · Fresh Broccoli · Sweet Creamy Vinaigrette · Dried Cranberries · Red Onion",
            platterPrices: { small: 35, medium: 85, large: 140 },
          },
          {
            name: "Creamy Pea Salad",
            description: "Sm. $35 · Med. $85 · Lg. $140 · Green Peas · Cheddar Cheese · Red Onion · Bacon · Creamy Dressing",
            platterPrices: { small: 35, medium: 85, large: 140 },
          },
        ],
      },
      {
        heading: "Fruit Salads",
        items: [
          {
            name: "Fruit Salad",
            description: "Sm. $50 · Med. $85 · Lg. $140 · Fresh Seasonal Fruit & Berries",
            platterPrices: { small: 50, medium: 85, large: 140 },
          },
          {
            name: "Fancy Fruit Salad",
            description: "Sm. $60 · Med. $95 · Lg. $150 · Fresh Seasonal Fruit & Berries · Sweet Cream Dressing",
            platterPrices: { small: 60, medium: 95, large: 150 },
          },
          {
            name: "Berry Salad",
            description: "Sm. $75 · Med. $105 · Lg. $160 · Seasonal Berry Only Mix",
            platterPrices: { small: 75, medium: 105, large: 160 },
          },
          {
            name: "Fancy Berry Salad",
            description: "Sm. $85 · Med. $115 · Lg. $170 · Seasonal Berry Only Mix · Sweet Cream Dressing",
            platterPrices: { small: 85, medium: 115, large: 170 },
          },
          {
            name: "Street Corn Salad",
            description: "Sm. $85 · Med. $115 · Lg. $170 · Yellow Corn · Cilantro · Red Onion",
            platterPrices: { small: 85, medium: 115, large: 170 },
          },
        ],
      },
    ],
  },
  {
    slug: "individual-hors-doeuvres",
    title: "Individual Hors D'oeuvres",
    category: "Hors D'oeuvres",
    pricePerPerson: 0,
    priceLabel: "Pricing varies by item",
    pricingType: "per-person",
    previewSections: 5,
    sections: [
      {
        heading: "Canapé",
        choiceNote: "$4 per serving",
        pricePerPerson: 4,
        items: [
          { name: "Burrata · Basil Pesto · Tomato Chutney · Balsamic · Crostini" },
          { name: "Boursin Cheese · Tri Tip · Crostini" },
          { name: "Bacon Jam · Tomato Chutney · Butter Blue Cheese · Lettuce Cup" },
          { name: "Fruit Compote · Honey Cream Cheese · Fresh Mint or Basil" },
          { name: "Gruyère Puffs · Smoked Salmon" },
        ],
      },
      {
        heading: "Layered Salad Cups",
        choiceNote: "$3 per serving",
        pricePerPerson: 3,
        items: [
          { name: "Caesar Salad" },
          { name: "Pesto Pasta Salad" },
          { name: "Antipasto Salad" },
          { name: "Fresh Fruit Salad" },
          { name: "Crudité · Hummus" },
          { name: "Yogurt Parfait" },
        ],
      },
      {
        heading: "Sliders",
        choiceNote: "$7 per serving",
        pricePerPerson: 7,
        items: [
          { name: "Shredded Tri Tip · White BBQ · Pickled Red Onion" },
          { name: "Pulled Pork · Coleslaw · BBQ Sauce" },
          { name: "Classic Burger · American Cheese · Pickles · Burger Sauce" },
          { name: "Ham · Honey Mustard · Swiss · Caramelized Onions" },
          { name: "Chicken · Lil Mama Aioli · Dressed Greens" },
          { name: "BLT · Bacon · Lettuce · Tomato Chutney" },
        ],
      },
      {
        heading: "Mille-Feuille",
        choiceNote: "$4 per serving",
        pricePerPerson: 4,
        items: [
          { name: "Smoked Salmon · Herb Cream Cheese · Chives" },
        ],
      },
      {
        heading: "Stuffed Peppers",
        choiceNote: "$4 per serving",
        pricePerPerson: 4,
        items: [
          { name: "Jalapeño Poppers" },
          { name: "Mini Peppers · Pepper Jelly Cream Cheese" },
        ],
      },
      {
        heading: "Bacon Wrapped Asparagus",
        choiceNote: "$5 per serving",
        pricePerPerson: 5,
        items: [
          { name: "Hollandaise Aioli · Bang Sauce · Toasted Sesame" },
        ],
      },
      {
        heading: "Seafood",
        choiceNote: "$5 per serving",
        pricePerPerson: 5,
        items: [
          { name: "Crab Cakes · Lemon Aioli" },
          { name: "Salmon Cakes · Hollandaise Sauce" },
          { name: "Prosciutto Wrapped Shrimp · Bang Sauce" },
        ],
      },
      {
        heading: "Stuffed Mushrooms",
        choiceNote: "$4 per serving",
        pricePerPerson: 4,
        items: [
          { name: "Spinach · Cream Cheese · Peppers · Parmesan" },
          { name: "Sausage · Spinach · Cream Cheese · Peppers · Parmesan" },
          { name: "Garlic Parmesan" },
          { name: "Ratatouille · Vegetarian" },
        ],
      },
      {
        heading: "Skewers",
        choiceNote: "$3 per serving",
        pricePerPerson: 3,
        items: [
          { name: "Tomato Bocconcini Skewers" },
          { name: "Fresh Fruit Skewers" },
        ],
      },
      {
        heading: "Meat Skewers",
        choiceNote: "$5 per serving",
        pricePerPerson: 5,
        items: [
          { name: "Tequila Lime Shrimp Skewers" },
          { name: "Tri Tip · Chimichurri · Sweet Drop Pepper" },
          { name: "Chicken Satay · Spicy Peanut Sauce" },
          { name: "Antipasti · Cheese · Salami · Olives" },
        ],
      },
      {
        heading: "Mac & Cheese Cups",
        choiceNote: "$3 per serving",
        pricePerPerson: 3,
        items: [
          { name: "Classic · Herb Panko Topping" },
          { name: "Sweet Chili Mac · Mama Lil Peppers" },
          { name: "Blue Cheese Mac" },
        ],
      },
      {
        heading: "Crepes",
        choiceNote: "$5 per serving",
        pricePerPerson: 5,
        items: [
          { name: "Prosciutto · Asparagus · Boursin" },
        ],
      },
      {
        heading: "Tea Sandwiches",
        choiceNote: "$5 per serving",
        pricePerPerson: 5,
        items: [
          { name: "Egg Salad · Microgreens" },
          { name: "Chicken Salad · Arugula" },
          { name: "Ham · Brie" },
          { name: "Cucumber · Herb Cream Cheese" },
        ],
      },
      {
        heading: "Asian Crispy Wings",
        choiceNote: "$5 per serving",
        pricePerPerson: 5,
        items: [
          { name: "Gochujang Sauce · Mango Salsa · Bang Sauce" },
        ],
      },
      {
        heading: "Deviled Eggs",
        choiceNote: "$3 per serving",
        pricePerPerson: 3,
        items: [
          { name: "Egg Salad · Microgreens" },
        ],
      },
    ],
  },
  {
    slug: "hors-doeuvres-platters",
    title: "Hors D'oeuvre",
    titleLine2: "Platters",
    category: "Hors D'oeuvres",
    pricePerPerson: 0,
    priceLabel: "Pricing varies by item",
    pricingType: "platter",
    previewSections: 6,
    sections: [
      {
        heading: "Bruschetta",
        choiceNote: "Sm $45 · Lg $65",
        platterPrices: { small: 45, large: 65 },
        items: [
          { name: "Toasted Walnut · Arugula · Blue Cheese · Crostini" },
          { name: "Tomato · Basil · Garlic · Crostini" },
        ],
      },
      {
        heading: "Dip",
        choiceNote: "Sm $45 · Lg $65",
        platterPrices: { small: 45, large: 65 },
        items: [
          { name: "Goat Cheese Dip · Bacon Jam · Crostini" },
          { name: "Buffalo Chicken Dip · Fresh Corn & Flour Tortilla Chips" },
          { name: "Jalapeño Artichoke Dip · Fresh Baguette" },
        ],
      },
      {
        heading: "Meatballs",
        choiceNote: "Sm $75 · Lg $115",
        platterPrices: { small: 75, large: 115 },
        items: [
          { name: "Italian Meatballs · Basil Marinara" },
          { name: "Swedish Meatballs · Creamy Mushroom Sauce" },
          { name: "Turkey Meatballs · Sweet & Sour Sauce" },
        ],
      },
      {
        heading: "Flatbread",
        choiceNote: "Sm $45 · Lg $65",
        platterPrices: { small: 45, large: 65 },
        items: [
          { name: "Pear · Blue Cheese · Balsamic Glaze · Arugula" },
          { name: "Pepperoni · Mozzarella · Herbs" },
          { name: "Herb · Garlic · Sea Salt" },
        ],
      },
      {
        heading: "Crudité",
        choiceNote: "Sm $35 · Lg $50",
        platterPrices: { small: 35, large: 50 },
        items: [
          { name: "Fresh Assorted Vegetables · Hummus · Ranch · Aioli" },
        ],
      },
      {
        heading: "Roasted Crudité Platter",
        choiceNote: "Sm $55 · Lg $90",
        platterPrices: { small: 55, large: 90 },
        items: [
          { name: "Roasted Assorted Vegetables · Red Pepper Aioli · Basil Aioli · Chipotle Ranch" },
        ],
      },
      {
        heading: "Mezze Platter",
        choiceNote: "Sm $45 · Lg $75",
        platterPrices: { small: 45, large: 75 },
        items: [
          { name: "Tzatziki · Hummus · Spicy Hummus · Pita · Fresh Vegetables · Olive Tapenade" },
        ],
      },
      {
        heading: "Charcuterie / Antipasti",
        choiceNote: "Sm $65 · Lg $100",
        platterPrices: { small: 65, large: 100 },
        items: [
          { name: "Cured Meats · Olives · Pickled Veggies · Mustard Sauce · Fruit Spread · Grapes · Assorted Cheese" },
        ],
      },
      {
        heading: "Brie & Pepper Jelly",
        choiceNote: "Sm $40 · Lg $60",
        platterPrices: { small: 40, large: 60 },
        items: [
          { name: "Warm Brie · Pepper Jelly · Fresh Baguette" },
        ],
      },
      {
        heading: "Brie en Croûte — Honey & Nuts",
        choiceNote: "Sm $50 · Lg $70",
        platterPrices: { small: 50, large: 70 },
        items: [
          { name: "Brie wrapped in Puff Pastry · Toasted Nuts · Hot Honey" },
        ],
      },
      {
        heading: "Fresh Fruit Platter",
        choiceNote: "Sm $60 · Lg $85",
        platterPrices: { small: 60, large: 85 },
        items: [
          { name: "Variety of Seasonal Fruit" },
        ],
      },
    ],
  },
  {
    slug: "green-salads",
    platterServings: sideDishServings,
    title: "Green Salads",
    category: "Salads",
    pricePerPerson: 0,
    priceLabel: "Pricing varies by item",
    pricingType: "platter",
    sections: [
      {
        heading: "Salads",
        choiceNote: "Sm (10–15) · Md (25–30) · Lg (50–60 guests)",
        items: [
          {
            name: "Spinach Salad with Red Wine Vinaigrette",
            description: "spinach · fresh berries · red onion · fresh mushrooms · toasted walnuts · sweet red wine vinaigrette",
            addon: "Sm $40 · Md $80 · Lg $135",
            platterPrices: { small: 40, medium: 80, large: 135 },
          },
          {
            name: "Caprese Salad",
            description: "basil · fresh sliced tomato · fresh mozzarella · balsamic glaze",
            addon: "Sm $60 · Md $100 · Lg $155",
            platterPrices: { small: 60, medium: 100, large: 155 },
          },
          {
            name: "Asian Salad",
            description: "greens · cabbage · carrot · edamame · asian vinaigrette · crispy wonton strips",
            addon: "Sm $40 · Md $80 · Lg $135",
            platterPrices: { small: 40, medium: 80, large: 135 },
          },
          {
            name: "Beet & Burrata Salad",
            description: "roasted beets · mixed greens · fresh burrata · toasted pecans · balsamic vinaigrette",
            addon: "Sm $50 · Md $90 · Lg $145",
            platterPrices: { small: 50, medium: 90, large: 145 },
          },
          {
            name: "Spinach Salad with Bacon Vinaigrette",
            description: "spinach · fresh mushrooms · bacon pieces · candied walnuts · warm bacon vinaigrette",
            addon: "Sm $60 · Md $100 · Lg $155",
            platterPrices: { small: 60, medium: 100, large: 155 },
          },
          {
            name: "Fiesta Garden Salad",
            description: "leaf lettuce · red peppers · yellow corn · black beans · olives · tortilla strips · chipotle ranch",
            addon: "Sm $40 · Md $80 · Lg $135",
            platterPrices: { small: 40, medium: 80, large: 135 },
          },
          {
            name: "Tossed Wedge Salad",
            description: "iceberg wedge · tomato · blue cheese crumbles · bacon bits · focaccia croutons · blue cheese dressing",
            addon: "Sm $50 · Md $90 · Lg $145",
            platterPrices: { small: 50, medium: 90, large: 145 },
          },
          {
            name: "Picnic Salad",
            description: "mixed greens · tomato · red onion · green peas · shredded cheddar · sunflower seeds · focaccia croutons · honey mustard",
            addon: "Sm $50 · Md $90 · Lg $145",
            platterPrices: { small: 50, medium: 90, large: 145 },
          },
          {
            name: "Caesar Salad",
            description: "romaine · cherry tomato · focaccia croutons · parmesan cheese · caesar dressing",
            addon: "Sm $40 · Md $80 · Lg $135",
            platterPrices: { small: 40, medium: 80, large: 135 },
          },
          {
            name: "Italian Chopped Salad",
            description: "chopped greens · peperoncini · artichoke hearts · olives · focaccia croutons · creamy italian dressing",
            addon: "Sm $40 · Md $80 · Lg $135",
            platterPrices: { small: 40, medium: 80, large: 135 },
          },
        ],
      },
    ],
  },
  {
    slug: "family-style-meals",
    title: "Family Style",
    titleLine2: "Meals",
    category: "Family Style",
    pricePerPerson: 0,
    priceLabel: "Pricing varies by item",
    pricingType: "per-person",
    previewSections: 5,
    sections: [
      {
        heading: "Chicken Entrées",
        items: [
          {
            name: "Chicken Enchiladas",
            description: "chopped chicken thigh · hatch chili cream sauce · flour tortillas · cheese blend",
            addon: "$21 / person",
          },
          {
            name: "Chicken Parmesan",
            description: "herb panko coated chicken breast · fresh mozzarella · basil marinara",
            addon: "$21 / person",
          },
          {
            name: "Chicken with Creamy Herb Sauce",
            description: "roasted chicken breast · creamy herb sauce",
            addon: "$21 / person",
          },
          {
            name: "Chicken Picatta",
            description: "pan seared chicken · capers · sherry wine sauce",
            addon: "$22 / person",
          },
          {
            name: "Antipasto Smothered Chicken",
            description: "pan seared chicken · salami · artichoke · peperoncini · mama lil peppers · capers · mozzarella · oregano · red wine vinaigrette cream sauce",
            addon: "$24 / person",
          },
          {
            name: "Chicken Saltimbocca with Sage Cream Sauce",
            description: "pan seared chicken · crispy prosciutto · sage cream sauce",
            addon: "$25 / person",
          },
        ],
      },
      {
        heading: "Beef Entrées",
        items: [
          {
            name: "Beef Barbacoa Enchiladas",
            description: "shredded beef barbacoa · simmered beef broth red enchilada sauce · cheese blend · flour tortillas · chipotle crema",
            addon: "$22 / person",
          },
          {
            name: "Beef Stroganoff",
            description: "smoked beef tips · roasted mushrooms · egg noodle · sour cream sauce",
            addon: "$24 / person",
          },
          {
            name: "London Broil with Stone Ground Mustard Sauce",
            description: "herb roasted flank steak · stone ground mustard sauce",
            addon: "$25 / person",
          },
          {
            name: "Garlic & Rosemary New York Strip with Demi Glaze",
            description: "roasted new york strip · herb coating · demi glaze",
            addon: "$28 / person",
          },
          {
            name: "Garlic & Rosemary Roasted Prime Rib",
            description: "prime rib (choice of bone in or boneless) · herb crusted · mushroom demi glaze",
            addon: "$31 / person",
          },
          {
            name: "Beef Wellington",
            description: "beef tenderloin · prosciutto · mushroom duxelle · puff pastry",
            addon: "$35 / person",
          },
        ],
      },
      {
        heading: "Pork Entrées",
        items: [
          {
            name: "Verde Carnitas Enchiladas",
            description: "shredded pork · verde sauce · flour tortilla · queso fresco · cilantro crema",
            addon: "$21 / person",
          },
          {
            name: "Panko & Herb Crusted Pork Loin",
            description: "panko & herb crusted pork loin · mustard sauce",
            addon: "$24 / person",
          },
        ],
      },
      {
        heading: "Seafood Entrées",
        items: [
          {
            name: "Shrimp Alfredo",
            description: "pan seared shrimp · alfredo sauce · linguine pasta",
            addon: "$23 / person",
          },
          {
            name: "Poached Salmon with Citrus Beurre Blanc",
            description: "champagne poached salmon · citrus beurre blanc",
            addon: "$25 / person",
          },
          {
            name: "Teriyaki Salmon",
            description: "teriyaki glazed baked salmon · bang sauce",
            addon: "$25 / person",
          },
          {
            name: "Roasted Salmon with Béarnaise Sauce",
            description: "salmon filet · lemon · béarnaise sauce",
            addon: "$27 / person",
          },
          {
            name: "Roasted Salmon with Creamy Coconut Mango Sauce",
            description: "roasted salmon filet · creamy coconut mango sauce · fresh mango · cilantro",
            addon: "$27 / person",
          },
          {
            name: "Halibut with Curry Tomato Sauce",
            description: "pan seared halibut · coconut curry tomato sauce",
            addon: "$30 / person",
          },
        ],
      },
      {
        heading: "Vegetarian Entrées",
        items: [
          {
            name: "Roasted Portabella",
            description: "roasted portabella mushrooms · asiago cheese · red peppers · spinach filling",
            addon: "$24 / person",
          },
        ],
      },
      {
        heading: "Starch",
        choiceNote: "Choice of 1 — included",
        items: [
          { name: "Penne Pasta with Parmesan Cream Sauce", addon: "Add pesto or spinach and arugula for $1 per person", optionalUpgrade: { label: "Add pesto or spinach and arugula", pricePerPerson: 1 } },
          { name: "Creamy Risotto" },
          { name: "Herb Roasted Potato", addon: "Add truffles and arugula for $1 per person", optionalUpgrade: { label: "Add truffles and arugula", pricePerPerson: 1 } },
          { name: "Garlic Mashed Potato" },
          { name: "Smashed Baby Potato with Herb Butter Sauce" },
          { name: "Scalloped Potatoes", addon: "+$1 / person" },
          { name: "Wild Rice Pilaf" },
          { name: "Coconut Jasmine Rice" },
          { name: "Macadamia Nut Fried Rice", addon: "+$1 / person" },
        ],
      },
      {
        heading: "Salad",
        choiceNote: "Choice of 1 — included",
        items: [
          { name: "Spinach Salad", description: "fresh mushrooms · red onion · Red Wine Vinaigrette" },
          { name: "Garden Salad", description: "leafy greens · seasonal veggies · croutons · House Dressing" },
          { name: "Fiesta Garden Salad", description: "leafy greens · yellow corn · red peppers · tortilla strips · Chipotle Ranch" },
          { name: "Caesar Salad", description: "chopped romaine · cherry tomato · parmesan · croutons · Caesar" },
          { name: "Picnic Salad", description: "leafy greens · sunflower seeds · seasonal veggies · Honey Mustard" },
          { name: "Bacon Spinach Salad", description: "fresh mushrooms · red onion · blue cheese · diced bacon · Bacon Vinaigrette", addon: "+$2 / person" },
        ],
      },
      {
        heading: "Also Included",
        items: [
          { name: "Variety of Local Bread", description: "served sliced with butter on the side" },
          { name: "Starter Soup Add-On", addon: "+$4 / person" },
        ],
      },
    ],
  },
  {
    slug: "asian-rice-bowl-bar",
    title: "Asian Rice Bowl Bar",
    category: "BYO Buffet Bar",
    pricePerPerson: 19,
    pricingType: "per-person",
    sections: [
      {
        heading: "Grains / Base",
        choiceNote: "Choice of 2",
        items: [
          { name: "Jasmine Rice" },
          { name: "Brown Rice" },
          { name: "Cilantro Rice" },
          { name: "Forbidden Rice" },
          { name: "Slaw / Greens" },
          { name: "Cauliflower Rice" },
          { name: "Korean Rice" },
        ],
      },
      {
        heading: "Proteins",
        choiceNote: "Choice of 2",
        items: [
          { name: "Chicken Satay" },
          { name: "Teriyaki Chicken" },
          { name: "Beef Bulgogi" },
          { name: "Shredded Pork" },
          { name: "5 Spice" },
          { name: "Grilled Tofu" },
        ],
      },
      {
        heading: "Toppings",
        choiceNote: "Choice of 8",
        items: [
          { name: "Cilantro" },
          { name: "Avocado" },
          { name: "Tomato" },
          { name: "Bean Sprouts" },
          { name: "Diced Onion" },
          { name: "Edamame" },
          { name: "Cucumber" },
          { name: "Pineapple" },
          { name: "Cheese" },
          { name: "Nori" },
          { name: "Toasted Sesame Seeds" },
          { name: "Green Onion" },
          { name: "Crispy Wonton Strips" },
        ],
      },
      {
        heading: "Sauces",
        choiceNote: "Choice of 3",
        items: [
          { name: "Bang Sauce" },
          { name: "Gochujang" },
          { name: "Teriyaki Sauce" },
          { name: "Ponzu" },
          { name: "Sweet Chili" },
          { name: "Peanut Sauce" },
          { name: "Yum Sauce" },
          { name: "Sour Cream" },
        ],
      },
    ],
  },
  {
    slug: "baked-potato-bar",
    title: "Baked Potato Bar",
    category: "BYO Buffet Bar",
    pricePerPerson: 17,
    pricingType: "per-person",
    sections: [
      {
        heading: "Potatoes",
        items: [
          {
            name: "Seasoned Baked Russet Potatoes",
            description: "sweet potatoes available upon request",
          },
        ],
      },
      {
        heading: "Proteins",
        choiceNote: "Choice of 2",
        items: [
          { name: "Taco Ground Beef" },
          { name: "Shredded Pork" },
          { name: "Chopped Seasoned Chicken" },
          { name: "BBQ Shredded Tri Tip" },
          { name: "House Chili", description: "meat or vegetarian" },
        ],
      },
      {
        heading: "Toppings",
        items: [
          { name: "Bacon Bits" },
          { name: "Baked Beans" },
          { name: "Pico de Gallo" },
          { name: "Jalapeños" },
          { name: "Shredded Cheese" },
          { name: "Black Olives" },
          { name: "Diced Onion" },
          { name: "Green Onions" },
          { name: "BBQ Sauce" },
          { name: "Ranch" },
          { name: "Butter" },
          { name: "Sour Cream" },
          { name: "Salt & Pepper" },
        ],
      },
      {
        heading: "Salad",
        choiceNote: "Choice of 1",
        items: [
          {
            name: "Caesar Salad",
            description: "romaine · house Caesar · focaccia crouton · cherry tomato · parmesan",
          },
          {
            name: "House Salad",
            description: "greens · cherry tomato · carrots · house vinaigrette",
          },
        ],
      },
    ],
  },
  {
    slug: "pasta-bar",
    title: "Build Your Own Pasta Bar",
    category: "BYO Buffet Bar",
    pricePerPerson: 19,
    pricingType: "per-person",
    sections: [
      {
        heading: "Pasta",
        items: [
          {
            name: "Spaghetti Noodles & Penne Pasta",
            description: "served warm with oil, salt & pepper",
          },
        ],
      },
      {
        heading: "Sauces",
        items: [
          {
            name: "Beef Bolognese Sauce",
            description: "classic red sauce with ground beef",
          },
          {
            name: "Creamy Chicken Alfredo Sauce",
            description: "grilled chicken in classic parmesan alfredo sauce",
          },
          {
            name: "Garlic Pesto Sauce",
            description: "roasted veggies · creamy pesto sauce · roasted garlic",
          },
        ],
      },
      {
        heading: "Salad",
        items: [
          {
            name: "Caesar Salad",
            description: "romaine · house Caesar · focaccia crouton · cherry tomato · parmesan",
          },
        ],
      },
      {
        heading: "Bread",
        items: [
          {
            name: "Roasted Garlic Bread",
            description: "grilled baguette · roasted garlic butter",
          },
        ],
      },
    ],
  },
  {
    slug: "slider-bar",
    title: "Build Your Own Slider Bar",
    category: "BYO Buffet Bar",
    pricePerPerson: 20,
    pricingType: "per-person",
    sections: [
      {
        heading: "Buns",
        items: [
          { name: "Toasted Brioche Slider Buns" },
        ],
      },
      {
        heading: "Proteins",
        choiceNote: "Choice of 2",
        items: [
          { name: "Pulled Smoked Pork", description: "classic BBQ sauce" },
          { name: "Shredded BBQ Tri Tip", description: "Alabama white BBQ sauce" },
          { name: "Shredded Chicken", description: "mama lil aioli" },
          { name: "Smoked Turkey", description: "Italian dressing" },
          { name: "Honey Ham", description: "honey mustard" },
        ],
      },
      {
        heading: "Side",
        choiceNote: "Choice of 1",
        items: [
          { name: "Coleslaw", description: "cabbage · cilantro · carrot" },
          { name: "Pasta Salad", description: "choice of house pasta salad" },
        ],
      },
      {
        heading: "Hot Side",
        choiceNote: "Choice of 1",
        items: [
          { name: "Baked Mac & Cheese", description: "creamy cheese sauce · mini mac noodle · herb panko topping" },
          { name: "Scalloped Potatoes", description: "thin sliced golden potatoes · cheese sauce · garlic cream" },
        ],
      },
      {
        heading: "Salad",
        choiceNote: "Choice of 1",
        items: [
          { name: "Caesar Salad", description: "romaine · cherry tomato · herb croutons · caesar dressing · shaved parmesan" },
          { name: "Green Salad", description: "seasonal greens · fresh seasonal veggies · house dressing · croutons or nuts" },
        ],
      },
    ],
  },
  {
    slug: "breakfast-burritos",
    title: "Breakfast Burritos",
    category: "Breakfast",
    pricePerPerson: 7,
    pricingType: "per-person",
    sections: [
      {
        heading: "Protein",
        choiceNote: "Choice of 1",
        items: [
          { name: "Sausage" },
          { name: "Bacon" },
          { name: "Chorizo" },
          { name: "Roasted Veggies", addon: "+$1 each", upgradePerPerson: 1 },
        ],
      },
      {
        heading: "Included",
        items: [
          { name: "Scrambled Eggs" },
          { name: "Shredded Cheese" },
          { name: "Flour Tortilla" },
        ],
      },
      {
        heading: "Add Hashbrowns?",
        choiceNote: "Choice of 1",
        items: [
          { name: "Yes — add hashbrowns", addon: "+$1 each", upgradePerPerson: 1 },
          { name: "No thanks" },
        ],
      },
    ],
  },
  {
    slug: "breakfast-frittata",
    title: "Breakfast Frittata",
    category: "Breakfast",
    pricePerPerson: 5,
    pricingType: "per-person",
    sections: [
      {
        heading: "Format",
        choiceNote: "Choice of 1",
        items: [
          { name: "Casserole", addon: "$5 / person" },
          { name: "Muffin Bites", addon: "$7 / person · 2 each", baseRatePerPerson: 7 },
          { name: "Mini Bites", addon: "$6 / person · 3 each", baseRatePerPerson: 6 },
        ],
      },
      {
        heading: "Flavor",
        choiceNote: "Choice of 1",
        items: [
          { name: "Sausage & Cheddar" },
          { name: "Bacon, Goat Cheese, Tomato & Chives", addon: "+$1 / person", upgradePerPerson: 1 },
          { name: "Roasted Veggies & Swiss" },
          { name: "Chorizo, Queso Fresco & Roasted Peppers" },
          { name: "Bacon, Gruyère & Caramelized Onion" },
          { name: "Green Chili" },
          { name: "Sausage, Hashbrown & Caramelized Onion" },
        ],
      },
    ],
  },
  {
    slug: "breakfast-sides",
    title: "Breakfast",
    titleLine2: "Side Dishes",
    category: "Breakfast",
    pricePerPerson: 0,
    priceLabel: "Pricing varies by item",
    pricingType: "platter",
    platterServings: sideDishServings,
    servingGuide: "Small 32 oz. Container (serves 10–15) · Medium 80 oz. Container (serves 25–30) · Large 160 oz. Container (serves 50–60)",
    sections: [
      {
        heading: "Fruit & Sides",
        items: [
          {
            name: "Fruit Salad",
            description: "Sm. $50 · Med. $85 · Lg. $140 · Fresh Seasonal Fruit & Berries",
            platterPrices: { small: 50, medium: 85, large: 140 },
          },
          {
            name: "Fancy Fruit Salad",
            description: "Sm. $60 · Med. $95 · Lg. $150 · Fresh Seasonal Fruit & Berries · Sweet Cream Dressing",
            platterPrices: { small: 60, medium: 95, large: 150 },
          },
          {
            name: "Assorted Fruit Platter",
            description: "Sm. $65 · Med. $95 · Lg. $150",
            platterPrices: { small: 65, medium: 95, large: 150 },
          },
          {
            name: "Berry Platter",
            description: "Sm. $75 · Med. $110 · Lg. $160",
            platterPrices: { small: 75, medium: 110, large: 160 },
          },
        ],
      },
    ],
  },
];
