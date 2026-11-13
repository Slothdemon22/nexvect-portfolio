/**
 * Published proof. Everything here starts empty on purpose: the matching
 * sections (logo bar, quotes, certifications, specification tables) render
 * nothing until real content is added. Never add placeholder or invented
 * entries.
 */

export type Customer = { name: string; logo?: string; href?: string };
export type Quote = { text: string; name: string; role: string; company: string };
export type Certification = { name: string; detail?: string };

export const customers: Customer[] = [];
export const quotes: Quote[] = [];
export const certifications: Certification[] = [];

/** Specifications for the tags and gateways, e.g. { label: 'Battery life', value: '…' }. */
export const hardwareSpecs: { label: string; value: string }[] = [];
