export const generateId = (prefix) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
