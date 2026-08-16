# GTRON Website Preview — Design Directions

## Three visual approaches

| Theme Name | Very Brief Intro | Probability |
|---|---|---:|
| **Japanese Product Atelier** | A warm off-white catalogue space framed by deep charcoal editorial bands and carefully staged appliance photography. It should feel engineered, calm, and premium rather than decorative. | 0.07 |
| **Signal Red Showroom** | A saturated red-and-black digital showroom with sharp lighting, high-contrast panels, and a more assertive retail rhythm. | 0.04 |
| **Osaka Paper Grid** | A light technical catalogue inspired by Japanese product manuals, with fine grid lines, condensed typography, and muted metal accents. | 0.08 |

## Chosen approach — Japanese Product Atelier

**Design Movement:** Contemporary Japanese editorial retail design, informed by restrained product catalogues and high-end domestic technology showrooms.

**Core Principles:** The website uses intentional contrast between a dark charcoal editorial shell and quiet off-white product areas. Every product is treated as a hero object, not a busy poster. Layouts are asymmetrical but ordered, with generous negative space and a precise red signal line that leads the eye.

**Color Philosophy:** Charcoal (`#14171C`) establishes technical confidence and carries high-impact brand moments. GTRON signal red (`#E23A3F`) creates a controlled feeling of energy and is reserved for product labels, prices, rules, and navigation feedback. Warm off-white (`#F5F3EE`) makes appliance photography feel clean and home-ready rather than sterile.

**Layout Paradigm:** The page is a scrolling editorial sequence: a dark hero, a moving assurance strip, an offset feature story, then a staggered product atelier. It avoids a generic centered-card landing page in favor of varied image-to-copy relationships.

**Signature Elements:** A narrow red signal rule; oversized condensed product model codes; warm off-white product plinths that give each appliance room to breathe.

**Interaction Philosophy:** Interactions are functional and subtle. Product cards lift only slightly, navigation gains a red underbar, and price badges respond like tactile labels instead of glowing buttons.

**Animation:** Sections should enter using short opacity-and-translate transitions (under 300ms), and the assurance line can move continuously at a low visual priority. All movement respects reduced-motion settings.

**Typography System:** `Barlow Condensed` creates a technical, unmistakable display voice for models and section headers. `DM Sans` carries product descriptions and navigation with quietly readable, modern proportions. Headlines use medium-to-bold weights; supporting text remains airy.

**Brand Essence:** **GTRON is a design-led home technology catalogue for families who want dependable Japanese-inspired appliances without visual clutter.** Personality: **precise, dependable, modern**.

**Brand Voice:** Headlines are confident and concise; CTAs are direct and benefit-led; microcopy states practical reassurance.

> “Technology that settles into your home.”
>
> “Find the appliance built for everyday life.”

**Wordmark & Logo:** Use the existing GTRON red symbol as the header mark, paired with a compact, spaced uppercase wordmark. Do not substitute a default font-only logo.

**Signature Brand Color:** **GTRON Signal Red — `#E23A3F`.**

## Style Decisions

- Product images will ultimately use only the appliance cut-out on a warm off-white background with the lightest possible grounding shadow; product boxes and dense box artwork will not be used in catalogue cards.
- Warranty, Japan Quality, and GTRON mark assets may be placed selectively within an image composition only when they support the product, not as mandatory clutter on every card.
- Model number will be the permanent filename and prominent product label; price remains a separate editable text field in WordPress.
- Public copy will remain customer-facing: it will not mention website implementation, CMS workflows, image placeholders, or future edits.
- Model numbers are the primary card identity, using large condensed technical typography. Signal Red is reserved for precision markers such as rules, labels, prices, numerals, and navigation feedback.
