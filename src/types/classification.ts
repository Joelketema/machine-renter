export interface MachineClassification {
  id: number | string;
  name: string;
  type: string;
  isoName?: string | null;
  availableQty?: number;
  fuelType?: string | null;
  fuelConsumptionHourly?: number;
  speedInKmh?: number;
  heightInMeter?: number;
  lengthInMeter?: number;
  weight?: number;
  volumeInMetricTone?: number;
  volumeCapacityInCubicMeter?: number | null;
  meterCubePerHour?: number | null;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface MachineSubClassification {
  id: number | string;
  name: string;
  description?: string | null;
  classification?: MachineClassification;
  classificationId?: number | string;
  classificationName?: string;
  specifications?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface Manufacturer {
  id: number | string;
  name: string;
  country: string;
  logo_url?: string;
  description?: string;
  website?: string;
  createdAt?: string;
}

export interface MachineModelSubClassificationDto {
  id: number | string;
  name: string;
  description?: string | null;
  classification?: MachineClassification;
}

export interface MachineModel {
  id: number | string;
  name: string;
  slug?: string;
  description?: string | null;
  availableQty?: number;
  fuelType?: string | null;
  fuelConsumptionHourly?: number;
  horsePower?: number;
  speedInKmh?: number;
  weight?: number;
  heightInMeter?: number;
  lengthInMeter?: number;
  widthInMeter?: number;
  meterCubePerHour?: number | null;
  volumeInMetricTone?: number;
  volumeCapacityInCubicMeter?: number | null;
  tyreType?: string | null;
  isoName?: string | null;
  subClassificationDto?: MachineModelSubClassificationDto;

  // Normalized / helper fields for legacy & UI convenience
  machineType?: string;
  classificationId?: number | string;
  classificationName?: string;
  subClassificationId?: number | string;
  subClassificationName?: string;
  manufacturerId?: number | string;
  manufacturerName?: string;
  modelYear?: number;
  specifications?: Record<string, any>;
  createdAt?: string;
}
