export const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

export class HttpError extends Error {
  constructor(message, status = 400, code = 'BAD_REQUEST') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const slugify = (value) =>
  String(value ?? '')
    .toLowerCase()
    .trim()
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

const asPrice = (value) => {
  if (value === '' || value === null || value === undefined) return undefined;
  if (!['number', 'string'].includes(typeof value)) return undefined;
  const amount = String(value).trim().replace(/^(?:৳|BDT)\s*/i, '');
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(amount)) return undefined;
  const number = Number(amount.replaceAll(',', ''));
  if (!Number.isSafeInteger(Math.round(number * 100)) || number < 0) return undefined;
  return Math.round(number * 100) / 100;
};

/** Duration text → months, used when the owner types a new duration. */
export function durationToMonths(duration) {
  const match = String(duration ?? '').trim().match(/^(\d+)\s*(months?|years?|yrs?|mos?)$/i);
  if (!match) return undefined;
  const value = Number(match[1]);
  if (!Number.isSafeInteger(value * 12) || value <= 0) return undefined;
  return /year|yr/i.test(match[2]) ? value * 12 : value;
}

/** Validate and normalise a product payload coming from the admin dashboard. */
export function parseProductPayload(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (body.name !== undefined) {
    const name = (typeof body.name === 'string' ? body.name.trim() : '');
    if (name.length < 2) errors.push('Product name must be at least 2 characters.');
    else data.name = name;
  } else if (!partial) {
    errors.push('Product name is required.');
  }

  if (body.duration !== undefined) {
    const duration = String(body.duration).trim();
    const months = durationToMonths(duration);
    if (!months) errors.push('Duration must look like “1 Month”, “6 Months” or “1 Year”.');
    else {
      data.duration = duration;
      data.durationMonths = months;
    }
  } else if (!partial) {
    errors.push('Subscription duration is required.');
  }

  if (body.durationMonths !== undefined && data.durationMonths === undefined) {
    const months = Number(body.durationMonths);
    if (!Number.isSafeInteger(months) || months <= 0) errors.push('Duration in months must be a positive whole number.');
    else {
      data.durationMonths = months;
      data.duration = months + (months === 1 ? ' Month' : ' Months');
    }
  }

  if (body.price !== undefined) {
    const price = asPrice(body.price);
    if (price === undefined) errors.push('Price must be zero or a positive number.');
    else data.price = price;
  } else if (!partial) {
    errors.push('Price is required.');
  }

  if (body.category !== undefined) {
    const category = String(body.category).trim();
    if (!category) errors.push('Category is required.');
    else data.category = category;
  } else if (!partial) {
    errors.push('Category is required.');
  }

  if (body.logo !== undefined) data.logo = String(body.logo).trim() || 'default';
  if (body.tagline !== undefined) data.tagline = String(body.tagline).trim().slice(0, 200);
  if (body.featured !== undefined) {
    if (typeof body.featured !== 'boolean') errors.push('Featured must be true or false.');
    else data.featured = body.featured;
  }
  if (body.popular !== undefined) {
    if (typeof body.popular !== 'boolean') errors.push('Popular must be true or false.');
    else data.popular = body.popular;
  }
  if (body.enabled !== undefined) {
    if (typeof body.enabled !== 'boolean') errors.push('Enabled must be true or false.');
    else data.enabled = body.enabled;
  }
  if (body.sortOrder !== undefined) {
    const order = Number(body.sortOrder);
    if (Number.isSafeInteger(order)) data.sortOrder = order;
    else errors.push('Sort order must be a whole number.');
  }

  if (body.id !== undefined && body.id !== null && String(body.id).trim()) {
    const id = slugify(body.id);
    if (!id) errors.push('Product id may only contain letters, numbers and dashes.');
    else data.id = id;
  }

  if (!partial && !data.id && data.name) data.id = slugify(data.name + '-' + data.duration);
  if (!partial && !data.id) errors.push('A name or ID containing letters or numbers is required.');
  if (partial && !Object.keys(data).some((key) => key !== 'id')) errors.push('Supply a field to update.');
  if (errors.length) throw new HttpError(errors.join(' '), 422, 'VALIDATION_ERROR');
  return data;
}

export function parseCategoryPayload(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (body.name !== undefined) {
    const name = (typeof body.name === 'string' ? body.name.trim() : '');
    if (name.length < 2) errors.push('Category name must be at least 2 characters.');
    else data.name = name;
  } else if (!partial) {
    errors.push('Category name is required.');
  }

  if (body.description !== undefined) data.description = String(body.description).trim().slice(0, 240);
  if (body.icon !== undefined) data.icon = String(body.icon).trim() || 'Tag';
  if (body.enabled !== undefined) {
    if (typeof body.enabled !== 'boolean') errors.push('Enabled must be true or false.');
    else data.enabled = body.enabled;
  }
  if (body.sortOrder !== undefined) {
    const order = Number(body.sortOrder);
    if (Number.isSafeInteger(order)) data.sortOrder = order;
    else errors.push('Sort order must be a whole number.');
  }

  if (body.id !== undefined && String(body.id).trim()) {
    const id = slugify(body.id);
    if (!id) errors.push('Category id may only contain letters, numbers and dashes.');
    else data.id = id;
  }

  if (!partial && !data.id) {
    data.id = slugify(data.name);
    if (!data.id) errors.push('A name or ID containing letters or numbers is required.');
  }

  if (partial && !Object.keys(data).some((key) => key !== 'id')) errors.push('Supply a field to update.');
  if (errors.length) throw new HttpError(errors.join(' '), 422, 'VALIDATION_ERROR');
  return data;
}
