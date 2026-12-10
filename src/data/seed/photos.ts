/**
 * Sample property photos bundled with the app (Unsplash, Unsplash License).
 * Each is 1000 × 750 WebP.
 */
import apartmentBalconies from '@/assets/images/properties/apartment-balconies.webp';
import apartmentBrick from '@/assets/images/properties/apartment-brick.webp';
import apartmentTower from '@/assets/images/properties/apartment-tower.webp';
import bedroomMinimal from '@/assets/images/properties/bedroom-minimal.webp';
import diningRoom from '@/assets/images/properties/dining-room.webp';
import duplexRow from '@/assets/images/properties/duplex-row.webp';
import farmlandSunset from '@/assets/images/properties/farmland-sunset.webp';
import houseBrickGarage from '@/assets/images/properties/house-brick-garage.webp';
import houseCottage from '@/assets/images/properties/house-cottage.webp';
import houseModernTree from '@/assets/images/properties/house-modern-tree.webp';
import housePorch from '@/assets/images/properties/house-porch.webp';
import houseRedBrick from '@/assets/images/properties/house-red-brick.webp';
import livingArmchair from '@/assets/images/properties/living-armchair.webp';
import livingRoomBright from '@/assets/images/properties/living-room-bright.webp';
import livingRoomPlants from '@/assets/images/properties/living-room-plants.webp';
import livingRoomSofa from '@/assets/images/properties/living-room-sofa.webp';
import livingRoomWood from '@/assets/images/properties/living-room-wood.webp';
import officeCorridor from '@/assets/images/properties/office-corridor.webp';
import officeLoft from '@/assets/images/properties/office-loft.webp';
import officeTowers from '@/assets/images/properties/office-towers.webp';
import penthouseSuite from '@/assets/images/properties/penthouse-suite.webp';
import plotLayoutAerial from '@/assets/images/properties/plot-layout-aerial.webp';
import showroomRetail from '@/assets/images/properties/showroom-retail.webp';
import sunroomLounge from '@/assets/images/properties/sunroom-lounge.webp';
import villaCantilever from '@/assets/images/properties/villa-cantilever.webp';
import villaCourtyard from '@/assets/images/properties/villa-courtyard.webp';
import villaModern from '@/assets/images/properties/villa-modern.webp';
import villaPalms from '@/assets/images/properties/villa-palms.webp';
import villaPoolEvening from '@/assets/images/properties/villa-pool-evening.webp';
import villaTerrace from '@/assets/images/properties/villa-terrace.webp';
import villaWhitePool from '@/assets/images/properties/villa-white-pool.webp';

export const PHOTOS = {
  apartmentBalconies,
  apartmentBrick,
  apartmentTower,
  bedroomMinimal,
  diningRoom,
  duplexRow,
  farmlandSunset,
  houseBrickGarage,
  houseCottage,
  houseModernTree,
  housePorch,
  houseRedBrick,
  livingArmchair,
  livingRoomBright,
  livingRoomPlants,
  livingRoomSofa,
  livingRoomWood,
  officeCorridor,
  officeLoft,
  officeTowers,
  penthouseSuite,
  plotLayoutAerial,
  showroomRetail,
  sunroomLounge,
  villaCantilever,
  villaCourtyard,
  villaModern,
  villaPalms,
  villaPoolEvening,
  villaTerrace,
  villaWhitePool,
} as const;

export type PhotoKey = keyof typeof PHOTOS;
