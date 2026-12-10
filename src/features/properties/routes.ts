import type { RouteObject } from 'react-router';

import { ROUTE_PATHS } from '@/constants/routes';

export const propertiesRoutes: RouteObject[] = [
  {
    path: ROUTE_PATHS.properties,
    lazy: async () => {
      const { PropertiesPage } = await import('./pages/PropertiesPage');
      return { Component: PropertiesPage };
    },
  },
  {
    path: ROUTE_PATHS.propertyCreate,
    lazy: async () => {
      const { PropertyCreatePage } = await import('./pages/PropertyCreatePage');
      return { Component: PropertyCreatePage };
    },
  },
  {
    path: ROUTE_PATHS.propertyDetail,
    lazy: async () => {
      const { PropertyDetailPage } = await import('./pages/PropertyDetailPage');
      return { Component: PropertyDetailPage };
    },
  },
  {
    path: ROUTE_PATHS.propertyEdit,
    lazy: async () => {
      const { PropertyEditPage } = await import('./pages/PropertyEditPage');
      return { Component: PropertyEditPage };
    },
  },
];
