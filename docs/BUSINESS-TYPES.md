# Business types and defaults

`--type` selects a safe industry preset, layout, theme, section order, and recommended action set. Override preset, layout, or theme only when the prospect’s actual conversion path calls for it.

## Supported type mapping

| Type values | Default preset | Default layout |
| --- | --- | --- |
| `restaurant`, `bakery`, `cafe`, `food-truck` | `restaurant-hospitality` | `hospitality` |
| `auto-repair`, `auto-detailing`, `body-shop`, `tire-shop`, `specialty-automotive` | `auto-service` | `service-led` |
| `hair-salon`, `nail-salon`, `barbershop`, `spa` | `beauty-wellness` | `portfolio-led` |
| `beauty-supply`, `clothing`, `formalwear`, `retail` | `retail-local-shop` | `storefront` |
| `alterations`, `shoe-repair`, `dry-cleaning` | `repair-alterations` | `service-led` |
| `contractor`, `landscaping`, `painting`, `roofing`, `flooring`, `remodeling`, `cleaning`, `hvac`, `plumbing`, `electrical`, `handyman` | `contractor-home-services` | `service-led` |
| `realtor`, `insurance`, `tax-preparation`, `consulting`, `photography`, `event-planning` | `professional-services` | `professional` |
| `fitness`, `dance`, `martial-arts` | `fitness-instruction` | `program-led` |
| `other` | `custom-local-business` | `service-led` |

These are the accepted CLI values; spelling and hyphenation are exact.

## Preset guidance

| Preset | Recommended sections | Strong actions | Suitable imagery | Verify before use |
| --- | --- | --- | --- | --- |
| `restaurant-hospitality` | menu, featured dishes, story, catering, hours, location, FAQs | order, call, directions, reserve | approved food, room, storefront | menu, prices, dietary claims, hours, ordering |
| `auto-service` | services, process, projects, before/after, hours, location, FAQs | call, estimate, directions | approved vehicles, equipment, completed work | service scope, certifications, warranty, towing, financing |
| `beauty-wellness` | services, team, gallery, policies, hours, location | book, call, directions | approved styles, treatment space, team | prices, duration, staff, credentials, policies |
| `contractor-home-services` | services, process, service area, projects, FAQs | quote, call, estimate | approved projects, materials, crews | licensing, insurance, bonding, warranty, financing |
| `retail-local-shop` | categories, featured products, promotions, hours, location | visit, call for availability, product inquiry | approved products, displays, storefront | inventory, brands, prices, promotions, store policies |
| `repair-alterations` | services, turnaround guidance, process, gallery, hours, location | estimate, call, directions | approved repairs, tools, before/after | turnaround, price, item eligibility, service limits |
| `professional-services` | profile, services, expertise, process, service area, FAQs | consultation, call, email | approved portrait, work setting, neutral detail | licenses, degrees, credentials, outcomes, disclaimers |
| `fitness-instruction` | programs, schedule, instructors, facility, FAQs | book introduction, call, consultation | approved classes, instructors, facility | schedule, pricing, instructor credentials, health claims |
| `custom-local-business` | services or products, process, about, hours, location, FAQs | the strongest verified action | neutral or owner-approved media | every claim that does not fit a known preset |

## Add a business type

1. Add the exact type value to `businessTypes` in `src/lib/business-schema.ts`.
2. Map it once in `businessTypeDefaults` in `src/presets/industries.ts`.
3. Reuse an existing industry-specific schema unless the content shape is genuinely different.
4. Add the new type to the table-driven mapping test.
5. Update this document and run `npm test`, `npm run demo:validate`, and `npm run build`.

Adding a type must not require route changes, a copied page, or a second registry.
