import { useNavigate, useParams } from 'react-router';

import { Panel } from '@/components/common/Panel';
import { ErrorState } from '@/components/feedback/ErrorState';
import { PageLoader } from '@/components/feedback/PageLoader';
import { PageHeader } from '@/components/layout/PageHeader';
import { PATHS, ROUTE_PATHS } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/api-error';

import { PropertyForm } from '../components/PropertyForm';
import { useProperty } from '../hooks/useProperties';
import { toPropertyFormValues } from '../schemas/property.schema';

export const PropertyEditPage = () => {
  const { propertyId = '' } = useParams();
  const navigate = useNavigate();
  const property = useProperty(propertyId);

  if (property.isPending) return <PageLoader label="Loading property" />;

  if (property.isError) {
    return (
      <>
        <PageHeader
          title="Edit property"
          backTo={{ to: ROUTE_PATHS.properties, label: 'Properties' }}
        />
        <Panel>
          <ErrorState
            title="This property can’t be edited"
            description={getErrorMessage(property.error)}
          />
        </Panel>
      </>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Edit property"
        description={`${property.data.name} (${property.data.referenceId})`}
        backTo={{ to: PATHS.propertyDetail(propertyId), label: property.data.name }}
      />
      <PropertyForm
        property={property.data}
        defaultValues={toPropertyFormValues(property.data)}
        submitLabel="Save changes"
        cancelTo={PATHS.propertyDetail(propertyId)}
        onSaved={() => {
          void navigate(PATHS.propertyDetail(propertyId));
        }}
      />
    </div>
  );
};
