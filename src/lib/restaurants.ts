import { restaurantConfigs } from "@/content/restaurants";
import { restaurantSchema, type RestaurantConfig } from "./restaurant-schema";

export const restaurants = restaurantConfigs.map((restaurant) =>
  restaurantSchema.parse(restaurant),
) satisfies readonly RestaurantConfig[];

const restaurantsBySlug = new Map<string, RestaurantConfig>();

for (const restaurant of restaurants) {
  if (restaurantsBySlug.has(restaurant.slug)) {
    throw new Error(`Duplicate restaurant slug: ${restaurant.slug}`);
  }
  restaurantsBySlug.set(restaurant.slug, restaurant);
}

export function getRestaurant(slug: string): RestaurantConfig | undefined {
  return restaurantsBySlug.get(slug);
}

export function getRestaurantSlugs(): string[] {
  return restaurants.map(({ slug }) => slug);
}
