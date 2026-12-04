/**
 * Format brut des fiches du catalogue Decathlon (sous-ensemble utilisé).
 * Tous les champs sont facultatifs sauf l'identité : le mode jury accepte une fiche incomplète.
 */
import { z } from "zod";

export interface BrutSku {
  skuId?: string;
  size?: string;
  sizeValueSortOrder?: string;
  price?: number;
  previousPrice?: number;
  priceEnd?: string;
  discountEndDate?: string;
  discountRate?: number;
  discountType?: string;
  itemQuantity?: number;
  pricePerUnit?: number;
  availability?: boolean;
  onlineAvailability?: boolean;
  availableOnline?: boolean;
  availableInStores?: string[];
  state?: string;
  informativePrices?: { value?: number; type?: string }[];
  sizeGroups?: { label?: string; sizeGroupItems?: { label?: string }[] }[];
  channelOffers?: {
    minimumDeliveryCosts?: { deliveryCost?: number; durationFromMinutes?: number; fulfillmentType?: string }[];
  }[];
}

export interface BrutModele {
  modelId?: string;
  webLabel?: string;
  url?: string;
  sparePartsUrl?: string;
  composition?: string;
  isModelAvailable?: boolean;
  colors?: { colorId?: string; colorLabel?: string; colorHexa?: string }[];
  medias?: { images?: { product?: { url?: string }[]; context?: { url?: string }[] } };
  skus?: BrutSku[];
}

export interface BrutProduit {
  supermodelId: string;
  webLabel: string;
  supermodelPath?: string;
  url?: string;
  brandLabel?: string;
  natureLabel?: string;
  parentProductNatureLabel?: string;
  productNatureGroupLevel1?: { label?: string };
  catchline?: string;
  description?: string;
  designedFor?: string;
  freshness?: { loaderUpdateDate?: string };
  availableColors?: { channels?: string[]; values?: { id?: string; label?: string; hexa?: string }[] }[];
  models: BrutModele[];
  functionalities?: { functionalityTitle?: string; functionalityValue?: string }[];
  productBenefits?: { productBenefitLabel?: string; productBenefitValue?: string }[];
  structurationValues?: { structurationTypeLabel?: string; structurationValueLabel?: string }[];
  sports?: { sportLabel?: string }[];
  careSymbols?: { careSymbolLabel?: string }[];
  careInstructions?: { name?: string }[];
  maintenanceAdv?: string;
  storageAdv?: string;
  usageRestriction?: string;
  labTests?: string;
  guarantee?: string;
  notice?: string;
  reviews?: { notation?: number; count?: number };
  climateImpactKgCO2e?: Record<string, string>;
  communicationWeight?: string;
}

/** Validation minimale d'une fiche collée dans le mode jury. Le reste est lu avec prudence. */
export const schemaFiche = z
  .object({
    supermodelId: z.union([z.string(), z.number()]).transform(String),
    webLabel: z.string().min(1),
    models: z.array(z.object({}).passthrough()).min(1),
  })
  .passthrough();
