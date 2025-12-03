const EventEmitter = require("events");
const logger = require("../utils/logger");

/**
 * Event Bus for inter-module communication
 * Uses Node.js EventEmitter for monolith
 * Can be replaced with Kafka for microservices without changing module code
 */
class EventBus extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(20); // Increase if needed
  }

  /**
   * Emit an event
   * @param {String} eventName - Event name
   * @param {Object} data - Event data
   */
  publish(eventName, data) {
    logger.info(`Event published: ${eventName}`, { data });
    this.emit(eventName, data);
  }

  /**
   * Subscribe to an event
   * @param {String} eventName - Event name
   * @param {Function} handler - Event handler
   */
  subscribe(eventName, handler) {
    logger.info(`Subscribed to event: ${eventName}`);
    this.on(eventName, async (data) => {
      try {
        await handler(data);
      } catch (error) {
        logger.error(`Error handling event ${eventName}:`, error);
      }
    });
  }

  /**
   * Unsubscribe from an event
   * @param {String} eventName - Event name
   * @param {Function} handler - Event handler
   */
  unsubscribe(eventName, handler) {
    logger.info(`Unsubscribed from event: ${eventName}`);
    this.off(eventName, handler);
  }
}

// Export singleton instance
const eventBus = new EventBus();

// Event constants for type safety
const EVENTS = {
  USER_CREATED: "user.created",
  USER_UPDATED: "user.updated",
  USER_DELETED: "user.deleted",
  ROLE_ASSIGNED: "role.assigned",
  ROLE_REVOKED: "role.revoked",
  PERMISSION_GRANTED: "permission.granted",
  PERMISSION_REVOKED: "permission.revoked",
};

module.exports = { eventBus, EVENTS };
