import { z } from 'zod';

import {
  getCategoryOfType,
  getCategorySpecs,
  isPropertyCategory,
  isPropertyType,
} from '../constants/property-catalog';
import { FACING_DIRECTIONS } from '../types/property.types';
import type { PropertyInput } from '../types/property.types';

const PIN_CODE_PATTERN = /^[1-9]\d{5}$/;
const NUMBER_PATTERN = /^\d+(\.\d{1,2})?$/;
const INTEGER_PATTERN = /^\d+$/;

const requiredText = (message: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, message)
    .max(max, `Use at most ${String(max)} characters.`);

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use at most ${String(max)} characters.`);

/** Text input that must contain a number (or nothing, when optional). */
const numericText = (pattern: RegExp, message: string) =>
  z
    .string()
    .trim()
    .refine((value) => value === '' || pattern.test(value), message);

const toNumberOrNull = (value: string): number | null => (value === '' ? null : Number(value));

/**
 * Form values are strings (what inputs produce); the schema validates them and converts the
 * result into a typed PropertyInput. Fields that don't apply to the category are saved as null.
 */
export const propertyFormSchema = z
  .object({
    name: requiredText('Enter an internal name.', 120),
    category: z.string().refine(isPropertyCategory, 'Choose a category.'),
    type: z.string().refine(isPropertyType, 'Choose a property type.'),
    title: requiredText('Enter a listing title.', 140),
    description: requiredText('Describe the property.', 5000),

    country: requiredText('Enter the country.', 60),
    state: requiredText('Enter the state.', 60),
    city: requiredText('Enter the city.', 80),
    locality: requiredText('Enter the area or locality.', 120),
    address: requiredText('Enter the full address.', 300),
    pinCode: z.string().trim().regex(PIN_CODE_PATTERN, 'Enter a 6-digit PIN code.'),
    mapUrl: z
      .string()
      .trim()
      .refine(
        (value) => value === '' || z.url().safeParse(value).success,
        'Enter a full link, starting with https://',
      ),
    latitude: numericText(/^-?\d+(\.\d+)?$/, 'Enter a latitude like 17.4401.'),
    longitude: numericText(/^-?\d+(\.\d+)?$/, 'Enter a longitude like 78.3489.'),

    totalAreaSqft: z
      .string()
      .trim()
      .min(1, 'Enter the total area.')
      .regex(NUMBER_PATTERN, 'Enter the area in square feet.'),
    builtUpAreaSqft: numericText(NUMBER_PATTERN, 'Enter the area in square feet.'),
    carpetAreaSqft: numericText(NUMBER_PATTERN, 'Enter the area in square feet.'),
    bedrooms: numericText(INTEGER_PATTERN, 'Enter a whole number.'),
    bathrooms: numericText(INTEGER_PATTERN, 'Enter a whole number.'),
    balconies: numericText(INTEGER_PATTERN, 'Enter a whole number.'),
    parkingSpaces: numericText(INTEGER_PATTERN, 'Enter a whole number.'),
    floorNumber: numericText(INTEGER_PATTERN, 'Enter a whole number (0 for ground floor).'),
    totalFloors: numericText(INTEGER_PATTERN, 'Enter a whole number.'),
    facing: z.union([z.enum(FACING_DIRECTIONS), z.literal('')]),

    price: z
      .string()
      .trim()
      .min(1, 'Enter the asking price.')
      .regex(INTEGER_PATTERN, 'Enter the price in rupees, digits only.'),
    priceType: z.enum(['FIXED', 'NEGOTIABLE']),
    maintenanceCharges: numericText(INTEGER_PATTERN, 'Enter the monthly amount in rupees.'),

    internalNotes: optionalText(5000),
  })
  .superRefine((values, context) => {
    const issue = (path: string, message: string) => {
      context.addIssue({ code: 'custom', path: [path], message });
    };

    if (
      isPropertyCategory(values.category) &&
      isPropertyType(values.type) &&
      getCategoryOfType(values.type) !== values.category
    ) {
      issue('type', 'Choose a type from the selected category.');
    }

    const specs = isPropertyCategory(values.category)
      ? getCategorySpecs(values.category)
      : undefined;
    if (specs?.bedrooms && values.bedrooms === '')
      issue('bedrooms', 'Enter the number of bedrooms.');
    if (specs?.bathrooms && values.bathrooms === '') {
      issue('bathrooms', 'Enter the number of bathrooms.');
    }

    if (Number(values.price) <= 0) issue('price', 'Enter a price above zero.');
    if (Number(values.totalAreaSqft) <= 0) issue('totalAreaSqft', 'Enter an area above zero.');

    if (
      specs?.carpetArea &&
      values.carpetAreaSqft !== '' &&
      values.builtUpAreaSqft !== '' &&
      Number(values.carpetAreaSqft) > Number(values.builtUpAreaSqft)
    ) {
      issue('carpetAreaSqft', 'Carpet area can’t be larger than the built-up area.');
    }

    if (
      specs?.floors &&
      values.floorNumber !== '' &&
      values.totalFloors !== '' &&
      Number(values.floorNumber) > Number(values.totalFloors)
    ) {
      issue('floorNumber', 'The floor can’t be above the building’s total floors.');
    }

    if ((values.latitude === '') !== (values.longitude === '')) {
      issue(
        values.latitude === '' ? 'latitude' : 'longitude',
        'Enter both coordinates, or neither.',
      );
    }
    if (values.latitude !== '' && Math.abs(Number(values.latitude)) > 90) {
      issue('latitude', 'Latitude must be between -90 and 90.');
    }
    if (values.longitude !== '' && Math.abs(Number(values.longitude)) > 180) {
      issue('longitude', 'Longitude must be between -180 and 180.');
    }
  })
  .transform((values): PropertyInput => {
    const category = values.category;
    const specs = getCategorySpecs(category);
    const applicable = (applies: boolean | undefined, value: string) =>
      applies ? toNumberOrNull(value) : null;

    return {
      name: values.name,
      title: values.title,
      description: values.description,
      category,
      type: values.type,
      location: {
        country: values.country,
        state: values.state,
        city: values.city,
        locality: values.locality,
        address: values.address,
        pinCode: values.pinCode,
        mapUrl: values.mapUrl || null,
        latitude: toNumberOrNull(values.latitude),
        longitude: toNumberOrNull(values.longitude),
      },
      specs: {
        totalAreaSqft: Number(values.totalAreaSqft),
        builtUpAreaSqft: applicable(specs?.builtUpArea, values.builtUpAreaSqft),
        carpetAreaSqft: applicable(specs?.carpetArea, values.carpetAreaSqft),
        bedrooms: applicable(specs?.bedrooms, values.bedrooms),
        bathrooms: applicable(specs?.bathrooms, values.bathrooms),
        balconies: applicable(specs?.balconies, values.balconies),
        parkingSpaces: applicable(specs?.parking, values.parkingSpaces),
        floorNumber: applicable(specs?.floors, values.floorNumber),
        totalFloors: applicable(specs?.floors, values.totalFloors),
        facing: values.facing || null,
      },
      pricing: {
        price: Number(values.price),
        priceType: values.priceType,
        maintenanceCharges: toNumberOrNull(values.maintenanceCharges),
      },
      internalNotes: values.internalNotes,
    };
  });

export type PropertyFormValues = z.input<typeof propertyFormSchema>;

const toText = (value: number | null | undefined): string =>
  value === null || value === undefined ? '' : String(value);

export const EMPTY_PROPERTY_FORM: PropertyFormValues = {
  name: '',
  category: '',
  type: '',
  title: '',
  description: '',
  country: 'India',
  state: '',
  city: '',
  locality: '',
  address: '',
  pinCode: '',
  mapUrl: '',
  latitude: '',
  longitude: '',
  totalAreaSqft: '',
  builtUpAreaSqft: '',
  carpetAreaSqft: '',
  bedrooms: '',
  bathrooms: '',
  balconies: '',
  parkingSpaces: '',
  floorNumber: '',
  totalFloors: '',
  facing: '',
  price: '',
  priceType: 'NEGOTIABLE',
  maintenanceCharges: '',
  internalNotes: '',
};

/** Converts a saved property into form values for editing. */
export const toPropertyFormValues = (property: PropertyInput): PropertyFormValues => ({
  name: property.name,
  category: property.category,
  type: property.type,
  title: property.title,
  description: property.description,
  country: property.location.country,
  state: property.location.state,
  city: property.location.city,
  locality: property.location.locality,
  address: property.location.address,
  pinCode: property.location.pinCode,
  mapUrl: property.location.mapUrl ?? '',
  latitude: toText(property.location.latitude),
  longitude: toText(property.location.longitude),
  totalAreaSqft: toText(property.specs.totalAreaSqft),
  builtUpAreaSqft: toText(property.specs.builtUpAreaSqft),
  carpetAreaSqft: toText(property.specs.carpetAreaSqft),
  bedrooms: toText(property.specs.bedrooms),
  bathrooms: toText(property.specs.bathrooms),
  balconies: toText(property.specs.balconies),
  parkingSpaces: toText(property.specs.parkingSpaces),
  floorNumber: toText(property.specs.floorNumber),
  totalFloors: toText(property.specs.totalFloors),
  facing: property.specs.facing ?? '',
  price: toText(property.pricing.price),
  priceType: property.pricing.priceType,
  maintenanceCharges: toText(property.pricing.maintenanceCharges),
  internalNotes: property.internalNotes,
});
