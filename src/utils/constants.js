export const CATEGORIES = [
  { value: "headwear", label: "Headwear" },
  { value: "tops", label: "Tops" },
  { value: "jackets", label: "Jackets" },
  { value: "pants", label: "Pants" },
  { value: "shoes", label: "Shoes" },
];

export const FIT_OPTIONS = [
  { value: "perfect", label: "Perfect Fit" },
  { value: "too-big", label: "Too Big" },
  { value: "too-small", label: "Too Small" },
];

export const MEASUREMENT_FIELDS = {
  tops: [
    {
      key: "length",
      label: "Garment Length",
      unit: "in",
      type: "number",
      placeholder: "e.g., 28",
    },
    {
      key: "pitToPit",
      label: "Pit-to-Pit Width",
      unit: "in",
      type: "number",
      placeholder: "e.g., 21",
    },
  ],
  jackets: [
    {
      key: "length",
      label: "Garment Length",
      unit: "in",
      type: "number",
      placeholder: "e.g., 27",
    },
    {
      key: "pitToPit",
      label: "Pit-to-Pit Width",
      unit: "in",
      type: "number",
      placeholder: "e.g., 23",
    },
  ],
  pants: [
    {
      key: "waist",
      label: "Waist",
      unit: "in",
      type: "number",
      placeholder: "e.g., 32",
    },
    {
      key: "inseam",
      label: "Inseam",
      unit: "in",
      type: "number",
      placeholder: "e.g., 30",
    },
  ],
  shoes: [
    {
      key: "shoeSize",
      label: "Shoe Size",
      unit: "US",
      type: "text",
      placeholder: "e.g., 10.5",
    },
  ],
  headwear: [
    {
      key: "size",
      label: "Hat Size",
      unit: "",
      type: "text",
      placeholder: "e.g., One Size or 7 1/4",
    },
  ],
};

export const OUTFIT_SLOTS = [
  { field: "headwearId", category: "headwear", label: "Headwear" },
  { field: "topId", category: "tops", label: "Top" },
  { field: "jacketId", category: "jackets", label: "Jacket" },
  { field: "pantsId", category: "pants", label: "Pants" },
  { field: "shoeId", category: "shoes", label: "Shoes" },
];

export const EMPTY_OUTFIT_SELECTIONS = {
  headwearId: "",
  topId: "",
  jacketId: "",
  pantsId: "",
  shoeId: "",
};
