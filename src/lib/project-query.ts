import { queryOptions } from '@tanstack/react-query';
import { getProjectCatalog, getProjectDocuments, getPublicProjectDocuments, getCatalogStatistics } from './projects.functions';
export const catalogOptions = queryOptions({ queryKey: ['project-catalog'], queryFn: () => getProjectCatalog(), staleTime: 0 });
export const documentsOptions = queryOptions({ queryKey: ['project-documents'], queryFn: () => getProjectDocuments(), staleTime: 0 });export const publicDocumentsOptions = queryOptions({ queryKey: ['public-project-documents'], queryFn: () => getPublicProjectDocuments(), staleTime: 0 });
export const statisticsOptions = queryOptions({ queryKey: ['catalog-statistics'], queryFn: () => getCatalogStatistics(), staleTime: 0 });
