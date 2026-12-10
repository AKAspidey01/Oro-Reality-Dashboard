import { useNavigate } from 'react-router';

import { PageHeader } from '@/components/layout/PageHeader';
import { PATHS, ROUTE_PATHS } from '@/constants/routes';

import { PropertyForm } from '../components/PropertyForm';
import { EMPTY_PROPERTY_FORM } from '../schemas/property.schema';

export const PropertyCreatePage = () => {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Add property"
        description="New properties start as drafts unless you publish them. Publishing needs at least one photo."
        backTo={{ to: ROUTE_PATHS.properties, label: 'Properties' }}
      />
      <PropertyForm
        defaultValues={EMPTY_PROPERTY_FORM}
        submitLabel="Create property"
        cancelTo={ROUTE_PATHS.properties}
        onSaved={(property) => {
          void navigate(PATHS.propertyDetail(property.id), { replace: true });
        }}
      />
    </div>
  );
};
