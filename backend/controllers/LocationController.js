const LocationService = require('../services/LocationService');
const AppError = require('../utils/AppError');

const locationService = new LocationService();

class LocationController {
  async setHome(req, res) {
    const { lat, lng, address } = req.body;
    const home = await locationService.setHomeLocation(lat, lng, address);
    res.status(201).json({ message: 'Home location saved', home });
  }

  async getHome(req, res) {
    const home = await locationService.getHomeLocation();
    if (!home) throw AppError.validation([{ message: 'Home location not set yet' }]);
    res.json({ home });
  }

  async checkProximity(req, res) {
    const { lat, lng } = req.body;
    const result = locationService.checkProximity(lat, lng);
    res.json(result);
  }

  async getDistanceFromHome(req, res) {
    const result = await locationService.getDistanceFromHome();
    if (!result) throw AppError.validation([{ message: 'Home location not set yet' }]);
    res.json(result);
  }

  async getParties(req, res) {
    const { lat, lng } = req.body;
    const result = locationService.getPartiesWithDistance(lat, lng);
    res.json(result);
  }

  async getStores(req, res) {
    const { lat, lng } = req.body;
    const result = locationService.getStoresWithDistance(lat, lng);
    res.json(result);
  }

  async getRoute(req, res) {
    const { originLat, originLng, destinationLat, destinationLng } = req.body;
    const result = await locationService.getRouteDetails(originLat, originLng, destinationLat, destinationLng);
    res.json(result);
  }
}

module.exports = LocationController;
