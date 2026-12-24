export async function loadDetails(service, id, signal) {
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
//# sourceMappingURL=details-loader.js.map