import { Ellipsis, Handshake, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { BUTTON_BASE, BUTTON_SIZES, BUTTON_VARIANTS } from '@/components/common/button-styles';
import { IconButton } from '@/components/common/IconButton';
import { Panel } from '@/components/common/Panel';
import { ErrorState } from '@/components/feedback/ErrorState';
import { PageLoader } from '@/components/feedback/PageLoader';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/overlays/ConfirmDialog';
import { Menu } from '@/components/overlays/Menu';
import { PATHS, ROUTE_PATHS } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/api-error';
import { cn } from '@/utils/cn';

import { PhotoManager } from '../components/PhotoManager';
import {
  PropertyLocationPanel,
  PropertyPricePanel,
  PropertyRecordPanel,
  PropertySpecsPanel,
  PropertyTextPanel,
} from '../components/PropertyDetailPanels';
import { PropertyGallery } from '../components/PropertyGallery';
import { PropertyLeadsPanel, PropertySalePanel } from '../components/PropertyRelationsPanels';
import { AvailabilityBadge, PublicationBadge } from '../components/PropertyStatusBadges';
import { PropertyStatusPanel } from '../components/PropertyStatusPanel';
import {
  useDeleteProperty,
  useProperty,
  usePropertyLeads,
  usePropertySales,
} from '../hooks/useProperties';
import { formatPropertyKind, formatShortLocation } from '../utils/property-format';
import { canDeleteProperty } from '../utils/property-rules';

const BACK_TO_LIST = { to: ROUTE_PATHS.properties, label: 'Properties' };

export const PropertyDetailPage = () => {
  const { propertyId = '' } = useParams();
  const navigate = useNavigate();
  const query = useProperty(propertyId);
  const sales = usePropertySales(propertyId);
  const leads = usePropertyLeads(propertyId);
  const deleteProperty = useDeleteProperty();
  const [photosOpen, setPhotosOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (query.isPending) return <PageLoader label="Loading property" />;

  if (query.isError) {
    return (
      <>
        <PageHeader title="Property" backTo={BACK_TO_LIST} />
        <Panel>
          <ErrorState
            title="This property couldn’t be shown"
            description={getErrorMessage(query.error)}
          />
        </Panel>
      </>
    );
  }

  const property = query.data;
  const openPhotos = () => {
    setPhotosOpen(true);
  };
  const saleHistory = sales.data ?? [];
  const hasActiveSale = saleHistory.some((sale) => sale.status === 'IN_PROGRESS');
  // Sold properties and any property with a sale record are kept for the sales history.
  const canDelete = sales.isSuccess && saleHistory.length === 0 && canDeleteProperty(property);
  const canRecordSale =
    sales.isSuccess &&
    !hasActiveSale &&
    property.availabilityStatus !== 'SOLD' &&
    property.availabilityStatus !== 'INACTIVE';

  return (
    <>
      <PageHeader
        title={property.title}
        description={`${formatPropertyKind(property)} in ${formatShortLocation(property)}`}
        backTo={BACK_TO_LIST}
        meta={
          <>
            <span className="text-sm font-semibold text-ink-muted figures">
              {property.referenceId}
            </span>
            <AvailabilityBadge status={property.availabilityStatus} />
            <PublicationBadge status={property.publicationStatus} />
          </>
        }
        actions={
          <>
            {canRecordSale && (
              <Link
                to={PATHS.saleCreate({ propertyId: property.id })}
                className={cn(BUTTON_BASE, BUTTON_VARIANTS.primary, BUTTON_SIZES.md)}
              >
                <Handshake className="size-4" strokeWidth={2} aria-hidden />
                Record sale
              </Link>
            )}
            <Link
              to={PATHS.propertyEdit(property.id)}
              className={cn(BUTTON_BASE, BUTTON_VARIANTS.secondary, BUTTON_SIZES.md)}
            >
              <Pencil className="size-4" strokeWidth={2} aria-hidden />
              Edit details
            </Link>
            {canDelete && (
              <Menu
                label="More actions"
                items={[
                  {
                    label: 'Delete property',
                    icon: Trash2,
                    tone: 'danger',
                    onSelect: () => {
                      setConfirmDelete(true);
                    },
                  },
                ]}
                trigger={(props) => (
                  <IconButton {...props} icon={Ellipsis} label="More actions" variant="secondary" />
                )}
              />
            )}
          </>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-5">
        <div className="flex min-w-0 flex-col gap-4 xl:gap-5">
          <PropertyGallery property={property} onManagePhotos={openPhotos} />
          <PropertyTextPanel
            title="Description"
            description="Shown on the website."
            text={property.description}
          />
          <PropertySpecsPanel property={property} />
          <PropertyLocationPanel property={property} />
          <PropertyLeadsPanel leads={leads.data} loading={leads.isPending} />
          {property.internalNotes && (
            <PropertyTextPanel
              title="Internal notes"
              description="Never shown on the website."
              text={property.internalNotes}
            />
          )}
        </div>
        <aside className="flex flex-col gap-4 xl:gap-5">
          <PropertyPricePanel property={property} />
          {saleHistory.length > 0 && <PropertySalePanel sales={saleHistory} />}
          <PropertyStatusPanel property={property} />
          <PropertyRecordPanel property={property} />
        </aside>
      </div>

      <PhotoManager
        property={property}
        open={photosOpen}
        onClose={() => {
          setPhotosOpen(false);
        }}
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => {
          setConfirmDelete(false);
        }}
        onConfirm={() => {
          deleteProperty.mutate(property, {
            onSuccess: () => {
              void navigate(ROUTE_PATHS.properties, { replace: true });
            },
            onSettled: () => {
              setConfirmDelete(false);
            },
          });
        }}
        loading={deleteProperty.isPending}
        title="Delete property?"
        description={`Are you sure you want to delete ${property.name}? This removes its ${String(property.images.length)} ${property.images.length === 1 ? 'photo' : 'photos'} and can’t be undone.`}
        confirmLabel="Delete property"
        tone="danger"
      />
    </>
  );
};
