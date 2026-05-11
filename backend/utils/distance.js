function toRad(deg) {
  return deg * (Math.PI / 180);
}

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

function estimateTravel(distanceKm, avgSpeedKmph = 28) {
  const normalizedDistance = Number.isFinite(distanceKm) ? Math.max(distanceKm, 0) : 0;
  const minutes = Math.max(1, Math.round((normalizedDistance / avgSpeedKmph) * 60));
  const hours = Math.floor(minutes / 60);
  const remMinutes = minutes % 60;
  const durationText = hours > 0 ? `${hours} hr ${remMinutes} min` : `${remMinutes} min`;
  return { minutes, durationText };
}

function buildDirectionsUrl(originLat, originLng, destinationLat, destinationLng) {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destinationLat},${destinationLng}&travelmode=driving`;
}

module.exports = { haversineDistance, estimateTravel, buildDirectionsUrl };
