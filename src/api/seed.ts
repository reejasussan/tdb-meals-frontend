import type { Centre, DiningHall, Meal, Order, OrderItem, OrderStatus } from '../types';
import { addDaysLocal } from '../utils/date';

export const SEED_CENTRES: readonly Centre[] = [
  {
    id: 'centre-sabarimala',
    name: 'Sabarimala Sannidhanam Pilgrim Centre',
    location: 'Pathanamthitta, Kerala',
  },
  {
    id: 'centre-guruvayur',
    name: 'Guruvayur Pilgrim Guest House',
    location: 'Thrissur, Kerala',
  },
  {
    id: 'centre-chengannur',
    name: 'Chengannur Transit Pilgrim Centre',
    location: 'Alappuzha, Kerala',
  },
];

export const SEED_DINING_HALLS: readonly DiningHall[] = [
  // Sabarimala (3 halls)
  { id: 'hall-sab-1', centreId: 'centre-sabarimala', name: 'Malikappuram Annadana Mandapam', capacity: 450 },
  { id: 'hall-sab-2', centreId: 'centre-sabarimala', name: 'Sannidhanam East Dining Hall', capacity: 300 },
  { id: 'hall-sab-3', centreId: 'centre-sabarimala', name: 'Nadapandal Guest Dining Hall', capacity: 180 },
  // Guruvayur (3 halls)
  { id: 'hall-gur-1', centreId: 'centre-guruvayur', name: 'Panchajanyam Main Hall', capacity: 320 },
  { id: 'hall-gur-2', centreId: 'centre-guruvayur', name: 'Sreevalsam Vegetarian Hall', capacity: 220 },
  { id: 'hall-gur-3', centreId: 'centre-guruvayur', name: 'Kousthubham Pilgrim Mess', capacity: 150 },
  // Chengannur (2 halls)
  { id: 'hall-chg-1', centreId: 'centre-chengannur', name: 'Mahadeva Pilgrim Dining Hall', capacity: 200 },
  { id: 'hall-chg-2', centreId: 'centre-chengannur', name: 'Pampa Transit Mess Hall', capacity: 120 },
];

export const SEED_MEALS: readonly Meal[] = [
  // Sabarimala (9 meals: 7 active, 2 inactive)
  { id: 'meal-sab-1', centreId: 'centre-sabarimala', name: 'Breakfast', description: 'Idli, vada, uppuma, sambar, and coconut chutney.', price: 40, active: true },
  { id: 'meal-sab-2', centreId: 'centre-sabarimala', name: 'Veg Lunch Thali', description: 'Steamed red rice, sambar, avial, thoran, rasam, pickle, and papadam.', price: 60, active: true },
  { id: 'meal-sab-3', centreId: 'centre-sabarimala', name: 'Appam & Vegetable Stew', description: 'Two soft hoppers served with mildly spiced coconut vegetable stew.', price: 55, active: true },
  { id: 'meal-sab-4', centreId: 'centre-sabarimala', name: 'Masala Dosa', description: 'Crisp roasted dosa filled with potato masala and sambar.', price: 50, active: true },
  { id: 'meal-sab-5', centreId: 'centre-sabarimala', name: 'Evening Kanji & Payar', description: 'Warm rice gruel with green gram thoran and roasted papadam.', price: 35, active: true },
  { id: 'meal-sab-6', centreId: 'centre-sabarimala', name: 'Veg Dinner Thali', description: 'Light chapathi, steamed rice, dal tadka, vegetable curry, and curd.', price: 65, active: true },
  { id: 'meal-sab-7', centreId: 'centre-sabarimala', name: 'Puttu & Kadala Curry', description: 'Steamed rice cake with black chickpea curry and ripe banana.', price: 45, active: true },
  { id: 'meal-sab-8', centreId: 'centre-sabarimala', name: 'Festival Special Sadhya', description: 'Traditional 16-item banana leaf feast (seasonal only).', price: 140, active: false },
  { id: 'meal-sab-9', centreId: 'centre-sabarimala', name: 'Pongal Combo', description: 'Ghee ven pongal with vada and chutney (temporarily paused).', price: 55, active: false },

  // Guruvayur (9 meals: 8 active, 1 inactive)
  { id: 'meal-gur-1', centreId: 'centre-guruvayur', name: 'Breakfast', description: 'Idli, dosa, pongal, sambar, and two chutneys.', price: 40, active: true },
  { id: 'meal-gur-2', centreId: 'centre-guruvayur', name: 'Veg Lunch Thali', description: 'Matta rice, parippu, sambar, olan, kalan, thoran, and payasam.', price: 60, active: true },
  { id: 'meal-gur-3', centreId: 'centre-guruvayur', name: 'Mini Tiffin', description: 'Two idlis, one mini dosa, kesari, and filter coffee.', price: 55, active: true },
  { id: 'meal-gur-4', centreId: 'centre-guruvayur', name: 'Curd Rice', description: 'Tempered yoghurt rice with pomegranate, ginger, and pickle.', price: 40, active: true },
  { id: 'meal-gur-5', centreId: 'centre-guruvayur', name: 'Chapathi & Paneer Curry', description: 'Three whole-wheat chapathis with mild vegetarian paneer kurma.', price: 75, active: true },
  { id: 'meal-gur-6', centreId: 'centre-guruvayur', name: 'Idiyappam & Veg Kurma', description: 'Three string hoppers with spiced mixed-vegetable kurma.', price: 45, active: true },
  { id: 'meal-gur-7', centreId: 'centre-guruvayur', name: 'Veg Dinner Thali', description: 'Rice, two chapathis, sambar, dry vegetable fry, and buttermilk.', price: 65, active: true },
  { id: 'meal-gur-8', centreId: 'centre-guruvayur', name: 'Rava Upma', description: 'Roasted semolina upma garnished with cashews and curry leaves.', price: 30, active: true },
  { id: 'meal-gur-9', centreId: 'centre-guruvayur', name: 'Navaratri Fasting Meal', description: 'Sabudana khichdi, fruit bowl, and milk (festival days only).', price: 70, active: false },

  // Chengannur (8 meals: 7 active, 1 inactive)
  { id: 'meal-chg-1', centreId: 'centre-chengannur', name: 'Breakfast', description: 'Idli, uppuma, sambar, and coconut chutney.', price: 40, active: true },
  { id: 'meal-chg-2', centreId: 'centre-chengannur', name: 'Veg Lunch Thali', description: 'Steamed rice, sambar, pulissery, cabbage thoran, and papadam.', price: 60, active: true },
  { id: 'meal-chg-3', centreId: 'centre-chengannur', name: 'Poori Masala', description: 'Three fluffy pooris with potato bhaji.', price: 50, active: true },
  { id: 'meal-chg-4', centreId: 'centre-chengannur', name: 'Lemon Rice', description: 'Tangy tempered rice with peanuts and roasted papadam.', price: 45, active: true },
  { id: 'meal-chg-5', centreId: 'centre-chengannur', name: 'Veg Dinner Thali', description: 'Two chapathis, dal curry, rice, and moru.', price: 60, active: true },
  { id: 'meal-chg-6', centreId: 'centre-chengannur', name: 'Dosa & Sambar', description: 'Two plain dosas with hot tiffin sambar and chutney.', price: 45, active: true },
  { id: 'meal-chg-7', centreId: 'centre-chengannur', name: 'Kappa & Chammanthi', description: 'Steamed tapioca served with traditional coconut chutney.', price: 40, active: true },
  { id: 'meal-chg-8', centreId: 'centre-chengannur', name: 'Chakka Pradhaman Bowl', description: 'Seasonal jackfruit jaggery payasam (out of season).', price: 50, active: false },
];

const PILGRIM_NAMES: readonly string[] = [
  'Anand Krishnan',
  'Meera Nair',
  'Suresh Menon',
  'Lakshmi Iyer',
  'Rajesh Pillai',
  'Divya Warrier',
  'Karthik Subramanian',
  'Priya Nambiar',
  'Vishnu Prasad',
  'Gauri Shankar',
  'Aravind Varma',
  'Deepa Mohan',
  'Harish Kurup',
  'Kavitha Raj',
  'Manoj Kumar',
  'Nandini Bhatt',
  'Pradeep Panicker',
  'Revathi Chandran',
  'Santosh Pai',
  'Uma Maheswari',
  'Venkatesh Rao',
  'Sreelatha Devi',
  'Biju Mathew',
  'Chitra Shenoy',
  'Ganesh Murthy',
  'Hema Malini',
];

const PHONE_NUMBERS: readonly string[] = [
  '9847011223',
  '9847022334',
  '9446012345',
  '9447123456',
  '9895011122',
  '9895022233',
  '9745033445',
  '9746044556',
  '9605055667',
  '9539066778',
  '9946077889',
  '9995088990',
  '9400012340',
  '9495023450',
  '9847011223', // Intentional repeat so phone search returns multiple orders
  '9446012345', // Intentional repeat
];

const STATUS_PATTERN: readonly OrderStatus[] = [
  'confirmed',
  'confirmed',
  'confirmed',
  'collected',
  'collected',
  'cancelled',
];

export const SEED_ORDER_COUNT = 52;

export function buildSeedOrders(now: Date = new Date()): Order[] {
  const orders: Order[] = [];

  for (let i = 0; i < SEED_ORDER_COUNT; i += 1) {
    const centre = SEED_CENTRES[i % SEED_CENTRES.length];
    if (!centre) continue;

    const halls = SEED_DINING_HALLS.filter((hall) => hall.centreId === centre.id);
    const hall = halls[i % halls.length];
    if (!hall) continue;

    const activeMeals = SEED_MEALS.filter((meal) => meal.centreId === centre.id && meal.active);
    const primaryMeal = activeMeals[i % activeMeals.length];
    if (!primaryMeal) continue;

    const items: OrderItem[] = [
      {
        mealId: primaryMeal.id,
        name: primaryMeal.name,
        unitPrice: primaryMeal.price,
        quantity: (i % 3) + 1,
      },
    ];

    if (i % 2 === 0 && activeMeals.length > 1) {
      const secondaryMeal = activeMeals[(i + 2) % activeMeals.length];
      if (secondaryMeal && secondaryMeal.id !== primaryMeal.id) {
        items.push({
          mealId: secondaryMeal.id,
          name: secondaryMeal.name,
          unitPrice: secondaryMeal.price,
          quantity: (i % 2) + 1,
        });
      }
    }

    const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

    // Spread orders across [-3 .. +4] days from today
    const dayOffset = (i % 8) - 3;
    const date = addDaysLocal(now, dayOffset);

    let status: OrderStatus = STATUS_PATTERN[i % STATUS_PATTERN.length] ?? 'confirmed';
    // Keep future orders from being marked collected
    if (dayOffset > 0 && status === 'collected') {
      status = 'confirmed';
    }
    // Keep past orders mostly collected or cancelled
    if (dayOffset < -1 && status === 'confirmed') {
      status = 'collected';
    }

    const pilgrimName = PILGRIM_NAMES[i % PILGRIM_NAMES.length] ?? 'Pilgrim Guest';
    const phone = PHONE_NUMBERS[i % PHONE_NUMBERS.length] ?? '9847000000';
    const seq = String(1001 + i);

    const createdAtDate = new Date(now.getTime() - (SEED_ORDER_COUNT - i) * 3_600_000);

    orders.push({
      id: `order-${seq}`,
      orderNumber: `TDB-${seq}`,
      centreId: centre.id,
      diningHallId: hall.id,
      diningHallName: hall.name,
      pilgrimName,
      phone,
      date,
      items,
      total,
      status,
      createdAt: createdAtDate.toISOString(),
    });
  }

  return orders;
}
