/**
 * Single source of truth for instrument specification option lists.
 *
 * Used by:
 *  - SpecificationsForm (the Add Listing / quote request spec form)
 *  - BuilderSpecificationsEditor (My Specifications - the options a builder offers)
 *  - Builder Onboarding (Part 1 instrument categories)
 *
 * Keeping them here means a builder's offered options, their listings, and the
 * buyer's request form can never drift apart.
 */

export const INSTRUMENT_CATEGORIES = [
  "Electric Guitars",
  "Electric Bass Guitar",
  "Acoustic Guitar",
  "Acoustic Bass Guitar",
  "Other",
];

/**
 * Older records may still hold a previous category name. Filters run stored
 * values through this so nothing saved under an old label goes missing.
 */
const LEGACY_CATEGORY_NAMES = {
  "Electric Guitar": "Electric Guitars",
  "Electric Bass": "Electric Bass Guitar",
  "Electric Bass Guitars": "Electric Bass Guitar",
  "Acoustic Guitars": "Acoustic Guitar",
  "Acoustic Electric Bass": "Acoustic Bass Guitar",
  "Acoustic Electric Bass Guitars": "Acoustic Bass Guitar",
};

export function normalizeInstrumentCategory(value) {
  if (!value) return value;
  return LEGACY_CATEGORY_NAMES[value] || value;
}

export const ACOUSTIC_SIDES_BACK = [
  "African Blackwood", "African Mahogany / Khaya", "American Cherry", "Black Limba / Korina",
  "Black Walnut", "Bocote", "Bubinga", "Chechen", "Claro Walnut", "Cocobolo",
  "East Indian Rosewood", "Gaboon Ebony", "Gonçalo Alves", "Granadillo", "Honduran Mahogany",
  "Honduran Rosewood", "Katalox", "Koa", "Macassar Ebony", "Madagascar Rosewood",
  "Mahogany", "Mango", "Maple", "Mediterranean Cypress", "Myrtle", "Oak",
  "Osage Orange", "Ovangkol", "Padauk", "Pau Ferro / Bolivian Rosewood", "Sapele",
  "Sassafras", "Sipo", "Spanish Cedar", "Sycamore", "Tasmanian Blackwood",
  "Walnut", "Wenge", "White Limba / Korina", "Zebrawood", "Ziricote",
  "Other / Custom Wood"
];

export const ACOUSTIC_TOP = [
  "Adirondack Spruce / Red Spruce", "Alpine Spruce", "Carpathian Spruce", "Douglas Fir",
  "Engelmann Spruce", "European Spruce", "German Spruce", "Italian Spruce", "Koa",
  "Lutz Spruce", "Mahogany", "Norway Spruce", "Port Orford Cedar", "Redwood",
  "Sitka Spruce", "Western Red Cedar", "Western Hemlock", "Yellow Cedar / Alaska Cedar",
  "Other / Custom Wood"
];

export const ELECTRIC_WOOD = [
  "African Blackwood", "African Mahogany / Khaya", "Alder", "American Cherry",
  "American Elm", "American Sycamore", "Ash", "Aspen", "Basswood", "Black Limba / Korina",
  "Black Walnut", "Bloodwood", "Bocote", "Bubinga", "Buckeye", "Catalpa", "Chechen",
  "Claro Walnut", "Cocobolo", "Douglas Fir", "Gaboon Ebony", "Gonçalo Alves",
  "Granadillo", "Hackberry", "Hard Ash / Northern Ash", "Hard Maple", "Honduran Mahogany",
  "Katalox", "Koa", "Lacewood", "Macassar Ebony", "Mahogany", "Mango", "Maple",
  "Myrtle", "Oak", "Ovangkol", "Padauk", "Paulownia", "Pine", "Poplar",
  "Port Orford Cedar", "Purpleheart", "Redwood", "Roasted Maple", "Sapele", "Sassafras",
  "Sipo", "Soft Maple", "Spanish Cedar", "Sugar Pine", "Swamp Ash",
  "Tasmanian Blackwood", "Walnut", "Wenge", "White Limba / Korina", "Yellowheart",
  "Zebrawood", "Ziricote", "Other / Custom Wood"
];

export const FRETBOARD_MATERIAL = [
  "African Blackwood", "Bloodwood", "Bocote", "Bubinga", "Chechen", "Cocobolo",
  "East Indian Rosewood", "Gaboon Ebony", "Gonçalo Alves", "Granadillo",
  "Honduran Rosewood", "Indian Laurel", "Jatoba", "Katalox", "Macassar Ebony",
  "Madagascar Rosewood", "Maple", "Padauk", "Pau Ferro / Bolivian Rosewood", "Persimmon",
  "Purpleheart", "Roasted Maple", "Snakewood", "Wenge", "Ziricote",
  "Richlite", "Micarta / Composite", "Other / Custom Material"
];