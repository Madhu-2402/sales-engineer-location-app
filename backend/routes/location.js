const express = require('express');
const LocationController = require('../controllers/LocationController');
const asyncHandler = require('../middleware/asyncHandler');
const validateRequest = require('../middleware/validateRequest');
const { coordsBodySchema, homeBodySchema, routeBodySchema } = require('../validators/locationValidators');

const router = express.Router();
const locationController = new LocationController();

router.post(
  '/home',
  validateRequest({ body: homeBodySchema }),
  asyncHandler(locationController.setHome.bind(locationController))
);

router.get(
  '/home',
  asyncHandler(locationController.getHome.bind(locationController))
);

router.post(
  '/check',
  validateRequest({ body: coordsBodySchema }),
  asyncHandler(locationController.checkProximity.bind(locationController))
);

router.get(
  '/distance-from-home',
  asyncHandler(locationController.getDistanceFromHome.bind(locationController))
);

router.post(
  '/parties',
  validateRequest({ body: coordsBodySchema }),
  asyncHandler(locationController.getParties.bind(locationController))
);

router.post(
  '/stores',
  validateRequest({ body: coordsBodySchema }),
  asyncHandler(locationController.getStores.bind(locationController))
);

router.post(
  '/route',
  validateRequest({ body: routeBodySchema }),
  asyncHandler(locationController.getRoute.bind(locationController))
);

module.exports = router;
