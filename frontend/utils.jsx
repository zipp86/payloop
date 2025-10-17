// utils.js — shared helper utilities

// Generates proper URLs for navigation and query params
export function createPageUrl(base, params = {}) {
  const query = new URLSearchParams(params).toString();
  return query ? `${base}?${query}` : base;
}
