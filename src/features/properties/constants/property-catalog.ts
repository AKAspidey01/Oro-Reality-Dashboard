/**
 * Property categories and their types. This is the single place to add a category or type:
 * the TypeScript unions, form options, filters and labels all derive from it. (The backend
 * enum must be extended to match — see docs/backend/properties.md.)
 *
 * `specs` lists which specification fields apply to a category; the form shows only those.
 */
export const PROPERTY_CATALOG = [
  {
    value: 'RESIDENTIAL',
    label: 'Residential',
    types: [
      { value: 'APARTMENT', label: 'Apartment' },
      { value: 'FLAT', label: 'Flat' },
      { value: 'VILLA', label: 'Villa' },
      { value: 'INDEPENDENT_HOUSE', label: 'Independent house' },
      { value: 'DUPLEX', label: 'Duplex' },
      { value: 'PENTHOUSE', label: 'Penthouse' },
    ],
    specs: {
      builtUpArea: true,
      carpetArea: true,
      bedrooms: true,
      bathrooms: true,
      balconies: true,
      parking: true,
      floors: true,
    },
  },
  {
    value: 'COMMERCIAL',
    label: 'Commercial',
    types: [
      { value: 'OFFICE_SPACE', label: 'Office space' },
      { value: 'SHOP', label: 'Shop' },
      { value: 'SHOWROOM', label: 'Showroom' },
      { value: 'COMMERCIAL_BUILDING', label: 'Commercial building' },
      { value: 'WAREHOUSE', label: 'Warehouse' },
    ],
    specs: {
      builtUpArea: true,
      carpetArea: true,
      bedrooms: false,
      bathrooms: true,
      balconies: false,
      parking: true,
      floors: true,
    },
  },
  {
    value: 'LAND',
    label: 'Land',
    types: [
      { value: 'RESIDENTIAL_PLOT', label: 'Residential plot' },
      { value: 'COMMERCIAL_PLOT', label: 'Commercial plot' },
      { value: 'AGRICULTURAL_LAND', label: 'Agricultural land' },
    ],
    specs: {
      builtUpArea: false,
      carpetArea: false,
      bedrooms: false,
      bathrooms: false,
      balconies: false,
      parking: false,
      floors: false,
    },
  },
] as const;

type CatalogEntry = (typeof PROPERTY_CATALOG)[number];

export type PropertyCategory = CatalogEntry['value'];
export type PropertyType = CatalogEntry['types'][number]['value'];
export type CategorySpecs = CatalogEntry['specs'];

export const PROPERTY_CATEGORIES: readonly PropertyCategory[] = PROPERTY_CATALOG.map(
  (entry) => entry.value,
);

export const PROPERTY_TYPES: readonly PropertyType[] = PROPERTY_CATALOG.flatMap((entry) =>
  entry.types.map((type) => type.value),
);

const categoryByValue = new Map<string, CatalogEntry>(
  PROPERTY_CATALOG.map((entry) => [entry.value, entry]),
);

const typeLabels = new Map<string, string>(
  PROPERTY_CATALOG.flatMap((entry) => entry.types.map((type) => [type.value, type.label])),
);

const typeCategory = new Map<string, PropertyCategory>(
  PROPERTY_CATALOG.flatMap((entry) => entry.types.map((type) => [type.value, entry.value])),
);

export const isPropertyCategory = (value: string): value is PropertyCategory =>
  categoryByValue.has(value);

export const isPropertyType = (value: string): value is PropertyType => typeLabels.has(value);

export const getCategoryLabel = (category: PropertyCategory): string =>
  categoryByValue.get(category)?.label ?? category;

export const getTypeLabel = (type: PropertyType): string => typeLabels.get(type) ?? type;

export const getCategoryOfType = (type: PropertyType): PropertyCategory | undefined =>
  typeCategory.get(type);

/** Types that belong to a category — drives the dependent "Type" select. */
export const getTypesForCategory = (
  category: PropertyCategory | '',
): readonly { value: PropertyType; label: string }[] =>
  category ? (categoryByValue.get(category)?.types ?? []) : [];

export const getCategorySpecs = (category: PropertyCategory | ''): CategorySpecs | undefined =>
  category ? categoryByValue.get(category)?.specs : undefined;

export const CATEGORY_OPTIONS = PROPERTY_CATALOG.map(({ value, label }) => ({ value, label }));
