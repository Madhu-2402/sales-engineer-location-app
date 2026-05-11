const { z } = require('zod');

const coordsBodySchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

const homeBodySchema = coordsBodySchema.extend({
  address: z.string().max(200).optional(),
});

const routeBodySchema = z.object({
  originLat: z.number().min(-90).max(90),
  originLng: z.number().min(-180).max(180),
  destinationLat: z.number().min(-90).max(90),
  destinationLng: z.number().min(-180).max(180),
});

module.exports = { coordsBodySchema, homeBodySchema, routeBodySchema };
