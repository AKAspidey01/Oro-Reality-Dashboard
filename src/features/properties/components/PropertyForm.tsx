import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';

import { Button } from '@/components/common/Button';
import { BUTTON_BASE, BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/common/button-styles';
import { Panel } from '@/components/common/Panel';
import { InlineAlert } from '@/components/feedback/InlineAlert';
import { SelectField } from '@/components/forms/SelectField';
import { TextareaField } from '@/components/forms/TextareaField';
import { TextField } from '@/components/forms/TextField';
import { UnsavedChangesDialog } from '@/components/overlays/UnsavedChangesDialog';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';
import { formatCompactCurrency, formatCurrency } from '@/utils/format';

import { INDIAN_STATES } from '../constants/india';
import {
  CATEGORY_OPTIONS,
  getCategorySpecs,
  getTypesForCategory,
  isPropertyCategory,
} from '../constants/property-catalog';
import { usePhotoDrafts } from '../hooks/usePhotoDrafts';
import { usePropertyCities } from '../hooks/useProperties';
import { PartialSaveError, SAVE_PHASE_LABELS, useSaveProperty } from '../hooks/useSaveProperty';
import { propertyFormSchema } from '../schemas/property.schema';
import type { PropertyFormValues } from '../schemas/property.schema';
import { FACING_DIRECTIONS } from '../types/property.types';
import type {
  AvailabilityStatus,
  Property,
  PropertyInput,
  PublicationStatus,
} from '../types/property.types';
import { FACING_LABELS } from '../utils/property-format';
import { PropertyPhotosField } from './PropertyPhotosField';
import { PropertyStatusFields } from './PropertyStatusFields';

interface PropertyFormProps {
  /** The property being edited; omit when creating one. */
  property?: Property;
  defaultValues: PropertyFormValues;
  submitLabel: string;
  cancelTo: string;
  onSaved: (property: Property) => void;
}

const PUBLISH_NEEDS_PHOTO = 'Add at least one photo to publish, or save it as a draft for now.';

const FACING_OPTIONS = FACING_DIRECTIONS.map((value) => ({ value, label: FACING_LABELS[value] }));

const PRICE_TYPE_OPTIONS = [
  { value: 'NEGOTIABLE', label: 'Negotiable' },
  { value: 'FIXED', label: 'Fixed' },
];

const FormSection = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) => (
  <Panel title={title} description={description}>
    <div className="grid gap-5 sm:grid-cols-2">{children}</div>
  </Panel>
);

const PricePreview = ({ price }: { price: string }) => {
  if (!/^\d+$/.test(price) || Number(price) === 0) return null;
  const amount = Number(price);
  return (
    <span className="figures">
      {formatCurrency(amount)} ({formatCompactCurrency(amount)})
    </span>
  );
};

export const PropertyForm = ({
  property,
  defaultValues,
  submitLabel,
  cancelTo,
  onSaved,
}: PropertyFormProps) => {
  const statesListId = useId();
  const citiesListId = useId();
  const cities = usePropertyCities();
  const save = useSaveProperty();
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Photos and statuses live outside React Hook Form and are applied after the details save.
  const photoDrafts = usePhotoDrafts(property?.images ?? [], property?.featuredImageId ?? null);
  const initialAvailability: AvailabilityStatus = property?.availabilityStatus ?? 'AVAILABLE';
  const initialPublication: PublicationStatus = property?.publicationStatus ?? 'DRAFT';
  const [availability, setAvailability] = useState<AvailabilityStatus>(initialAvailability);
  const [publication, setPublication] = useState<PublicationStatus>(initialPublication);
  const extrasChanged =
    photoDrafts.changed ||
    availability !== initialAvailability ||
    publication !== initialPublication;
  const publishBlocked = publication === 'PUBLISHED' && photoDrafts.photos.length === 0;

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isDirty, isSubmitting, isSubmitted },
  } = useForm<PropertyFormValues, unknown, PropertyInput>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues,
    mode: 'onTouched',
  });

  const { blocker, allow } = useUnsavedChangesGuard((isDirty || extrasChanged) && !isSubmitting);
  const publishError = isSubmitted && publishBlocked ? PUBLISH_NEEDS_PHOTO : undefined;
  const category = useWatch({ control, name: 'category' });
  const price = useWatch({ control, name: 'price' });
  const selectedCategory = isPropertyCategory(category) ? category : '';
  const specs = getCategorySpecs(selectedCategory);

  const submit = handleSubmit(async (input) => {
    setSubmitError(null);
    if (publishBlocked) return;
    try {
      const saved = await save.mutateAsync({
        existing: property,
        input,
        extras: {
          photos: photoDrafts.photos,
          coverKey: photoDrafts.coverKey,
          availability,
          publication,
        },
      });
      allow();
      onSaved(saved);
    } catch (error) {
      if (error instanceof PartialSaveError) {
        // The details were saved; open the property so the rest can be fixed there.
        allow();
        onSaved(error.property);
        return;
      }
      setSubmitError(getErrorMessage(error));
    }
  });

  return (
    <form
      onSubmit={(event) => void submit(event)}
      noValidate
      className="flex flex-col gap-4 xl:gap-5"
    >
      {submitError && <InlineAlert tone="danger">{submitError}</InlineAlert>}
      {(Object.keys(errors).length > 0 || publishError) && !submitError && (
        <InlineAlert tone="danger">Some fields need attention. They’re marked below.</InlineAlert>
      )}

      <FormSection title="Basics" description="How your team identifies the property.">
        <TextField
          label="Internal name"
          hint="Only your team sees this."
          error={errors.name?.message}
          className="sm:col-span-2"
          {...register('name')}
        />
        <SelectField
          label="Category"
          placeholder="Choose a category"
          options={CATEGORY_OPTIONS}
          error={errors.category?.message}
          {...register('category', {
            onChange: () => {
              setValue('type', '', { shouldDirty: true });
            },
          })}
        />
        <SelectField
          label="Type"
          placeholder={selectedCategory ? 'Choose a type' : 'Choose a category first'}
          options={getTypesForCategory(selectedCategory)}
          disabled={!selectedCategory}
          error={errors.type?.message}
          {...register('type')}
        />
      </FormSection>

      <FormSection
        title="Listing"
        description="Shown on the website when the property is published."
      >
        <TextField
          label="Title"
          placeholder="3 BHK apartment with lake view in Madhapur"
          error={errors.title?.message}
          className="sm:col-span-2"
          {...register('title')}
        />
        <TextareaField
          label="Description"
          rows={6}
          error={errors.description?.message}
          className="sm:col-span-2"
          {...register('description')}
        />
      </FormSection>

      <PropertyPhotosField
        photos={photoDrafts.photos}
        coverKey={photoDrafts.coverKey}
        onAdd={photoDrafts.add}
        onRemove={photoDrafts.remove}
        onReorder={photoDrafts.reorder}
        onSetCover={photoDrafts.setCover}
        error={publishError}
      />

      <FormSection title="Location" description="The address shown with the listing.">
        <TextField label="Country" error={errors.country?.message} {...register('country')} />
        <TextField
          label="State"
          list={statesListId}
          autoComplete="off"
          error={errors.state?.message}
          {...register('state')}
        />
        <datalist id={statesListId}>
          {INDIAN_STATES.map((state) => (
            <option key={state} value={state} />
          ))}
        </datalist>
        <TextField
          label="City"
          list={citiesListId}
          autoComplete="off"
          error={errors.city?.message}
          {...register('city')}
        />
        <datalist id={citiesListId}>
          {(cities.data ?? []).map((city) => (
            <option key={city} value={city} />
          ))}
        </datalist>
        <TextField
          label="Area or locality"
          error={errors.locality?.message}
          {...register('locality')}
        />
        <TextField
          label="Full address"
          error={errors.address?.message}
          className="sm:col-span-2"
          {...register('address')}
        />
        <TextField
          label="PIN code"
          inputMode="numeric"
          maxLength={6}
          error={errors.pinCode?.message}
          {...register('pinCode')}
        />
        <TextField
          label="Google Maps link"
          hint="Optional."
          type="url"
          inputMode="url"
          placeholder="https://maps.app.goo.gl/…"
          error={errors.mapUrl?.message}
          {...register('mapUrl')}
        />
        <TextField
          label="Latitude"
          hint="Optional."
          inputMode="decimal"
          error={errors.latitude?.message}
          {...register('latitude')}
        />
        <TextField
          label="Longitude"
          hint="Optional."
          inputMode="decimal"
          error={errors.longitude?.message}
          {...register('longitude')}
        />
      </FormSection>

      <FormSection
        title="Specifications"
        description={
          specs
            ? 'Areas are in square feet. Only fields that apply to this category are shown.'
            : 'Choose a category to see the specifications that apply.'
        }
      >
        <TextField
          label="Total area (sq ft)"
          inputMode="decimal"
          error={errors.totalAreaSqft?.message}
          {...register('totalAreaSqft')}
        />
        {specs?.builtUpArea && (
          <TextField
            label="Built-up area (sq ft)"
            hint="Optional."
            inputMode="decimal"
            error={errors.builtUpAreaSqft?.message}
            {...register('builtUpAreaSqft')}
          />
        )}
        {specs?.carpetArea && (
          <TextField
            label="Carpet area (sq ft)"
            hint="Optional."
            inputMode="decimal"
            error={errors.carpetAreaSqft?.message}
            {...register('carpetAreaSqft')}
          />
        )}
        {specs?.bedrooms && (
          <TextField
            label="Bedrooms"
            inputMode="numeric"
            error={errors.bedrooms?.message}
            {...register('bedrooms')}
          />
        )}
        {specs?.bathrooms && (
          <TextField
            label={selectedCategory === 'COMMERCIAL' ? 'Washrooms' : 'Bathrooms'}
            inputMode="numeric"
            error={errors.bathrooms?.message}
            {...register('bathrooms')}
          />
        )}
        {specs?.balconies && (
          <TextField
            label="Balconies"
            hint="Optional."
            inputMode="numeric"
            error={errors.balconies?.message}
            {...register('balconies')}
          />
        )}
        {specs?.parking && (
          <TextField
            label="Parking spaces"
            hint="Optional. Enter 0 if there is no parking."
            inputMode="numeric"
            error={errors.parkingSpaces?.message}
            {...register('parkingSpaces')}
          />
        )}
        {specs?.floors && (
          <>
            <TextField
              label="Floor number"
              hint="Optional. 0 for the ground floor."
              inputMode="numeric"
              error={errors.floorNumber?.message}
              {...register('floorNumber')}
            />
            <TextField
              label="Total floors in building"
              hint="Optional."
              inputMode="numeric"
              error={errors.totalFloors?.message}
              {...register('totalFloors')}
            />
          </>
        )}
        <SelectField
          label="Facing"
          placeholder="Not specified"
          options={FACING_OPTIONS}
          error={errors.facing?.message}
          {...register('facing')}
        />
      </FormSection>

      <FormSection title="Pricing" description="The asking price shown on the listing.">
        <TextField
          label="Price (₹)"
          inputMode="numeric"
          placeholder="12500000"
          hint={price ? undefined : 'Full amount in rupees, digits only.'}
          error={errors.price?.message}
          labelAside={
            <span className="text-sm text-ink-muted">
              <PricePreview price={price} />
            </span>
          }
          {...register('price')}
        />
        <SelectField
          label="Price type"
          options={PRICE_TYPE_OPTIONS}
          error={errors.priceType?.message}
          {...register('priceType')}
        />
        <TextField
          label="Maintenance per month (₹)"
          hint="Optional."
          inputMode="numeric"
          error={errors.maintenanceCharges?.message}
          {...register('maintenanceCharges')}
        />
      </FormSection>

      <PropertyStatusFields
        isNew={!property}
        isSold={initialAvailability === 'SOLD'}
        currentPublication={initialPublication}
        availability={availability}
        onAvailabilityChange={setAvailability}
        publication={publication}
        onPublicationChange={setPublication}
        publishError={publishError}
      />

      <Panel title="Internal notes" description="Never shown on the website.">
        <TextareaField
          label="Notes"
          rows={4}
          placeholder="Owner contact preferences, key handover, documents pending…"
          error={errors.internalNotes?.message}
          {...register('internalNotes')}
        />
      </Panel>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <Link to={cancelTo} className={cn(BUTTON_BASE, BUTTON_VARIANTS.secondary, BUTTON_SIZES.lg)}>
          Cancel
        </Link>
        <Button type="submit" size="lg" loading={isSubmitting}>
          {isSubmitting ? SAVE_PHASE_LABELS[save.phase] : submitLabel}
        </Button>
      </div>

      <UnsavedChangesDialog blocker={blocker} />
    </form>
  );
};
