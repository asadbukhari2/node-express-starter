const { z } = require("zod");
const logger = require("../core/utils/logger");

/**
 * Validate request body, query, or params using Zod schema
 * @param {Object} schema - Zod schema object with body, query, and/or params
 */
const validate = (schema) => {
  return async (req, res, next) => {
    try {
      // Validate body
      if (schema.body) {
        req.body = await schema.body.parseAsync(req.body);
      }

      // Validate query parameters
      if (schema.query) {
        req.query = await schema.query.parseAsync(req.query);
      }

      // Validate URL parameters
      if (schema.params) {
        req.params = await schema.params.parseAsync(req.params);
      }

      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errors = error.errors.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        }));

        logger.warn("Validation error:", { errors, path: req.path });

        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors,
        });
      }

      logger.error("Validation middleware error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  };
};

/**
 * Validate request body only
 * @param {ZodSchema} schema - Zod schema
 */
const validateBody = (schema) => {
  return validate({ body: schema });
};

/**
 * Validate query parameters only
 * @param {ZodSchema} schema - Zod schema
 */
const validateQuery = (schema) => {
  return validate({ query: schema });
};

/**
 * Validate URL parameters only
 * @param {ZodSchema} schema - Zod schema
 */
const validateParams = (schema) => {
  return validate({ params: schema });
};

module.exports = {
  validate,
  validateBody,
  validateQuery,
  validateParams,
};
