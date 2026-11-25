# Food: meal log, meal options and fat-loss optimization

Proposal by `nutrition-coach`, 2026-11-23, branch `feat/nutrition_flow`. **MVP built on that branch** (device-only meal log; see the MVP cut in [nutrition-flow-ux.md](nutrition-flow-ux.md) §6). `recipes.v1.json` lives in `rulesets/nutrition/` and `front/assets/rulesets/nutrition/` (a test keeps them equal).
Includes the **PO decision of 2026-11-23**: the app records what the user actually eats, per meal, and uses it to rank future options. For this feature that decision overrides "food diary" in PRD §8; **C4 (no kcal/macros) stays** unless the PO decides otherwise (§8, D1).
Evidence keys come from library 07. `[Heuristic]` marks design rules without trial evidence, and ⚠ marks values that are not yet verified against TCAC/USDA.

## 1. Evaluation of the current module (fat-loss job, J4)

**What works**

| #   | Strength                                                                                                       | Where                                                        |
| --- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| W1  | Safety-first branches with one referral card by priority; conservative defaults; TS/Python parity              | `food_branches.v1.json`, `computeAnchors.ts`, `anchors.py`   |
| W2  | F1–F6 answers are encrypted at rest (`answers_ciphertext`, AAD per revision)                                   | `food_setup/service.py`                                      |
| W3  | Protein-per-meal anchor from a reference weight, every meal in `fat_loss`; no kcal, macros or daily totals     | `anchors.v2.json`                                            |
| W4  | Weight is opt-in, shown as a weekly average after 2 weeks, and locked in the ed, low_ea and obstetric branches | `FoodScreen.tsx`, `weightTrend`                              |
| W5  | Daily adherence 1–3 feeds the recovery index with a simple, stable formula                                     | `computeScore.ts` (`adherence_max: 3`, `hydration_bonus: 5`) |

**Gaps, ranked by impact on fat loss**

| #   | Gap                                                                                                                                                                                                                                                                                                    | Evidence                                 | Fix                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- | --------------------------------------------------------- |
| G1  | **No "what to eat".** The anchors stay abstract ("a palm per meal"). The examples are a static string that F1/F2 never filter, which **breaks FR-D03**. The FR-D12 region sets are not built. The 1–3 scale asks about "your meal plan", but the app never shows one                                   | `nutrition.proteinExamples`              | §4–5 options; examples come from the user's filtered pool |
| G2  | **No per-meal signal.** A daily 1–3 can't show which meal goes off track, so a plateau can't be targeted. The FR-D08/E09 plateau proposal exists only as copy                                                                                                                                          | `fatLossPlateauCheck` key, no logic      | §2 meal log, §6.2                                         |
| G3  | **F1/F2 have drifted from the spec.** F1 has 6 codes plus an "other" boolean, while app-flow §7.0 also lists vegetarian, vegan, egg, soy, nut, halal and kosher. The F2 liked-proteins question has no UI. The server accepts **any string** in `foods_excluded` (no validation at the trust boundary) | `foodSteps.ts`, `setup/service.py` F1    | §3 catalog + validation                                   |
| G4  | No dislikes, so options would be wasted on foods the user won't eat                                                                                                                                                                                                                                    | —                                        | §3                                                        |
| G5  | Saving requires hydration (`canSubmit` needs it), but FR-D05 says it is optional. That makes 2 taps where 1 is enough                                                                                                                                                                                  | `NutritionCheckin.tsx`                   | Make it optional                                          |
| G6  | The "Foto y voz — próximamente" notice promises a feature that PRD §8 puts out of scope                                                                                                                                                                                                                | `photoVoiceNotice`                       | Remove                                                    |
| G7  | The evening food reminder (FR-C11) does not exist in the code                                                                                                                                                                                                                                          | grep: no hits                            | Deep-link it to §2                                        |
| G8  | `FoodScreen.tsx` (318 lines) and `FoodSetupScreens.tsx` (356) are over the 250-line limit for a required split                                                                                                                                                                                         | code-patterns                            | Split before adding UI                                    |
| G9  | `clinical_exclusion` is one flag covering GLP-1, kidney, diabetes, heart and others, so the per-condition rows of FR-D10 can't be expressed                                                                                                                                                            | `food_branches.py` `_clinical_triggered` | §6.3 treats all clinical cases as off; D6                 |

## 2. Meal log (records what the user eats)

Design goal: frequent, very short logs with feedback (`Harvey 2019`; `Michie 2009`; `Burke 2011`). Partial tracking without kcal has no trial evidence yet (library 07 §17), so the thresholds below are `[Heuristic]`.

**2.1 Flow.** Food tab → card "Tus comidas de hoy". It has one row per slot (§4.1), and each row shows this week's options for that slot. Entry points: the Food tab, the Today Food row, and the evening reminder (FR-C11, off by default, no health data on the lock screen). The user can edit **today and yesterday** (the day starts at 04:00).

| User action                                                                                           | Taps | Stored outcome                 |
| ----------------------------------------------------------------------------------------------------- | ---- | ------------------------------ |
| Taps **"Comí esta"** on an option card                                                                | 1    | `recipe` + `recipe_id`         |
| **"Igual que ayer"** (copies yesterday's entry for that slot)                                         | 1    | Same as yesterday's row        |
| **"Otra cosa"**: picks ingredients or dishes from the fixed catalog (frequent chips first), then Save | 3–6  | `other` + `ingredient_codes[]` |
| **"No hice esta comida"**                                                                             | 1    | `skipped`                      |

Timing: about 2 s per meal for one tap and 6–8 s for "something else". **Target: under 10 s per meal and about 30 s per day at most.** The daily 1–3 control stays on screen pre-filled, and hydration becomes optional (G5).

**2.2 Storage.** Local SQLite, synced through the existing outbox in the same way as `nutrition_checkins`:

| Table                                | Fields                                                                                                                                                                                                                                                                     | Sync                                                                                                                                                                                                                                    |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `meal_logs` (new)                    | `id, user_id, client_id, date, slot, outcome (recipe\|other\|skipped), recipe_id NULL, ingredient_codes TEXT NULL (JSON array of catalog codes), plate_match INTEGER NULL, catalog_version, updated_at, deleted_at`; unique `(user_id, date, slot)` among non-deleted rows | Yes. The server stores `recipe_id`, `ingredient_codes` and `plate_match` as an **encrypted payload** using the `food_setups` pattern, and keeps date, slot and outcome in plain columns for sync and aggregates. The server never ranks |
| `meal_option_sets` (new, local only) | `user_id, iso_week, slot, shown_ids, swapped_ids`                                                                                                                                                                                                                          | No. `shortcut: swap history is lost on reinstall; sync it if ranking quality suffers`                                                                                                                                                   |
| `nutrition_checkins`                 | + `adherence_source TEXT NULL` (`meals` \| `manual`; NULL means a legacy row, treated as manual)                                                                                                                                                                           | Yes                                                                                                                                                                                                                                     |

Privacy: food logs are sensitive health data. They are excluded from analytics: the only event is `meal_logged {slot, outcome}`, with no recipe or ingredient. They are excluded from LLM grounding except as aggregate counts. They are never logged in plaintext. Retention is decided in D4. Agent 17 must review before build.

**2.3 Plate match and the daily 1–3 (backward compatible).**

- `plate_match` (only for `other`) comes from catalog group counts. A **main meal** matches when it has ≥ 1 protein, ≤ 1 starch and no sugary drink. A **snack** matches when it has ≤ 1 starch and no sugary drink. Dishes carry their own counts (for example, bandeja paisa = 2 protein, 3 starch). This follows the GABA single-starch and liquid-calorie swaps plus the protein anchor `[Heuristic]`. It is internal and is **never shown as a label**.
- Per logged meal: `recipe` = on; `other` = on if `plate_match`, off if not. `skipped` = **excluded** from the ratio, so skipping a meal never improves the day.
- The ratio of on meals to counted meals gives the daily value: **3** at ≥ 0.75, **2** at ≥ 0.4, otherwise **1**. It is written to `nutrition_checkins.adherence` with `adherence_source = meals` after every meal log. If the user changes the control by hand, the source becomes `manual` and meal logs never overwrite it again.
- **The recovery index is unchanged.** It reads the same row and the same formula. A day with no meal log and no manual value has no nutrition input, as today. The 7-day trend and the A-017 metric "food log days/week" keep working.

**2.4 What is not logged**

| Not logged                               | Why                                                                                                                                                 |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| kcal, macros, grams, the amount eaten    | C4. Without quantities, any number would be made up, and calorie tracking carries eating-disorder risk (`Simpson 2017`; `Eikey 2021`)               |
| Free-text foods                          | NFR-03 (free text can hold diagnoses), it can't be matched offline, and there is no LLM in this feature. The picker's "Otro" is a code without text |
| Photos, voice, meal times, hunger scores | PRD §8, and no MVP rule uses them. Add them only together with a rule that consumes them                                                            |
| Alcohol                                  | Deferred by app-flow §7.0 rule 5 (D8)                                                                                                               |
| Water volume                             | Hydration stays an optional yes/no                                                                                                                  |

## 3. Disliked foods

| List                                       | Meaning                      | Filter                                                                                                                                                                                                                               | Source                                                                                          |
| ------------------------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| **Restrictions** (F1, _won't / can't eat_) | Diet pattern or allergy      | `kind: allergy` removes any recipe with the code, **including optional** ingredients. `kind: pattern` (vegetarian, vegan, halal, kosher, pork, beef) removes recipes with it as a main ingredient and shows optional ones as "Sin X" | F1 codes → `restrictions` map in the JSON. Kosher also excludes recipes that mix meat and dairy |
| **Dislikes** (_don't like_)                | Taste                        | **Hard** on main `ingredients`, **soft** on `optional` (the recipe shows "Sin {ingredient}")                                                                                                                                         | Chips from the catalog groups protein, starch, produce and fat                                  |
| **Hidden recipes**                         | "No mostrar más" on one card | Hard                                                                                                                                                                                                                                 | Per recipe id                                                                                   |

- **Granularity: fixed ingredient codes only, no free text.** Codes filter reliably offline, translate to both locales, and can't leak health detail (NFR-03). F1 "Otro" stays a boolean and keeps the assumptions line.
- **Where it is edited:** F1 is unchanged in place and gains 7 codes. Dislikes and N are **not** added to F1–F6, which keeps the safety onboarding at about 90 s. The F6 CTA "Ver mis opciones" opens a 2-step sheet (dislikes with Skip, then N). After that, Food → "Preferencias" edits restrictions, dislikes, N, meals/day and "show hidden options again". Edits re-filter right away.
- **Storage:** a `prefs: {dislikes, options_per_meal, hidden_recipes}` key in the encrypted food envelope. The server rejects codes that are not in `recipes.v1.json` (this also fixes G3 for F1 and F2 liked proteins).

## 4. Options per meal and personalization

**4.1 Settings.** **N = 1–3 options per meal, default 2** `[Heuristic]`; the PO asked for 3 (D2). Offering options supports autonomy (`Teixeira 2012`), but choice does not improve outcomes (`Yancy 2015`), so the copy never claims it does. Sets refresh **every Monday at 04:00**, which keeps shopping stable and matches meal templates (adherence-behavior §2). Slots by F2 meals/day: 2 → lunch, dinner, snack (the snack is the suggested third protein serving); 3 → breakfast, lunch, dinner; 4 or 5+ → breakfast, lunch, dinner, snack.

**4.2 Selection pipeline** (pure TS function, deterministic, client only; inputs are the ruleset, prefs, branch, goal, `meal_logs` from the last 28 days and the last 4 `meal_option_sets`):

1. **Hard filters:** slot, region, branch (§6.3), restrictions, dislikes on main ingredients, hidden recipes. Every recipe has a protein anchor (catalog invariant §5.2).
2. **Cool-down:** drop a recipe if `eaten = 0` and (`swapped ≥ 2` or `ignored ≥ 2`) in the window.
3. **Score** (below), then order by score descending, ties broken by `fnv1a32(user_id:iso_week:recipe_id)` ascending.
4. **Pick N greedily:** skip recipes shown in this slot last week (**no-repeat window = 1 week**), except **one favorite** (`eaten ≥ 3`) per slot. Skip recipes already picked for an earlier slot this week (order breakfast → lunch → dinner → snack). Prefer a **different protein code** within the slot. **Exploration:** when N ≥ 2, the last option is the best-ranked recipe the user has never eaten.
5. **Refill** if fewer than N are left by relaxing, in order: protein variety → no-repeat → cool-down. **Never relax step 1.** If the pool is still smaller than N, show what is left plus "fewOptions". With 0, show the plate guide.
6. **Portions** come from §6.1 (plate + goal + anchor) and **never** from the ranking.

**4.3 Score** `[Heuristic]`, with weights in `ranking` in the JSON so the semver bump stays in the ruleset:

`score = 3·min(eaten,3) + 2·liked + min(affinity,3) + cold − 4·swapped − 2·ignored`

| Term       | Definition                                                                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eaten`    | `meal_logs` rows with this `recipe_id` (any slot) in the last 28 days                                                                                    |
| `liked`    | 1 if the recipe's protein is in F2 liked proteins (`liked_protein_map`)                                                                                  |
| `affinity` | Main ingredients shared with the user's **top 10 codes** in 28 days (from `other` logs and the ingredients of eaten recipes; ties broken alphabetically) |
| `swapped`  | Times the recipe appears in `swapped_ids` in the window                                                                                                  |
| `ignored`  | Weeks the recipe was shown in the slot, the slot had ≥ 3 logs, and it was eaten 0 times there                                                            |
| `cold`     | **Cold start** (≤ 6 logs in the window): +1 if `cost_tier = 1`, +1 if `prep_min ≤ 15`. Otherwise 0                                                       |

The "Otra cosa" picker shows the user's top 8 codes as frequent chips.

**Required tests:**

- same inputs give the same output;
- the output is always a subset of the step-1 pool;
- an allergy on an optional ingredient excludes the recipe, while a dislike on an optional one shows "Sin X";
- 2 swaps without eating trigger the cool-down;
- favorite carry-over is at most 1;
- a pool smaller than N gets the note;
- a branch with history off (§6.3) ranks as a cold start.

**4.4 Swap and hide.** "Cambiar" replaces that card with the next eligible recipe and adds it to `swapped_ids` (a negative signal). "No mostrar más" adds it to `hidden_recipes`. Neither changes the other cards or the portions.

## 5. Recipe catalog spec (`recipes.v1.json`)

| Field                      | Spec                                                                                                                         |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `id`                       | `co_{bf\|lu\|di\|sn}_NN`, stable forever                                                                                     |
| `slots`                    | First item is the primary slot. Lunch and dinner recipes may share both                                                      |
| `regions`                  | `CO`, `US` (D7)                                                                                                              |
| `protein`                  | Main protein code (used for variety and `liked`)                                                                             |
| `plate`                    | `[protein_palms, veg_fists, carb_hands, fat_thumbs]`, the **fat-loss base plate**. Halves are allowed                        |
| `ingredients` / `optional` | Catalog codes; `optional ⊆ ingredients`                                                                                      |
| `prep_min`, `cost_tier`    | Minutes; 1 = económico, 2 = medio, 3 = alto (⚠ team estimate, colombia-food-guide §4)                                        |
| `name`, `portion`, `boost` | `{es, en}`. `portion` uses household measures only (no grams or oz). `boost` is shown when the anchor needs more than 1 palm |

**5.2 Invariants (CI test):**

- main slots have `protein_palms ≥ 1` and snacks `≥ 0.5`;
- one starch per plate;
- no sugary drinks and no deep frying;
- `boost` only uses ingredients already in the recipe;
- every code exists in the catalog;
- at least 4 recipes per slot.

**Before ship:** a palm is about 25–30 g of protein ⚠. Check the palms mapping against TCAC 2018 (D5).

**5.3 Seed** (42 recipes in `recipes.v1.json`; the block below is the original seed plus the first additions. Later plates: `co_bf_06`–`10`, `co_lu_08`–`12`, `co_di_06`–`10`, `co_sn_06`–`10`):

```json
{
  "version": "recipes.v1",
  "schema_version": "1.0.0",
  "plate_order": ["protein_palms", "veg_fists", "carb_hands", "fat_thumbs"],
  "slots_by_meals_per_day": {
    "2": ["lunch", "dinner", "snack"],
    "3": ["breakfast", "lunch", "dinner"],
    "4": ["breakfast", "lunch", "dinner", "snack"],
    "5": ["breakfast", "lunch", "dinner", "snack"]
  },
  "options_per_meal": { "min": 1, "max": 3, "default": 2 },
  "protein_palms_by_display_grams": [
    { "max_g": 32, "palms": 1 },
    { "max_g": 42, "palms": 1.5 },
    { "max_g": null, "palms": 2 }
  ],
  "goal_modifiers": {
    "fat_loss": {
      "carb_hands": 0,
      "carb_hands_strength_day": 0,
      "fat_thumbs": 0
    },
    "recomposition": {
      "carb_hands": 0,
      "carb_hands_strength_day": 0.5,
      "fat_thumbs": 0
    },
    "health": {
      "carb_hands": 0.5,
      "carb_hands_strength_day": 0.5,
      "fat_thumbs": 0
    },
    "performance": {
      "carb_hands": 0.5,
      "carb_hands_strength_day": 1,
      "fat_thumbs": 0
    },
    "build_muscle": {
      "carb_hands": 1,
      "carb_hands_strength_day": 1,
      "fat_thumbs": 1
    }
  },
  "plate_floor": { "main_carb_hands": 0.5, "snack_protein_palms": 0.5 },
  "plate_match": {
    "main": { "protein_min": 1, "starch_max": 1, "sugary_drink_max": 0 },
    "snack": { "protein_min": 0, "starch_max": 1, "sugary_drink_max": 0 }
  },
  "adherence_from_meals": { "ratio_for_3": 0.75, "ratio_for_2": 0.4 },
  "ranking": {
    "window_days": 28,
    "eaten": 3,
    "eaten_cap": 3,
    "liked_protein": 2,
    "affinity": 1,
    "affinity_cap": 3,
    "top_ingredients": 10,
    "picker_frequent_chips": 8,
    "swapped": -4,
    "ignored_week": -2,
    "ignored_min_slot_logs": 3,
    "cooldown_swaps": 2,
    "cooldown_ignored_weeks": 2,
    "cold_start_max_logs": 6,
    "cold_cost_tier": 1,
    "cold_prep_max_min": 15,
    "favorite_min_eaten": 3,
    "favorites_carryover_max": 1,
    "no_repeat_weeks": 1,
    "explore_last_option": true
  },
  "restrictions": {
    "pork": { "kind": "pattern", "excludes": ["pork"] },
    "beef": { "kind": "pattern", "excludes": ["beef", "liver"] },
    "fish": {
      "kind": "allergy",
      "excludes": ["fish_white", "tuna", "sardine"]
    },
    "shellfish": { "kind": "allergy", "excludes": ["shellfish"] },
    "dairy": {
      "kind": "allergy",
      "excludes": ["cheese_fresh", "milk", "yogurt", "kumis", "whey"]
    },
    "gluten": {
      "kind": "allergy",
      "excludes": ["bread_wheat", "pasta_wheat", "oats"]
    },
    "egg": { "kind": "allergy", "excludes": ["egg"] },
    "soy": { "kind": "allergy", "excludes": ["soy"] },
    "peanut_tree_nut": {
      "kind": "allergy",
      "excludes": ["peanut", "tree_nuts"]
    },
    "vegetarian": {
      "kind": "pattern",
      "excludes": [
        "chicken",
        "beef",
        "pork",
        "liver",
        "fish_white",
        "tuna",
        "sardine",
        "shellfish"
      ]
    },
    "vegan": {
      "kind": "pattern",
      "excludes": [
        "chicken",
        "beef",
        "pork",
        "liver",
        "fish_white",
        "tuna",
        "sardine",
        "shellfish",
        "egg",
        "cheese_fresh",
        "milk",
        "yogurt",
        "kumis",
        "whey"
      ]
    },
    "halal": { "kind": "pattern", "excludes": ["pork"] },
    "kosher": {
      "kind": "pattern",
      "excludes": ["pork", "shellfish"],
      "excludes_if_both": [
        ["chicken", "beef", "liver"],
        ["cheese_fresh", "milk", "yogurt", "kumis", "whey"]
      ]
    }
  },
  "liked_protein_map": {
    "eggs": ["egg"],
    "chicken": ["chicken"],
    "beef": ["beef", "liver"],
    "pork": ["pork"],
    "fish": ["fish_white", "sardine"],
    "canned_tuna": ["tuna"],
    "greek_yogurt": ["yogurt"],
    "cottage_cheese": ["cheese_fresh"],
    "milk": ["milk"],
    "tofu_tempeh": ["soy"],
    "beans_lentils": ["lentils", "beans", "chickpeas"],
    "protein_shake": ["whey"]
  },
  "ingredients": {
    "egg": ["protein", "Huevo", "Egg"],
    "chicken": ["protein", "Pollo", "Chicken"],
    "beef": ["protein", "Carne de res", "Beef"],
    "pork": ["protein", "Cerdo", "Pork"],
    "liver": ["protein", "Hígado de res", "Beef liver"],
    "fish_white": ["protein", "Pescado blanco", "White fish"],
    "tuna": ["protein", "Atún", "Tuna"],
    "sardine": ["protein", "Sardinas", "Sardines"],
    "shellfish": ["protein", "Mariscos", "Shellfish"],
    "cheese_fresh": ["protein", "Queso campesino", "Fresh white cheese"],
    "milk": ["protein", "Leche", "Milk"],
    "yogurt": ["protein", "Yogur", "Yogurt"],
    "kumis": ["protein", "Kumis", "Kumis"],
    "lentils": ["protein", "Lentejas", "Lentils"],
    "beans": ["protein", "Fríjoles", "Beans"],
    "chickpeas": ["protein", "Garbanzos", "Chickpeas"],
    "soy": ["protein", "Soya", "Soy"],
    "whey": ["protein", "Proteína en polvo", "Protein powder"],
    "arepa_corn": ["starch", "Arepa", "Arepa"],
    "rice": ["starch", "Arroz", "Rice"],
    "potato": ["starch", "Papa", "Potato"],
    "plantain": ["starch", "Plátano", "Plantain"],
    "yuca": ["starch", "Yuca", "Cassava"],
    "bread_wheat": ["starch", "Pan", "Bread"],
    "pasta_wheat": ["starch", "Pasta", "Pasta"],
    "oats": ["starch", "Avena", "Oats"],
    "tomato": ["produce", "Tomate", "Tomato"],
    "onion": ["produce", "Cebolla", "Onion"],
    "carrot": ["produce", "Zanahoria", "Carrot"],
    "squash": ["produce", "Ahuyama", "Squash"],
    "green_beans": ["produce", "Habichuela", "Green beans"],
    "cabbage": ["produce", "Repollo", "Cabbage"],
    "lettuce": ["produce", "Lechuga", "Lettuce"],
    "cucumber": ["produce", "Pepino", "Cucumber"],
    "spinach": ["produce", "Espinaca", "Spinach"],
    "bell_pepper": ["produce", "Pimentón", "Bell pepper"],
    "cilantro": ["produce", "Cilantro", "Cilantro"],
    "fruit": ["produce", "Fruta", "Fruit"],
    "avocado": ["fat", "Aguacate", "Avocado"],
    "oil": ["fat", "Aceite", "Oil"],
    "peanut": ["fat", "Maní", "Peanuts"],
    "tree_nuts": ["fat", "Nueces y almendras", "Tree nuts"],
    "empanada": ["dish", "Empanada", "Empanada"],
    "bandeja_paisa": ["dish", "Bandeja paisa", "Bandeja paisa"],
    "fast_food": [
      "dish",
      "Hamburguesa, perro o pizza",
      "Burger, hot dog or pizza"
    ],
    "fried_side": [
      "dish",
      "Papas fritas, patacón o buñuelo",
      "Fries, patacón or buñuelo"
    ],
    "bakery": ["dish", "Pan dulce o pandebono", "Sweet bread or cheese bread"],
    "sweets": ["dish", "Postre o dulce", "Dessert or sweets"],
    "packaged_snack": ["dish", "Mecato de paquete", "Packaged snack"],
    "sugary_drink": [
      "drink",
      "Gaseosa o jugo con azúcar",
      "Soda or sweetened juice"
    ]
  },
  "dish_counts": {
    "empanada": { "starch": 1, "fat": 1 },
    "bandeja_paisa": { "protein": 2, "starch": 3, "fat": 2 },
    "fast_food": { "protein": 1, "starch": 1, "fat": 2 },
    "fried_side": { "starch": 1, "fat": 1 },
    "bakery": { "starch": 1, "fat": 1 },
    "sweets": { "starch": 1 },
    "packaged_snack": { "starch": 1, "fat": 1 },
    "sugary_drink": { "sugary_drink": 1 }
  },
  "recipes": [
    {
      "id": "co_bf_01",
      "slots": ["breakfast"],
      "regions": ["CO"],
      "protein": "egg",
      "plate": [1, 1, 1, 1],
      "prep_min": 10,
      "cost_tier": 1,
      "ingredients": [
        "egg",
        "tomato",
        "onion",
        "arepa_corn",
        "cheese_fresh",
        "fruit"
      ],
      "optional": ["onion", "cheese_fresh"],
      "name": {
        "es": "Huevos pericos con arepa y queso",
        "en": "Eggs with tomato and onion, arepa and cheese"
      },
      "portion": {
        "es": "3 huevos pericos + 1 arepa pequeña + 1 tajada delgada de queso campesino + 1 fruta",
        "en": "3 eggs scrambled with tomato and onion + 1 small arepa + 1 thin slice of fresh cheese + 1 fruit"
      },
      "boost": { "es": "+1 huevo", "en": "+1 egg" }
    },
    {
      "id": "co_bf_02",
      "slots": ["breakfast"],
      "regions": ["CO"],
      "protein": "egg",
      "plate": [1, 0.5, 1, 1],
      "prep_min": 10,
      "cost_tier": 1,
      "ingredients": ["rice", "beans", "egg", "tomato", "onion"],
      "optional": ["onion"],
      "name": {
        "es": "Calentado ligero",
        "en": "Light calentado (rice and beans with eggs)"
      },
      "portion": {
        "es": "½ taza de arroz + ½ taza de fríjoles del día anterior + 2 huevos + hogao",
        "en": "½ cup leftover rice + ½ cup beans + 2 eggs + tomato-onion sauce"
      },
      "boost": { "es": "+1 huevo", "en": "+1 egg" }
    },
    {
      "id": "co_bf_03",
      "slots": ["breakfast"],
      "regions": ["CO"],
      "protein": "egg",
      "plate": [1, 1, 1, 1],
      "prep_min": 15,
      "cost_tier": 1,
      "ingredients": [
        "milk",
        "egg",
        "onion",
        "cilantro",
        "arepa_corn",
        "fruit"
      ],
      "optional": ["cilantro"],
      "name": {
        "es": "Changua con arepa",
        "en": "Changua (milk and egg soup) with arepa"
      },
      "portion": {
        "es": "1 taza de leche + ½ taza de agua + 2 huevos + cebolla larga y cilantro + 1 arepa pequeña + 1 fruta",
        "en": "1 cup milk + ½ cup water + 2 poached eggs + scallion and cilantro + 1 small arepa + 1 fruit"
      },
      "boost": { "es": "+1 huevo", "en": "+1 egg" }
    },
    {
      "id": "co_bf_04",
      "slots": ["breakfast", "snack"],
      "regions": ["CO", "US"],
      "protein": "yogurt",
      "plate": [1, 1, 1, 1],
      "prep_min": 3,
      "cost_tier": 2,
      "ingredients": ["yogurt", "oats", "fruit", "peanut"],
      "optional": ["peanut"],
      "name": {
        "es": "Yogur con avena, fruta y maní",
        "en": "Yogurt with oats, fruit and peanuts"
      },
      "portion": {
        "es": "1 taza de yogur natural sin azúcar o griego + 3 cucharadas de avena + 1 fruta + 1 cucharada de maní",
        "en": "1 cup plain unsweetened or Greek yogurt + 3 tbsp oats + 1 fruit + 1 tbsp peanuts"
      },
      "boost": { "es": "+½ taza de yogur", "en": "+½ cup yogurt" }
    },
    {
      "id": "co_bf_05",
      "slots": ["breakfast"],
      "regions": ["CO"],
      "protein": "chicken",
      "plate": [1, 1, 1, 1],
      "prep_min": 10,
      "cost_tier": 2,
      "ingredients": ["chicken", "arepa_corn", "tomato", "onion", "fruit"],
      "optional": ["onion"],
      "name": {
        "es": "Arepa con pollo desmechado y hogao",
        "en": "Arepa with shredded chicken and hogao"
      },
      "portion": {
        "es": "1 arepa pequeña + 1 palma de pollo desmechado + hogao + 1 fruta",
        "en": "1 small arepa + 1 palm of shredded chicken + tomato-onion sauce + 1 fruit"
      },
      "boost": { "es": "+½ palma de pollo", "en": "+½ palm of chicken" }
    },
    {
      "id": "co_lu_01",
      "slots": ["lunch", "dinner"],
      "regions": ["CO", "US"],
      "protein": "chicken",
      "plate": [1, 2, 1, 1],
      "prep_min": 20,
      "cost_tier": 2,
      "ingredients": [
        "chicken",
        "rice",
        "cabbage",
        "carrot",
        "tomato",
        "avocado"
      ],
      "optional": ["avocado"],
      "name": {
        "es": "Pollo a la plancha con arroz y ensalada",
        "en": "Grilled chicken with rice and salad"
      },
      "portion": {
        "es": "1 palma de pechuga o 1 presa sin piel + ½ taza de arroz + medio plato de repollo, zanahoria y tomate + 2 tajadas de aguacate",
        "en": "1 palm of chicken breast or 1 skinless piece + ½ cup rice + half a plate of cabbage, carrot and tomato + 2 slices of avocado"
      },
      "boost": { "es": "+½ palma de pollo", "en": "+½ palm of chicken" }
    },
    {
      "id": "co_lu_02",
      "slots": ["lunch", "dinner"],
      "regions": ["CO", "US"],
      "protein": "lentils",
      "plate": [1, 2, 1, 1],
      "prep_min": 30,
      "cost_tier": 1,
      "ingredients": [
        "lentils",
        "rice",
        "egg",
        "tomato",
        "onion",
        "carrot",
        "lettuce"
      ],
      "optional": ["egg", "onion"],
      "name": {
        "es": "Lentejas con arroz, huevo y ensalada",
        "en": "Lentils with rice, egg and salad"
      },
      "portion": {
        "es": "1 taza de lentejas + ½ taza de arroz + 1 huevo cocido + medio plato de ensalada",
        "en": "1 cup lentils + ½ cup rice + 1 boiled egg + half a plate of salad"
      },
      "boost": { "es": "+½ taza de lentejas", "en": "+½ cup lentils" }
    },
    {
      "id": "co_lu_03",
      "slots": ["lunch"],
      "regions": ["CO"],
      "protein": "chicken",
      "plate": [1, 2, 1, 1],
      "prep_min": 35,
      "cost_tier": 1,
      "ingredients": [
        "chicken",
        "potato",
        "squash",
        "carrot",
        "tomato",
        "onion"
      ],
      "optional": ["onion"],
      "name": {
        "es": "Sudado de pollo con papa y ahuyama",
        "en": "Chicken stew with potato and squash"
      },
      "portion": {
        "es": "1 presa de pollo sin piel + 1 papa mediana + ahuyama y zanahoria en el guiso",
        "en": "1 skinless chicken piece + 1 medium potato + squash and carrot in the stew"
      },
      "boost": { "es": "+½ palma de pollo", "en": "+½ palm of chicken" }
    },
    {
      "id": "co_lu_04",
      "slots": ["lunch", "dinner"],
      "regions": ["CO"],
      "protein": "beef",
      "plate": [1, 2, 1, 1],
      "prep_min": 25,
      "cost_tier": 2,
      "ingredients": [
        "beef",
        "rice",
        "green_beans",
        "carrot",
        "tomato",
        "onion"
      ],
      "optional": ["onion"],
      "name": {
        "es": "Carne molida guisada con arroz y habichuelas",
        "en": "Stewed lean ground beef with rice and green beans"
      },
      "portion": {
        "es": "1 palma de carne molida magra + ½ taza de arroz + medio plato de habichuelas y zanahoria",
        "en": "1 palm of lean ground beef + ½ cup rice + half a plate of green beans and carrot"
      },
      "boost": { "es": "+½ palma de carne", "en": "+½ palm of beef" }
    },
    {
      "id": "co_lu_05",
      "slots": ["lunch", "dinner"],
      "regions": ["CO"],
      "protein": "sardine",
      "plate": [1, 2, 1, 1],
      "prep_min": 15,
      "cost_tier": 1,
      "ingredients": [
        "sardine",
        "potato",
        "tomato",
        "onion",
        "lettuce",
        "cucumber"
      ],
      "optional": ["onion", "cucumber"],
      "name": {
        "es": "Sardinas guisadas con papa y ensalada",
        "en": "Sardines in tomato sauce with potato and salad"
      },
      "portion": {
        "es": "1 lata de sardinas en tomate + 1 papa mediana cocida + medio plato de lechuga, tomate y pepino",
        "en": "1 can of sardines in tomato sauce + 1 medium boiled potato + half a plate of lettuce, tomato and cucumber"
      },
      "boost": { "es": "+½ lata de sardinas", "en": "+½ can of sardines" }
    },
    {
      "id": "co_lu_06",
      "slots": ["lunch"],
      "regions": ["CO"],
      "protein": "liver",
      "plate": [1, 2, 1, 1],
      "prep_min": 20,
      "cost_tier": 1,
      "ingredients": ["liver", "onion", "rice", "tomato", "lettuce"],
      "optional": [],
      "name": {
        "es": "Hígado encebollado con arroz y ensalada",
        "en": "Beef liver with onions, rice and salad"
      },
      "portion": {
        "es": "1 palma de hígado de res + ½ taza de arroz + medio plato de lechuga y tomate",
        "en": "1 palm of beef liver + ½ cup rice + half a plate of lettuce and tomato"
      },
      "boost": { "es": "+½ palma de hígado", "en": "+½ palm of liver" }
    },
    {
      "id": "co_di_01",
      "slots": ["dinner", "breakfast"],
      "regions": ["CO", "US"],
      "protein": "egg",
      "plate": [1, 1, 1, 1],
      "prep_min": 10,
      "cost_tier": 1,
      "ingredients": ["egg", "spinach", "cheese_fresh", "onion", "arepa_corn"],
      "optional": ["onion", "cheese_fresh"],
      "name": {
        "es": "Omelette de espinaca y queso con arepa",
        "en": "Spinach and cheese omelet with arepa"
      },
      "portion": {
        "es": "3 huevos + 1 taza de espinaca + 1 tajada delgada de queso campesino + 1 arepa pequeña",
        "en": "3 eggs + 1 cup spinach + 1 thin slice of fresh cheese + 1 small arepa"
      },
      "boost": { "es": "+1 huevo", "en": "+1 egg" }
    },
    {
      "id": "co_di_02",
      "slots": ["dinner", "lunch"],
      "regions": ["CO", "US"],
      "protein": "tuna",
      "plate": [1, 2, 1, 1],
      "prep_min": 15,
      "cost_tier": 2,
      "ingredients": [
        "tuna",
        "potato",
        "tomato",
        "onion",
        "lettuce",
        "avocado"
      ],
      "optional": ["onion", "avocado"],
      "name": {
        "es": "Ensalada de atún con papa",
        "en": "Tuna salad with potato"
      },
      "portion": {
        "es": "1 lata de atún en agua + 1 papa mediana cocida + medio plato de lechuga, tomate y cebolla + 2 tajadas de aguacate",
        "en": "1 can of tuna in water + 1 medium boiled potato + half a plate of lettuce, tomato and onion + 2 slices of avocado"
      },
      "boost": { "es": "+½ lata de atún", "en": "+½ can of tuna" }
    },
    {
      "id": "co_di_03",
      "slots": ["dinner", "lunch"],
      "regions": ["CO"],
      "protein": "fish_white",
      "plate": [1, 2, 1, 1],
      "prep_min": 25,
      "cost_tier": 2,
      "ingredients": ["fish_white", "yuca", "carrot", "green_beans", "onion"],
      "optional": ["onion"],
      "name": {
        "es": "Pescado a la plancha con yuca y verduras",
        "en": "Grilled white fish with cassava and vegetables"
      },
      "portion": {
        "es": "1 palma de tilapia o bagre + 1 trozo pequeño de yuca cocida + medio plato de zanahoria y habichuelas al vapor",
        "en": "1 palm of tilapia or catfish + 1 small piece of boiled cassava + half a plate of steamed carrot and green beans"
      },
      "boost": { "es": "+½ palma de pescado", "en": "+½ palm of fish" }
    },
    {
      "id": "co_di_04",
      "slots": ["dinner"],
      "regions": ["CO"],
      "protein": "chicken",
      "plate": [1, 2, 1, 0.5],
      "prep_min": 40,
      "cost_tier": 1,
      "ingredients": [
        "chicken",
        "potato",
        "carrot",
        "squash",
        "onion",
        "cilantro"
      ],
      "optional": ["cilantro"],
      "name": {
        "es": "Sopa de pollo con verduras",
        "en": "Chicken and vegetable soup"
      },
      "portion": {
        "es": "1 plato hondo con 1 palma de pollo desmechado + 1 papa pequeña + zanahoria y ahuyama + cilantro",
        "en": "1 large bowl with 1 palm of shredded chicken + 1 small potato + carrot and squash + cilantro"
      },
      "boost": { "es": "+½ palma de pollo", "en": "+½ palm of chicken" }
    },
    {
      "id": "co_di_05",
      "slots": ["dinner", "lunch"],
      "regions": ["CO"],
      "protein": "chickpeas",
      "plate": [1, 1, 1, 1],
      "prep_min": 20,
      "cost_tier": 1,
      "ingredients": ["chickpeas", "rice", "tomato", "onion", "carrot", "egg"],
      "optional": ["egg", "onion"],
      "name": {
        "es": "Garbanzos guisados con arroz",
        "en": "Stewed chickpeas with rice"
      },
      "portion": {
        "es": "1 taza de garbanzos guisados con hogao + ½ taza de arroz + 1 huevo + zanahoria rallada",
        "en": "1 cup chickpeas stewed with tomato-onion sauce + ½ cup rice + 1 egg + grated carrot"
      },
      "boost": { "es": "+½ taza de garbanzos", "en": "+½ cup chickpeas" }
    },
    {
      "id": "co_sn_01",
      "slots": ["snack"],
      "regions": ["CO", "US"],
      "protein": "yogurt",
      "plate": [0.5, 1, 0, 0],
      "prep_min": 2,
      "cost_tier": 2,
      "ingredients": ["yogurt", "fruit"],
      "optional": [],
      "name": {
        "es": "Yogur natural con fruta",
        "en": "Plain yogurt with fruit"
      },
      "portion": {
        "es": "1 taza de yogur natural sin azúcar + 1 fruta",
        "en": "1 cup plain unsweetened yogurt + 1 fruit"
      },
      "boost": { "es": "Usa yogur griego", "en": "Use Greek yogurt" }
    },
    {
      "id": "co_sn_02",
      "slots": ["snack"],
      "regions": ["CO", "US"],
      "protein": "egg",
      "plate": [0.5, 1, 0, 0],
      "prep_min": 12,
      "cost_tier": 1,
      "ingredients": ["egg", "fruit"],
      "optional": [],
      "name": {
        "es": "Huevos duros con fruta",
        "en": "Hard-boiled eggs with fruit"
      },
      "portion": {
        "es": "2 huevos duros + 1 fruta",
        "en": "2 hard-boiled eggs + 1 fruit"
      },
      "boost": { "es": "+1 huevo", "en": "+1 egg" }
    },
    {
      "id": "co_sn_03",
      "slots": ["snack"],
      "regions": ["CO"],
      "protein": "tuna",
      "plate": [1, 0.5, 1, 0],
      "prep_min": 5,
      "cost_tier": 2,
      "ingredients": ["tuna", "arepa_corn", "tomato"],
      "optional": ["tomato"],
      "name": {
        "es": "Atún con arepa pequeña",
        "en": "Tuna with a small arepa"
      },
      "portion": {
        "es": "1 lata de atún en agua con tomate picado + 1 arepa pequeña",
        "en": "1 can of tuna in water with chopped tomato + 1 small arepa"
      },
      "boost": { "es": "+½ lata de atún", "en": "+½ can of tuna" }
    },
    {
      "id": "co_sn_04",
      "slots": ["snack"],
      "regions": ["CO"],
      "protein": "cheese_fresh",
      "plate": [0.5, 1, 0, 0],
      "prep_min": 2,
      "cost_tier": 2,
      "ingredients": ["cheese_fresh", "fruit"],
      "optional": [],
      "name": {
        "es": "Queso campesino con fruta",
        "en": "Fresh white cheese with fruit"
      },
      "portion": {
        "es": "2 tajadas delgadas de queso campesino + 1 fruta",
        "en": "2 thin slices of fresh white cheese + 1 fruit"
      },
      "boost": { "es": "+1 tajada de queso", "en": "+1 slice of cheese" }
    },
    {
      "id": "co_lu_07",
      "slots": ["lunch", "dinner"],
      "regions": ["CO"],
      "protein": "beef",
      "plate": [1, 1, 1, 1],
      "prep_min": 20,
      "cost_tier": 2,
      "ingredients": ["beef", "bread_wheat", "lettuce", "tomato", "onion"],
      "optional": ["onion"],
      "name": {
        "es": "Hamburguesa de carne molida con ensalada",
        "en": "Ground-beef burger with salad"
      },
      "portion": {
        "es": "1 pan + carne molida magra del tamaño de tu palma, sellada en sartén con poco aceite + lechuga y tomate. Sin papas fritas",
        "en": "1 bun + a palm of lean ground beef, seared in a pan with a little oil + lettuce and tomato. No fries"
      },
      "boost": {
        "es": "+½ palma de carne molida",
        "en": "+½ palm of ground beef"
      }
    },
    {
      "id": "co_sn_05",
      "slots": ["snack"],
      "regions": ["CO"],
      "protein": "egg",
      "plate": [0.5, 1, 1, 0],
      "prep_min": 8,
      "cost_tier": 1,
      "ingredients": ["egg", "arepa_corn", "fruit"],
      "optional": [],
      "name": {
        "es": "Arepa con huevos revueltos",
        "en": "Arepa with scrambled eggs"
      },
      "portion": {
        "es": "2 huevos revueltos + 1 arepa pequeña + 1 fruta",
        "en": "2 scrambled eggs + 1 small arepa + 1 fruit"
      },
      "boost": { "es": "+1 huevo", "en": "+1 egg" }
    }
  ]
}
```

Known seed gap: **vegan users get 2 lunch/dinner options and none for breakfast or snack**, so they see "fewOptions" or the plate guide. v1.1 needs soy and legume breakfasts and snacks.

## 6. Fat-loss optimization and safety branches

**6.1 Portions.** The plate is the authored fat-loss plate plus the `goal_modifiers` for the **effective** goal (the branch override applies first) plus `carb_hands_strength_day` on Training's `strength` day kind (read only). Protein palms come from `display_grams_per_meal` (≤ 32 g → 1, ≤ 42 g → 1½, more → 2; snack = half, min ½) `[Heuristic]` ⚠. When palms are above 1, the card shows `boost`. The fat-loss levers are composition, not small plates: protein at every meal and half a plate of vegetables (`Wycherley 2012`; `Holt 1995`), one starch, no liquid calories. That is colombia-food-guide §2/§6, and `Dansinger 2005` says adherence matters more than diet type. No rule ever cuts protein, removes a meal, or goes below `plate_floor`.

**6.2 Plateau → one habit proposal** (FR-D08/E09). It applies only to `fat_loss` with weight tracking on, weight rate enabled, and the weekly average off the band for 2–3 weeks. One proposal per 2-week window, using the existing Accept / Not now card. The first rule that matches over the last 14 days of `meal_logs` wins:

1. The weakest main slot (≥ 5 logs, on-ratio < 0.7) → "slot": next week that slot ranks recipes with `prep_min ≤ 15` first.
2. `sugary_drink` logged on ≥ 3 days a week → "drinks".
3. A main meal with ≥ 2 starches on ≥ 3 days a week → "oneStarch".
4. Otherwise → "veg" (+1 vegetable fist at lunch and dinner).
5. Steps (+2,000/day) are **not** proposed here. They go to `training-coach` as a request (FR-B29).

The log feeds proposals and ranking only. **No kcal is estimated** from it.

**6.3 Branches.** Per column, the most restrictive value wins, whatever the order of activation. "Off" means hidden, not deleted.

| Branch                                                         | Options                             | Portions                      | Plate goal                                        | Meal log                                                    | History in ranking | Plateau         |
| -------------------------------------------------------------- | ----------------------------------- | ----------------------------- | ------------------------------------------------- | ----------------------------------------------------------- | ------------------ | --------------- |
| None                                                           | On, N                               | Hands + boost                 | User goal                                         | On (3 outcomes)                                             | Yes                | `fat_loss` only |
| Setup incomplete                                               | Locked ("finish setup")             | —                             | —                                                 | Off                                                         | —                  | Off             |
| **ed**                                                         | "Ideas de comida", cold-start order | **None** (no hands, no boost) | `health`                                          | **Off**: daily check-in only; past logs hidden and not used | No                 | Off             |
| **low_ea**                                                     | On                                  | Hands, no boost               | `performance` modifiers (more carbs; maintenance) | **Off** (Tier 0)                                            | No                 | Off             |
| **clinical** (all F3 kinds, GLP-1, bariatric, prescribed diet) | **Off** → plate guide + referral    | —                             | —                                                 | **Off**; the prescribed diet wins                           | No                 | Off             |
| **obstetric**                                                  | **Off** → plate guide + referral    | —                             | —                                                 | **Off**                                                     | No                 | Off             |
| limited_screening                                              | On                                  | Hands + boost                 | `health`                                          | On                                                          | Yes                | Off             |
| BMI < 18.5 with fat_loss/recomp                                | On                                  | Hands + boost                 | `health`                                          | On                                                          | Yes                | Off             |

Rules that apply in every branch:

- The meal log never says "off plan", "cheat", "fuera del plan" or "compensar".
- A skipped meal is never praised.
- No streaks.
- Frequent skipping (≥ 4 main meals skipped out of ≥ 7 logs in 7 days) shows `meals.regularMeals` once a week. It never sets a flag by itself, because F4 is the detection criterion. The coach gets the status only.

## 7. Copy (namespace `nutrition`; plurals use i18next `_one` / `_other`)

| Key                                                                         | es-CO                                                                                                                                | en                                                                                                                     |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `meals.todayTitle`                                                          | Tus comidas de hoy                                                                                                                   | Your meals today                                                                                                       |
| `meals.slot.{breakfast,lunch,dinner,snack}`                                 | Desayuno · Almuerzo · Cena · Merienda                                                                                                | Breakfast · Lunch · Dinner · Snack                                                                                     |
| `meals.ateThis`                                                             | Comí esta                                                                                                                            | I had this                                                                                                             |
| `meals.sameAsYesterday`                                                     | Igual que ayer                                                                                                                       | Same as yesterday                                                                                                      |
| `meals.somethingElse`                                                       | Otra cosa                                                                                                                            | Something else                                                                                                         |
| `meals.skipped`                                                             | No hice esta comida                                                                                                                  | Didn't have this meal                                                                                                  |
| `meals.pickTitle`                                                           | ¿Qué comiste?                                                                                                                        | What did you have?                                                                                                     |
| `meals.pickFrequent`                                                        | Lo que más registras                                                                                                                 | Your usual picks                                                                                                       |
| `meals.pickOther`                                                           | Otro (sin detalle)                                                                                                                   | Other (no details)                                                                                                     |
| `meals.group.{protein,starch,produce,fat,dish,drink}`                       | Proteínas · Almidones · Verduras y frutas · Grasas · Platos preparados · Bebidas                                                     | Proteins · Starches · Vegetables and fruit · Fats · Prepared dishes · Drinks                                           |
| `meals.logged`                                                              | Listo, quedó registrada.                                                                                                             | Done, it's logged.                                                                                                     |
| `meals.dayDerived`                                                          | Tu día va: {{label}}. Puedes cambiarlo.                                                                                              | Your day so far: {{label}}. You can change it.                                                                         |
| `meals.nextMeal`                                                            | Pasa. Lo importante es la próxima comida.                                                                                            | It happens. What matters is your next meal.                                                                            |
| `meals.regularMeals`                                                        | Comer con regularidad te da energía para entrenar. Si te cuesta, cuéntale al coach.                                                  | Regular meals give you energy to train. If it's hard, tell the coach.                                                  |
| `meals.optionsTitle`                                                        | Tus opciones de {{slot}}                                                                                                             | Your {{slot}} options                                                                                                  |
| `meals.ideasTitle`                                                          | Ideas de comida                                                                                                                      | Meal ideas                                                                                                             |
| `meals.swap` · `meals.hide`                                                 | Cambiar · No mostrar más                                                                                                             | Swap · Don't show again                                                                                                |
| `meals.prep`                                                                | {{min}} min                                                                                                                          | {{min}} min                                                                                                            |
| `meals.without`                                                             | Sin {{ingredient}}                                                                                                                   | Without {{ingredient}}                                                                                                 |
| `meals.boost`                                                               | Para tu porción: {{boost}}                                                                                                           | For your portion: {{boost}}                                                                                            |
| `meals.plate.protein_one/_other`                                            | {{amount}} palma de proteína / palmas de proteína                                                                                    | {{amount}} palm / palms of protein                                                                                     |
| `meals.plate.veg_one/_other`                                                | {{amount}} puño de verduras o fruta / puños…                                                                                         | {{amount}} fist / fists of vegetables or fruit                                                                         |
| `meals.plate.carb_one/_other`                                               | {{amount}} mano ahuecada de almidón / manos…                                                                                         | {{amount}} cupped hand / hands of starch                                                                               |
| `meals.plate.fat_one/_other`                                                | {{amount}} pulgar de grasa / pulgares…                                                                                               | {{amount}} thumb / thumbs of fat                                                                                       |
| `meals.plateGuide`                                                          | Guía del plato: una proteína, medio plato de verduras, un solo almidón y un poco de grasa.                                           | Plate guide: a protein, half a plate of vegetables, one starch and a little fat.                                       |
| `meals.refresh`                                                             | Tus opciones cambian cada lunes.                                                                                                     | Your options refresh every Monday.                                                                                     |
| `meals.fewOptions_one/_other`                                               | Con tus preferencias hay {{count}} opción / opciones para esta comida.                                                               | With your preferences there is {{count}} option / are {{count}} options for this meal.                                 |
| `meals.noOptions`                                                           | Aún no tenemos opciones con tus preferencias. Usa la guía del plato.                                                                 | We don't have options for your preferences yet. Use the plate guide.                                                   |
| `meals.unavailable`                                                         | Por tu situación de salud, tu médico o nutricionista define tu plan. Aquí tienes la guía general del plato.                          | Because of your health situation, your doctor or dietitian sets your plan. Here's the general plate guide.             |
| `meals.seeOptions`                                                          | Ver mis opciones                                                                                                                     | See my options                                                                                                         |
| `meals.reminder`                                                            | ¿Registramos tus comidas de hoy?                                                                                                     | Log today's meals?                                                                                                     |
| `meals.prefs.title`                                                         | Tus preferencias de comida                                                                                                           | Your food preferences                                                                                                  |
| `meals.prefs.dislikes`                                                      | ¿Qué ingredientes no te gustan?                                                                                                      | Which ingredients don't you like?                                                                                      |
| `meals.prefs.dislikesHelper`                                                | No los incluimos en tus opciones. Puedes cambiarlos cuando quieras.                                                                  | We'll leave them out of your options. You can change them any time.                                                    |
| `meals.prefs.options`                                                       | ¿Cuántas opciones quieres por comida?                                                                                                | How many options do you want per meal?                                                                                 |
| `meals.prefs.showHidden`                                                    | Volver a mostrar las opciones ocultas                                                                                                | Show hidden options again                                                                                              |
| `foodSetup.exclude.{vegetarian,vegan,egg,soy,peanut_tree_nut,halal,kosher}` | Vegetariano (huevo y lácteos sí) · Vegano · Alergia al huevo · Alergia a la soya · Alergia al maní o a frutos secos · Halal · Kosher | Vegetarian (eggs and dairy are fine) · Vegan · Egg allergy · Soy allergy · Peanut or tree-nut allergy · Halal · Kosher |
| `meals.proposal.intro`                                                      | Tu promedio semanal se ha mantenido {{weeks}} semanas. Es normal; probemos un ajuste pequeño.                                        | Your weekly average has held for {{weeks}} weeks. That's normal; let's try one small change.                           |
| `meals.proposal.slot`                                                       | Probemos opciones más rápidas para tu {{slot}}.                                                                                      | Let's try quicker options for your {{slot}}.                                                                           |
| `meals.proposal.drinks`                                                     | Esta semana, agua o jugo sin azúcar con las comidas.                                                                                 | This week, water or unsweetened juice with meals.                                                                      |
| `meals.proposal.oneStarch`                                                  | Un solo almidón por comida: arroz, papa, plátano o arepa.                                                                            | One starch per meal: rice, potato, plantain or arepa.                                                                  |
| `meals.proposal.veg`                                                        | Agrega un puño de verduras al almuerzo y a la cena.                                                                                  | Add a fist of vegetables to lunch and dinner.                                                                          |

Ingredient and recipe names live in `recipes.v1.json` (`{es, en}`) and are versioned with the catalog. Remove `photoVoiceNotice` (G6).

## 8. Open decisions for the PO

1. **C4 (kcal/macros)**: keep it out. Recommendation: **keep C4**. The log has no quantities, so any kcal number would be invented, and plate-match already gives the fat-loss signal. Also update PRD §8 and add FR-D13–D16 for the meal log, preferences, options and ranking.
2. **Default N**: recommend **2** (range 1–3). With 3 and a 20-recipe seed, filtered users run out of variety quickly. Raise the default to 3 once the catalog has 40 or more recipes.
3. **Refresh cadence**: recommend **weekly** (shopping, templates), not daily.
4. **Meal-log retention**: recommend **90 days rolling** of raw rows (the ranking uses 28 days), plus export and delete as NFR-03 requires. Agent 17 review before build.
5. **Gate before ship**: check the palms mapping and the seed against TCAC 2018 (⚠), and do a **legal review** of individualized meal options (library 07 §28; Ley 73 de 1979 to confirm). Recommendation: frame them as "ideas", never as a prescribed diet, and run both checks before the Colombia real-client test.
6. **Clinical branch** (G9): recommend **off for every clinical answer for now**. Later, split GLP-1 into its own flag so it can get protein-forward ideas, which needs a ruleset change with parity fixtures.
7. **US region**: recommend showing only recipes tagged `US` (7 now: 2 breakfast, 3 lunch, 4 dinner and 3 snack slots) and hiding a slot's options when its pool is empty, until a US set is verified against USDA.
8. **Alcohol in the picker**: recommend **not in the MVP** (app-flow §7.0 rule 5). Revisit with the coach's lapse if–then plans.
9. **Neutral daily labels in ed and low_ea** (today: "Fuera de mi plan"): recommend a branch variant: "Me costó · Más o menos · Bien" / "It was hard · So-so · Went well".

**Implementation map** (for `react-frontend` / `backend-developer`, after the lean gate):

- the ruleset file in both `rulesets/nutrition/` and `front/assets/rulesets/nutrition/`, plus a `CONTRACT.md` entry;
- `FOOD_EXCLUDE_CODES` + 7 codes;
- server validation of F1, F2 and `prefs` against the catalog;
- `meal_logs`, `meal_option_sets` and `adherence_source` in `front/src/db/schema.ts` and the sync engine;
- a server table with an encrypted payload;
- pure TS functions `filterRecipes`, `rankRecipes`, `plateFor`, `plateMatch`, `deriveAdherence` with the tests in §4.3. No Python twin, because the server never ranks;
- hydration made optional;
- `FoodScreen` split.

**Training:** no `handoff_request`. The feature only reads the day kind, and steps stay a `training-coach` request (§6.2).
