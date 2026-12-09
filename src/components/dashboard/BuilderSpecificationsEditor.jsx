/**
 * BuilderSpecificationsEditor
 * Lets a builder define what options they offer for each specification field.
 * For enum-based specs: multi-select checkboxes from predefined options.
 * For free-text specs: a notes textarea describing what they offer.
 */

import { INSTRUMENT_CATEGORIES, ELECTRIC_WOOD, ACOUSTIC_TOP, ACOUSTIC_SIDES_BACK, FRETBOARD_MATERIAL } from "@/lib/specOptions";

// Same lists the Add Listing form uses, so a builder's offered options and their
// listings can't drift apart. Top/back cover both electric and acoustic woods,
// shown as two A-Z groups. A wood that appears in both lists (Koa, Mahogany...)
// is shown once, in the first group, so it can't be selected twice.
const sortAZ = (list) => [...list].sort((a, b) => a.localeCompare(b));

function groupedOptions(electricLabel, electric, acousticLabel, acoustic) {
  const seen = new Set(electric);
  return [
    { label: electricLabel, options: sortAZ(electric) },
    { label: acousticLabel, options: sortAZ(acoustic.filter(o => !seen.has(o))), acoustic: true },
  ];
}

const TOP_WOOD_GROUPS = groupedOptions("Electric", ELECTRIC_WOOD, "Acoustic tops", ACOUSTIC_TOP);
const BACK_WOOD_GROUPS = groupedOptions("Electric", ELECTRIC_WOOD, "Acoustic back and sides", ACOUSTIC_SIDES_BACK);

const SPEC_DEFINITIONS = [
  {
    key: "instrumentCategory",
    label: "Instrument Categories",
    type: "multiselect",
    options: INSTRUMENT_CATEGORIES,
  },
  {
    key: "handedness",
    label: "Handedness",
    type: "multiselect",
    options: ["Right-Handed", "Left-Handed"],
  },
  {
    key: "numberOfStrings",
    label: "Number of Strings",
    type: "multiselect",
    options: ["4 String", "5 String", "6 String", "8 String", "12 String", "Other"],
  },
  {
    key: "bodyConstruction",
    label: "Body Construction",
    type: "multiselect",
    options: ["One Piece", "Two Piece", "Three Piece", "Other"],
  },
  {
    key: "topWood",
    label: "Top / Body Wood",
    type: "multiselect",
    selectAll: true,
    groups: TOP_WOOD_GROUPS,
  },
  {
    key: "backWood",
    label: "Back Wood",
    type: "multiselect",
    selectAll: true,
    groups: BACK_WOOD_GROUPS,
  },
  {
    key: "middleWood",
    label: "Middle Wood",
    type: "multiselect",
    selectAll: true,
    options: ELECTRIC_WOOD,
  },
  {
    key: "sideWood",
    label: "Side Wood (acoustic)",
    type: "multiselect",
    selectAll: true,
    options: ACOUSTIC_SIDES_BACK,
  },
  {
    key: "topGrainDetails",
    label: "Top Grain Details",
    type: "multiselect",
    options: ["Birdseye", "Burled", "Flamed", "Plain", "Quilted", "Spalted", "Other"],
  },
  {
    key: "finishPattern",
    label: "Finish Patterns",
    type: "multiselect",
    options: ["Solid", "Sunburst", "Fade", "Other"],
  },
  {
    key: "color",
    label: "Available Colors",
    type: "multiselect",
    options: ["Natural", "Blue", "Brown", "Black", "Red", "Purple", "Pink", "Gold/Yellow", "Green", "Silver", "Gray", "Other"],
  },
  {
    key: "frets",
    label: "Fret Types",
    type: "multiselect",
    options: ["Fretless", "Medium", "Tall", "Jumbo", "Other"],
  },
  {
    key: "fretboardRadius",
    label: "Fretboard Radius",
    type: "multiselect",
    options: ['N/A', '7.25"', '9.5"', '10"', '12"', '13.78"', '14"', '15"', '16"', '17"', '20"', "Other"],
  },
  {
    key: "activePassivePickups",
    label: "Pickup Type",
    type: "multiselect",
    options: ["Active", "Passive"],
  },
  {
    key: "preamp",
    label: "Preamp Available",
    type: "multiselect",
    options: ["Yes", "No"],
  },
  {
    key: "caseIncludes",
    label: "Case Included",
    type: "multiselect",
    options: ["Yes", "No"],
  },
  {
    key: "finishMaterialsDescription",
    label: "Finish Materials",
    type: "notes",
    placeholder: "Describe the finish materials you offer (e.g. nitrocellulose lacquer, polyester, oil finish...)",
  },
  {
    key: "neckConstruction",
    label: "Neck Construction",
    type: "notes",
    placeholder: "Describe neck construction options (e.g. bolt-on, set neck, neck-through...)",
  },
  {
    key: "neckMaterials",
    label: "Neck Materials",
    type: "notes",
    placeholder: "Describe neck wood options (e.g. maple, mahogany, multi-laminate...)",
  },
  {
    key: "fretMaterial",
    label: "Fretboard Material",
    type: "multiselect",
    selectAll: true,
    options: FRETBOARD_MATERIAL,
  },
  {
    key: "pickupConfiguration",
    label: "Pickup Configurations",
    type: "notes",
    placeholder: "Describe pickup configurations you offer (e.g. HSS, HH, SSS, P/J, split-coil...)",
  },
  {
    key: "nutMaterial",
    label: "Nut Material",
    type: "notes",
    placeholder: "Describe nut material options (e.g. bone, TUSQ, brass, graphite...)",
  },
];

function MultiSelectSpec({ definition, value, onChange, buildsAcoustic }) {
  const selected = value?.options || [];
  const notes = value?.notes || "";

  // Acoustic woods only show when the builder offers an acoustic instrument.
  const groups = definition.groups
    ? definition.groups.filter(group => buildsAcoustic || !group.acoustic)
    : [{ options: definition.options }];

  function toggleOption(opt) {
    const next = selected.includes(opt)
      ? selected.filter(o => o !== opt)
      : [...selected, opt];
    onChange({ options: next, notes });
  }

  function toggleGroup(options) {
    const allSelected = options.every(o => selected.includes(o));
    const next = allSelected
      ? selected.filter(o => !options.includes(o))
      : [...selected, ...options.filter(o => !selected.includes(o))];
    onChange({ options: next, notes });
  }

  return (
    <div className="bg-white border border-stone-200 rounded-xl p-4">
      <p className="text-xs font-semibold text-stone-700 mb-2">{definition.label}</p>
      <div className="space-y-3 mb-3">
        {groups.map((group, gi) => (
          <div key={group.label || gi}>
            {(group.label || definition.selectAll) && (
              <div className="flex items-center justify-between gap-2 mb-1.5">
                {group.label
                  ? <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400">{group.label}</p>
                  : <span />}
                {definition.selectAll && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.options)}
                    className="text-[10px] font-semibold uppercase tracking-widest text-wine-600 hover:underline"
                  >
                    {group.options.every(o => selected.includes(o)) ? "Clear" : "Select all"}
                  </button>
                )}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {group.options.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleOption(opt)}
                  className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                    selected.includes(opt)
                      ? "bg-wine-500 border-wine-500 text-white"
                      : "bg-white border-stone-300 text-stone-600 hover:border-wine-400"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <input
        type="text"
        value={notes}
        onChange={e => onChange({ options: selected, notes: e.target.value })}
        placeholder="Optional note to buyers."
        className="w-full border border-stone-200 rounded-lg px-3 py-1.5 text-xs text-stone-600 focus:outline-none focus:ring-1 focus:ring-wine-400 bg-stone-50"
      />
    </div>
  );
}

function NotesSpec({ definition, value, onChange }) {
  const notes = value?.notes || "";
  return (
    <div className="bg-white border border-stone-200 rounded-xl p-4">
      <p className="text-xs font-semibold text-stone-700 mb-2">{definition.label}</p>
      <textarea
        value={notes}
        onChange={e => onChange({ notes: e.target.value })}
        placeholder={definition.placeholder}
        rows={2}
        className="w-full border border-stone-200 rounded-lg px-3 py-1.5 text-xs text-stone-600 focus:outline-none focus:ring-1 focus:ring-wine-400 bg-stone-50 resize-none"
      />
    </div>
  );
}

export default function BuilderSpecificationsEditor({ specOptions = {}, onChange, hideIntro = false }) {
  function updateSpec(key, val) {
    onChange({ ...specOptions, [key]: val });
  }

  // Acoustic groups and the acoustic side wood only appear when the builder
  // offers an acoustic instrument. Nothing selected yet shows every list.
  const selectedCategories = specOptions.instrumentCategory?.options || [];
  const buildsAcoustic = selectedCategories.length === 0
    || selectedCategories.some(c => c === "Acoustic Guitar" || c === "Acoustic Bass Guitar");
  const definitions = buildsAcoustic
    ? SPEC_DEFINITIONS
    : SPEC_DEFINITIONS.filter(def => def.key !== "sideWood");

  return (
    <div className="space-y-3">
      {!hideIntro && (
        <p className="text-xs text-stone-500 leading-relaxed">
          For each specification, select the options you offer. Buyers will only see your available options when filling out the request form. Add notes to give buyers extra guidance.
        </p>
      )}
      {definitions.map(def => (
        def.type === "multiselect" ? (
          <MultiSelectSpec
            key={def.key}
            definition={def}
            value={specOptions[def.key]}
            onChange={val => updateSpec(def.key, val)}
            buildsAcoustic={buildsAcoustic}
          />
        ) : (
          <NotesSpec
            key={def.key}
            definition={def}
            value={specOptions[def.key]}
            onChange={val => updateSpec(def.key, val)}
          />
        )
      ))}
    </div>
  );
}