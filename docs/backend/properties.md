# Properties — backend specification

For the future backend (Node.js + Express + TypeScript + PostgreSQL via Prisma). The frontend
already follows these rules through `src/features/properties/api/properties.api.ts`; when the
backend exists, that file switches to HTTP calls and **the backend becomes the authority**.
Client-side checks are a convenience, never enforcement.

## Data model (Prisma)

```prisma
enum PropertyCategory { RESIDENTIAL COMMERCIAL LAND }

enum PropertyType {
  APARTMENT FLAT VILLA INDEPENDENT_HOUSE DUPLEX PENTHOUSE          // RESIDENTIAL
  OFFICE_SPACE SHOP SHOWROOM COMMERCIAL_BUILDING WAREHOUSE         // COMMERCIAL
  RESIDENTIAL_PLOT COMMERCIAL_PLOT AGRICULTURAL_LAND               // LAND
}

enum PublicationStatus  { DRAFT PUBLISHED UNPUBLISHED }
enum AvailabilityStatus { AVAILABLE UNDER_NEGOTIATION RESERVED SOLD INACTIVE }
enum PriceType          { FIXED NEGOTIABLE }
enum Facing { NORTH NORTH_EAST EAST SOUTH_EAST SOUTH SOUTH_WEST WEST NORTH_WEST }

model Property {
  id                 String             @id @default(uuid())
  referenceId        String             @unique            // PRP-00001, never reused
  name               String                                 // internal
  title              String                                 // public
  description        String                                 // public
  category           PropertyCategory
  type               PropertyType
  country            String
  state              String
  city               String
  locality           String
  address            String
  pinCode            String             @db.Char(6)
  mapUrl             String?
  latitude           Decimal?           @db.Decimal(9, 6)
  longitude          Decimal?           @db.Decimal(9, 6)
  totalAreaSqft      Decimal            @db.Decimal(12, 2)
  builtUpAreaSqft    Decimal?           @db.Decimal(12, 2)
  carpetAreaSqft     Decimal?           @db.Decimal(12, 2)
  bedrooms           Int?
  bathrooms          Int?
  balconies          Int?
  parkingSpaces      Int?
  floorNumber        Int?
  totalFloors        Int?
  facing             Facing?
  price              BigInt                                 // rupees
  priceType          PriceType          @default(NEGOTIABLE)
  maintenanceCharges BigInt?                                // rupees per month
  internalNotes      String             @default("")       // internal
  publicationStatus  PublicationStatus  @default(DRAFT)
  availabilityStatus AvailabilityStatus @default(AVAILABLE)
  featuredImageId    String?            @unique
  publishedAt        DateTime?                              // first publication
  createdAt          DateTime           @default(now())
  updatedAt          DateTime           @updatedAt
  images             PropertyImage[]

  @@index([publicationStatus, availabilityStatus])         // public listing query
  @@index([city])
  @@index([category, type])
}

model PropertyImage {
  id         String   @id @default(uuid())
  propertyId String
  property   Property @relation(fields: [propertyId], references: [id], onDelete: Cascade)
  storageKey String                                         // via the storage interface
  width      Int
  height     Int
  position   Int
  createdAt  DateTime @default(now())

  @@unique([propertyId, position])
}
```

Adding a category or type: extend the enums with a migration **and** `PROPERTY_CATALOG` in
`src/features/properties/constants/property-catalog.ts`. The type must belong to its category
(validated in the service using the same mapping).

## Business rules (enforce in the service layer)

1. **Public visibility** — a property is public only when
   `publicationStatus = PUBLISHED` **and** `availabilityStatus IN (AVAILABLE, UNDER_NEGOTIATION)`.
   Visibility is derived in the query, never stored, so DRAFT, UNPUBLISHED, RESERVED, SOLD and
   INACTIVE properties can never leak. Marking a property SOLD hides it immediately.
2. **New properties** are created as `DRAFT` + `AVAILABLE`, never auto-published.
3. **Publication and availability are independent.** Publish: DRAFT/UNPUBLISHED → PUBLISHED
   (requires at least one photo). Unpublish: PUBLISHED → UNPUBLISHED. Nothing returns to DRAFT.
4. **SOLD is set only by the sales workflow** (Phase 6), in one database transaction with the
   sale record, customer link, lead conversion and calendar event. A property can be sold once
   (unique constraint on the sale's `propertyId`). Once SOLD, availability is locked.
5. **Sold properties are never deleted.** `DELETE` on a SOLD property returns 409. Other
   properties are deleted with their photos (files removed after the transaction commits).
6. Only the authenticated administrator can call the admin endpoints.

## Admin API (authenticated)

| Method | Path                                    | Notes                                                                                                                                                                                                                                                         |
| ------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/admin/properties`                     | Query: `q, category, type, city, availability, publication, visibility (LIVE\|HIDDEN), minPrice, maxPrice, sort (newest\|oldest\|updated\|price-asc\|price-desc), page, pageSize`. Returns `{ items, total, page, pageSize, pageCount, availabilityCounts }`. |
| GET    | `/admin/properties/cities`              | Distinct cities.                                                                                                                                                                                                                                              |
| GET    | `/admin/properties/:id`                 | Full record incl. internal fields.                                                                                                                                                                                                                            |
| POST   | `/admin/properties`                     | Body = `PropertyInput`. Returns 201 with the property (DRAFT + AVAILABLE).                                                                                                                                                                                    |
| PUT    | `/admin/properties/:id`                 | Body = `PropertyInput`. Details only; statuses/photos ignored.                                                                                                                                                                                                |
| POST   | `/admin/properties/:id/publish`         | 409 if no photos.                                                                                                                                                                                                                                             |
| POST   | `/admin/properties/:id/unpublish`       | 409 unless PUBLISHED.                                                                                                                                                                                                                                         |
| PATCH  | `/admin/properties/:id/availability`    | `{ status }` — SOLD rejected (409); rejected if currently SOLD.                                                                                                                                                                                               |
| DELETE | `/admin/properties/:id`                 | 409 if SOLD.                                                                                                                                                                                                                                                  |
| POST   | `/admin/properties/:id/images`          | multipart, up to 20 per property, JPG/PNG/WebP ≤ 15 MB.                                                                                                                                                                                                       |
| PUT    | `/admin/properties/:id/images/order`    | `{ imageIds: string[] }` — must contain every image once.                                                                                                                                                                                                     |
| PUT    | `/admin/properties/:id/images/featured` | `{ imageId }`                                                                                                                                                                                                                                                 |
| DELETE | `/admin/properties/:id/images/:imageId` |                                                                                                                                                                                                                                                               |

`PropertyInput` matches the TypeScript type in `src/features/properties/types/property.types.ts`
and is validated with the same rules as `schemas/property.schema.ts` (6-digit PIN code, type
within category, carpet ≤ built-up area, floor ≤ total floors, coordinates both-or-neither,
fields not applicable to the category stored as null). Errors use the shared body
`{ message, code?, fieldErrors? }`.

## Public API (website, unauthenticated)

| Method | Path                              | Notes                                                                                             |
| ------ | --------------------------------- | ------------------------------------------------------------------------------------------------- |
| GET    | `/public/properties`              | Only public properties (rule 1). Filters: `category, type, city, minPrice, maxPrice, sort, page`. |
| GET    | `/public/properties/:referenceId` | 404 unless public (rule 1) — same check as the list.                                              |

Public responses use a separate DTO that **excludes** `name`, `internalNotes`,
`publicationStatus`, `createdAt`/`updatedAt` and any other internal field. Apply the visibility
condition in one shared query helper used by both endpoints.
