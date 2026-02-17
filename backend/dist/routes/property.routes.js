import { Router } from "express";
import { z } from "zod";
import { propertyIdParamSchema, propertyQuerySchema, publishPropertySchema } from "../schemas/property.schema.js";
import { getPropertyById, getSimilarProperties, listProperties, publishProperty, } from "../services/property.service.js";
export const propertyRouter = Router();
propertyRouter.get("/", async (req, res) => {
    const query = propertyQuerySchema.parse(req.query);
    const result = await listProperties(query);
    res.json({
        success: true,
        data: result,
    });
});
propertyRouter.get("/:id", async (req, res) => {
    const params = propertyIdParamSchema.parse(req.params);
    const property = await getPropertyById(params.id);
    res.json({
        success: true,
        data: property,
    });
});
propertyRouter.get("/:id/similar", async (req, res) => {
    const params = propertyIdParamSchema.parse(req.params);
    const query = z
        .object({
        limit: z.coerce.number().int().min(1).max(20).optional().default(3),
    })
        .parse(req.query);
    const similarProperties = await getSimilarProperties(params.id, query.limit);
    res.json({
        success: true,
        data: similarProperties,
    });
});
propertyRouter.post("/", async (req, res) => {
    const payload = publishPropertySchema.parse(req.body);
    const property = await publishProperty({
        propertyType: payload.propertyType,
        title: payload.title,
        description: payload.description,
        imageUrl: payload.imageUrl,
        price: payload.price,
        location: payload.location,
        quartier: payload.quartier,
        bedrooms: payload.bedrooms,
        bathrooms: payload.bathrooms,
        area: payload.area,
        ownerName: payload.ownerName,
        email: payload.email,
        phone: payload.phone,
        features: payload.features,
    });
    res.status(201).json({
        success: true,
        message: "Property published and pending approval",
        data: property,
    });
});
//# sourceMappingURL=property.routes.js.map