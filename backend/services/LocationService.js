const { haversineDistance, estimateTravel, buildDirectionsUrl } = require('../utils/distance');
const locationRepo = require('../repositories/LocationRepository');

const plannedData = require('../data/planned_parties.json');
const storesData = require('../data/surrounding_stores.json');

class LocationService {
  async setHomeLocation(lat, lng, address) {
    const home = { lat, lng, address: address || null, savedAt: new Date().toISOString() };
    await locationRepo.saveHome(home);
    return home;
  }

  async getHomeLocation() {
    return locationRepo.getHome();
  }

  checkProximity(lat, lng) {
    const assigned = plannedData.assignedLocation;
    const distance = haversineDistance(lat, lng, assigned.lat, assigned.lng);
    const isNear = distance <= assigned.proximityRadius_km;

    return {
      isNearAssignedLocation: isNear,
      distance_km: distance,
      assignedLocation: assigned,
      triggerMessage: isNear
        ? `You have arrived at the assigned location: ${assigned.name}. ${plannedData.parties.length} planned parties are nearby.`
        : null,
    };
  }

  async getDistanceFromHome() {
    const home = await locationRepo.getHome();
    if (!home) return null;

    const assigned = plannedData.assignedLocation;
    const distance = haversineDistance(home.lat, home.lng, assigned.lat, assigned.lng);
    const eta = estimateTravel(distance);

    return {
      home,
      assignedLocation: assigned,
      distance_km: distance,
      estimatedTravelMinutes: eta.minutes,
      estimatedTravelText: eta.durationText,
      directionsUrl: buildDirectionsUrl(home.lat, home.lng, assigned.lat, assigned.lng),
    };
  }

  getPartiesWithDistance(lat, lng) {
    const parties = plannedData.parties.map((p) => {
      const distance = haversineDistance(lat, lng, p.lat, p.lng);
      const eta = estimateTravel(distance);
      return {
        ...p,
        distanceFromUser_km: distance,
        estimatedTravelMinutes: eta.minutes,
        estimatedTravelText: eta.durationText,
        directionsUrl: buildDirectionsUrl(lat, lng, p.lat, p.lng),
      };
    });
    parties.sort((a, b) => a.distanceFromUser_km - b.distanceFromUser_km);
    return { assignedLocation: plannedData.assignedLocation, parties };
  }

  getStoresWithDistance(lat, lng) {
    const stores = storesData.stores.map((s) => ({
      ...s,
      distanceFromUser_km: haversineDistance(lat, lng, s.lat, s.lng),
    }));
    stores.sort((a, b) => a.distanceFromUser_km - b.distanceFromUser_km);
    return { searchArea: storesData.searchArea, stores };
  }

  async getRouteDetails(originLat, originLng, destinationLat, destinationLng) {
    const distance = haversineDistance(originLat, originLng, destinationLat, destinationLng);
    const eta = estimateTravel(distance);
    const fallback = {
      distance_km: distance,
      estimatedTravelMinutes: eta.minutes,
      estimatedTravelText: eta.durationText,
      directionsUrl: buildDirectionsUrl(originLat, originLng, destinationLat, destinationLng),
      source: 'estimated',
      routePreview: {
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destinationLat, lng: destinationLng },
      },
      polyline: [
        [originLat, originLng],
        [destinationLat, destinationLng],
      ],
    };

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destinationLng},${destinationLat}?overview=full&geometries=geojson`;
      const response = await fetch(url);
      if (!response.ok) return fallback;

      const data = await response.json();
      const route = Array.isArray(data.routes) ? data.routes[0] : null;
      if (!route || !route.geometry || !Array.isArray(route.geometry.coordinates)) return fallback;

      const liveDistanceKm = parseFloat((route.distance / 1000).toFixed(2));
      const liveMinutes = Math.max(1, Math.round(route.duration / 60));
      const liveHours = Math.floor(liveMinutes / 60);
      const liveRem = liveMinutes % 60;
      const liveText = liveHours > 0 ? `${liveHours} hr ${liveRem} min` : `${liveRem} min`;

      return {
        distance_km: liveDistanceKm,
        estimatedTravelMinutes: liveMinutes,
        estimatedTravelText: liveText,
        directionsUrl: buildDirectionsUrl(originLat, originLng, destinationLat, destinationLng),
        source: 'osrm-live',
        routePreview: {
          origin: { lat: originLat, lng: originLng },
          destination: { lat: destinationLat, lng: destinationLng },
        },
        polyline: route.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      };
    } catch (_) {
      return fallback;
    }

    return {
      ...fallback,
    };
  }
}

module.exports = LocationService;
