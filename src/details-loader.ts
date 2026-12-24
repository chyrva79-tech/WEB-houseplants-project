import type { PlantService } from './plant-service.js';
import type { Plant } from './types/plant.js';
import type { Tip } from './types/tip.js';
 
export interface DetailsData {
  plant: Plant;
  tips: readonly Tip[] | null;
  related: readonly Plant[];
}
 
export async function loadDetails(
  service: PlantService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [plantResult, tipsResult] = await Promise.allSettled([
    service.getPlant(id, signal),
    service.getTips(id, signal),
  ]);
  if (plantResult.status === 'rejected') {
    throw plantResult.reason;
  }
  const plant = plantResult.value;
  const sameLight = await service.getPlantsByLight(plant.light, signal);
  return {
    plant,
    tips: tipsResult.status === 'fulfilled' ? tipsResult.value : null,
    related: sameLight.filter((other) => other.id !== plant.id),
  };
}
 