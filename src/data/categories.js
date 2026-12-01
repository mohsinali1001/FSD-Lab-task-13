export const CATEGORIES = [
  {
    id: 'cat-electronics',
    name: 'Electronics',
    description: 'Audio gear, smart accessories, peripherals, and charging hardware.',
    color: '#2563eb',
  },
  {
    id: 'cat-fashion',
    name: 'Fashion & Apparel',
    description: 'Everyday outerwear, footwear, bags, and seasonal accessories.',
    color: '#0d9488',
  },
  {
    id: 'cat-home',
    name: 'Home & Living',
    description: 'Minimalist lighting, kitchenware, desk organization, and textiles.',
    color: '#d97706',
  },
  {
    id: 'cat-beauty',
    name: 'Beauty & Care',
    description: 'Skincare essentials, grooming kits, and personal wellness products.',
    color: '#6366f1',
  },
  {
    id: 'cat-sports',
    name: 'Sports & Outdoors',
    description: 'Fitness equipment, hydration gear, and outdoor travel essentials.',
    color: '#e11d48',
  },
  {
    id: 'cat-office',
    name: 'Books & Office',
    description: 'Ergonomic desk accessories, planners, and stationery sets.',
    color: '#0284c7',
  },
]

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))
