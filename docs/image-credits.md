# Image credits & licensing

Every photograph on NovaroX service pages is a real photograph whose licence was checked on
its source page before it was added. No AI-generated images are used.

## Policy for service pages

- Use real photographs only. Do not generate images with AI tools, and do not use stock
  photos that the source marks as AI-generated.
- Before adding an image, verify its licence on the source page. If authenticity or
  permission to use it can't be verified, don't use it.
- Unsplash: use only "Free to use under the Unsplash License". Unsplash+ images are excluded.
  Pexels, Pixabay and Wikimedia Commons are also acceptable; for Wikimedia, check the
  specific licence and its attribution terms.
- Pinterest is for discovery only. Use an image only after tracing it to the original source
  and verifying the licence there.
- Do not use marketplace product photos (e.g. Daraz). They belong to the sellers or the
  marketplace, and no reuse licence is published.
- Do not reuse one image across service pages. Record every new image in this file.
- Images are stored as WebP, with descriptive filenames and alt text. Load the hero image
  with `priority`/eager; lazy-load everything else.

## Home hero (`/`) — UNRESOLVED

`public/images/hero-eagle.png` (624×748) has no recorded source or licence. It is a crop of the
same luminous-eagle artwork that appears in a third-party "Aurora" website mock-up, so its
rights are doubtful and it is too small for the full-screen hero. Replace it with a licensed
high-resolution file (ideally ≥ 2400 px on the long side) by changing `EAGLE` in
`src/components/sections/hero.tsx`, and record its source and licence here.

`public/images/hero-strands.svg` is original vector artwork made for NovaroX: fine light strands and
sparkle points layered over the eagle's rear wing on desktop. It is generated deterministically by
`node scripts/gen-hero-strands.mjs public/images/hero-strands.svg` (no AI tools, no third-party
source).

## E-commerce Development (`/services/ecommerce-development`)

These are demo-store product photos in `public/images/ecommerce/products/`.

| File | Source (Unsplash) | Photographer | Licence |
| --- | --- | --- | --- |
| terracotta-vase.webp | https://unsplash.com/photos/an-orange-vase-sitting-on-a-white-table-THtfRdrK0nI | Cindy Bartillon | Unsplash License (free) |
| sand-ceramic-vase.webp | https://unsplash.com/photos/white-ceramic-vase-on-brown-wooden-table-WUrXahlyjBo | Mathilde Langevin | Unsplash License (free) |
| black-ceramic-vase.webp | https://unsplash.com/photos/black-ceramic-vase-on-white-textile-0RMrxsL6qcw | Mhmd Sedky | Unsplash License (free) |
| glazed-stoneware-mug.webp | https://unsplash.com/photos/a-colorful-ceramic-mug-filled-with-a-beverage-sNbdXL3ZmpI | Marc Pell | Unsplash License (free) |
| ceramic-table-lamp.webp | https://unsplash.com/photos/a-white-table-lamp-sitting-on-top-of-a-wooden-table-AgU9-qsNc1Y | Prakhar Kont | Unsplash License (free) |
| linen-cushion.webp | https://unsplash.com/photos/white-pillow-on-brown-wooden-round-table-lbgBjjDy7Hs | Veronika Martinelli | Unsplash License (free) |
| soy-candle-jar.webp | https://unsplash.com/photos/a-lit-candle-sitting-on-top-of-a-table-CUoyo6Pz0pU | Natali Martynova | Unsplash License (free) |
| speckled-serving-bowls.webp | https://unsplash.com/photos/round-white-ceramic-bowls-04pszRu0g68 | Tom Crew | Unsplash License (free) |
Section photos added in Dec 2026 so each section shows a different kind of store (no photo is reused across sections). Each licence was checked on the photo page ("Free to use under the Unsplash License", not Unsplash+).

| File (in `public/images/ecommerce/`) | Used in | Source (Unsplash) | Photographer | Licence |
| --- | --- | --- | --- | --- |
| fashion/woman-street-style-white-outfit.webp | Hero storefront (fashion & accessories) | https://unsplash.com/photos/woman-in-white-long-sleeve-shirt-and-white-pants-standing-on-road-during-daytime-C43tCJffOh4 | Vladimir Yelizarov | Unsplash License (free) |
| fashion/yellow-leather-handbag.webp | Hero storefront (fashion & accessories) | https://unsplash.com/photos/a-yellow-handbag-with-a-handle-on-a-white-background-PfyljNniz_c | Pablo Figueroa | Unsplash License (free) |
| fashion/brown-leather-handbag.webp | Hero storefront (fashion & accessories) | https://unsplash.com/photos/a-brown-leather-handbag-on-a-white-background-IFlg3kFbR0E | personalgraphic.com | Unsplash License (free) |
| fashion/black-sunglasses.webp | Hero storefront (fashion & accessories) | https://unsplash.com/photos/a-pair-of-black-sunglasses-on-a-white-background-n55O2wvZ2FY | Barry A | Unsplash License (free) |
| fashion/two-tone-wrist-watch.webp | Hero storefront (fashion & accessories) | https://unsplash.com/photos/silver-and-gold-round-analog-watch-VIKdvmGUhq8 | Saif71.com | Unsplash License (free) |
| fashion/brown-leather-bifold-wallet.webp | Hero storefront (fashion & accessories) | https://unsplash.com/photos/brown-leather-bifold-wallet-on-white-table-LBKDJI8Ernw | suraj kumar | Unsplash License (free) |
| fashion/washed-denim-jacket-hanging.webp | Hero storefront (fashion & accessories) | https://unsplash.com/photos/blue-washed-jacket-hanging-on-white-door-_BDBEP0ePQc | kemal alkan | Unsplash License (free) |
| fashion/brown-leather-backpack.webp | Hero storefront (fashion & accessories) | https://unsplash.com/photos/brown-leather-backpack-on-white-surface-3o-X8WJOP5E | Wiser by the Mile | Unsplash License (free) |
| beauty/skincare-products-with-leaves.webp | Responsive section storefront (beauty) | https://unsplash.com/photos/skincare-products-with-leaves-on-a-light-background-g6q3lFAe3kA | ibnu ihza | Unsplash License (free) |
| beauty/face-cream-bottle-with-plant.webp | Responsive section storefront (beauty) | https://unsplash.com/photos/a-bottle-of-face-cream-next-to-a-plant-4aeuHv-yChE | Miska Sage | Unsplash License (free) |
| beauty/serum-bottle-black-dropper.webp | Responsive section storefront (beauty) | https://unsplash.com/photos/a-glass-bottle-with-a-black-top-and-a-silver-cap-gtxxkGEoaBM | Muhammad Sulyman | Unsplash License (free) |
| beauty/red-lipstick.webp | Responsive section storefront (beauty) | https://unsplash.com/photos/red-lipstick-on-red-surface-Yh9FrbN5Bts | Qasim Malick | Unsplash License (free) |
| beauty/white-face-cream-jar.webp | Responsive section storefront (beauty) | https://unsplash.com/photos/a-jar-of-white-cream-floats-above-a-rock-01YhA5XDDLk | Eveling Salazar | Unsplash License (free) |
| beauty/eyeshadow-palette-pink.webp | Responsive section storefront (beauty) | https://unsplash.com/photos/white-and-brown-eyeshadow-palette-5Us84s7blq8 | marianela | Unsplash License (free) |
| beauty/shampoo-pump-bottle.webp | Responsive section storefront (beauty) | https://unsplash.com/photos/moisturizing-shampoo-bottle-on-a-neutral-background-K1k8M_bb2bM | Ela De Pure | Unsplash License (free) |
| beauty/pink-glass-perfume-bottle.webp | Responsive section storefront (beauty) | https://unsplash.com/photos/glass-perfume-bottle-LkT5-JCePUY | Siora Photography | Unsplash License (free) |
| solutions/gold-necklace-oval-pendant.webp | Solutions cards | https://unsplash.com/photos/gold-necklace-with-an-oval-pendant-on-a-textured-surface-HiGJ04wtX4w | Paul Lora | Unsplash License (free) |
| solutions/insulated-bottle-pink-green.webp | Solutions cards | https://unsplash.com/photos/black-plastic-bottle-on-pink-table-kFc1_G1GvKA | quokkabottles | Unsplash License (free) |
| solutions/black-wireless-headphones.webp | Solutions cards | https://unsplash.com/photos/black-wireless-headphones-on-white-table-lUMj2Zv5HUE | Luke Peterson | Unsplash License (free) |
| solutions/honey-jar.webp | Solutions cards | https://unsplash.com/photos/clear-glass-jar-with-brown-liquid-Asj5DFw8UAw | Art Rachen | Unsplash License (free) |
| solutions/olive-oil-cruet.webp | Solutions cards | https://unsplash.com/photos/clear-glass-cruet-bottle-uOBApnN_K7w | Roberta Sorge | Unsplash License (free) |
| solutions/dark-chocolate-bar.webp | Solutions cards | https://unsplash.com/photos/chocolate-bar-on-white-table-TzN2odwnesg | Tetiana Bykovets | Unsplash License (free) |
| solutions/coffee-paper-bag.webp | Solutions cards | https://unsplash.com/photos/a-brown-paper-bag-sitting-on-top-of-a-white-table-wizWrRZJXSg | With Mahdy | Unsplash License (free) |
| solutions/matcha-latte-tins.webp | Solutions cards | https://unsplash.com/photos/two-green-tea-matcha-latte-containers-side-containers-5H4Y5D4HNBc | Cali | Unsplash License (free) |
| solutions/spice-tins.webp | Solutions cards | https://unsplash.com/photos/brown-and-silver-round-containers-_z4a_UNULow | Christina Rumpf | Unsplash License (free) |
| solutions/blue-armchair-yellow-lamp.webp | Solutions cards | https://unsplash.com/photos/a-blue-chair-and-a-yellow-lamp-in-a-white-room-hE0nmTffKtM | Virender Singh | Unsplash License (free) |
| solutions/potted-plant-white-pot.webp | Solutions cards | https://unsplash.com/photos/green-plant-on-white-ceramic-pot-f8tr3-MJzhc | Andrew Reshetov | Unsplash License (free) |
| solutions/yellow-armchair-pillow.webp | Solutions cards | https://unsplash.com/photos/a-yellow-chair-with-a-pillow-on-top-of-it-HUnrPHgMHsA | Laura Chouette | Unsplash License (free) |
| checkout/smartwatch-black-face.webp | Checkout section | https://unsplash.com/photos/a-watch-with-a-black-face-FPEBZJLD8Rs | pratik prasad | Unsplash License (free) |
| checkout/black-wireless-earbuds.webp | Checkout section | https://unsplash.com/photos/black-wireless-earphones-on-surfae-HuTUDQqr88c | Roger Cai | Unsplash License (free) |
| cta/coffee-bag-on-table.webp | Final CTA | https://unsplash.com/photos/a-bag-of-coffee-sitting-on-top-of-a-wooden-table-DLPN3DYvDzY | Zach Camp | Unsplash License (free) |
| cta/aloe-vera-white-pot.webp | Final CTA | https://unsplash.com/photos/aloe-vera-in-white-pot-T0inbt7nRME | Stephanie Harvey | Unsplash License (free) |
| cta/pink-handbag.webp | Final CTA | https://unsplash.com/photos/a-pink-handbag-sitting-on-top-of-a-marble-counter-wGTO-1EuXYY | Background Foto Pixell Design | Unsplash License (free) |

The homeware photos above (`products/`) still feed the product-page, catalogue and SEO demos.

## AI Automation (`/services/ai-automation`)

Photos in `public/images/ai-automation/`.

| File | Used in | Source (Unsplash) | Photographer | Licence |
| --- | --- | --- | --- | --- |
| team-reviewing-workflow-laptop.webp | Hero | https://unsplash.com/photos/a-man-and-a-woman-sitting-at-a-table-with-a-laptop-CvyRP10doo0 | Lyubomyr Reverchuk | Unsplash License (free) |
| support-agent-headset.webp | AI chatbots | https://unsplash.com/photos/a-smiling-woman-wearing-a-headset-at-a-computer-wnpf3Q5pkXA | BaljkanN4 | Unsplash License (free) |
| team-mapping-process-sticky-notes.webp | Process | https://unsplash.com/photos/people-collaborating-on-project-plan-v89zhr0iBFY | airfocus | Unsplash License (free) |

The Unsplash License allows free commercial use and doesn't require attribution. Credits are
kept here as a record of where each image came from.

## Graphic Designing (`/services/graphic-designing`)

| File | Source (Unsplash) | Photographer | Licence |
| --- | --- | --- | --- |
| designer-drawing-tablet-colour-swatches.webp | https://unsplash.com/photos/designer-using-tablet-and-laptop-workspace-CGpifH3FjOA | Theme Photos | Unsplash License (free) |
| colour-samples-stationery-desk.webp | https://unsplash.com/photos/a-desk-with-a-keyboard-pencils-and-various-color-samples-8dgFq8Vbelo | Andy Brown | Unsplash License (free) |
| hand-lettering-tracing-paper.webp | https://unsplash.com/photos/person-lettering-on-tracing-paper-using-mechanical-pencil-o2TRWThve_I | Kelly Sikkema | Unsplash License (free) |
| identity-stationery-cards.webp | https://unsplash.com/photos/orange-card-with-one-logo-surrounded-by-other-cards-OEIix2awZr4 | Rochelle Lee | Unsplash License (free) |
| open-brochure-spread.webp | https://unsplash.com/photos/open-brochure-on-wooden-surface-g_w1Ndvq3Z0 | Sergio Alcázar Mondéjar | Unsplash License (free) |

Design Toolkit icons in `public/images/graphic-design/tools/` show tools the NovaroX team confirmed it uses (Dec 2026). Each is rendered to a 128px PNG from its source:

- Wikimedia Commons, public domain (logos below the threshold of originality; still trademarks of their owners): Adobe Photoshop, Illustrator, InDesign, After Effects and XD (`Adobe_* CC icon.svg`), Adobe Firefly (`Adobe_Firefly_Logo.svg`), Affinity Designer and Affinity Photo (`V2 icon.svg`), Photopea (`Photopea_logo.svg`), Inkscape (`Inkscape_logo_(2-colour).svg`), Figma (`Figma-logo.svg`), Sketch (`Sketch_Logo.svg`), CorelDRAW (`CorelDraw_logo.svg`, cropped to the balloon), Balsamiq (`Balsamiq_2025_logo.svg`, cropped to the symbol).
- Wikimedia Commons, CC0: Canva (`Canva_Logo.jpg`).
- Wikimedia Commons, GPL: GIMP (`The_GIMP_icon_-_gnome.svg`, by Tuomas Kuosmanen).
- Wikimedia Commons, CC BY-SA 4.0: Uizard (`Uizard_logo.png`, by Joe Waddington).
- Simple Icons 16.39.0, CC0, filled with the brand colour Simple Icons publishes: Framer, Webflow, Marvel.
- No icon with a verifiable licence was found for Kittl, Recraft, ProtoPie, InVision or Relume, so they are listed by name only.

## AI Business Solutions (`/services/ai-business-solutions`)

| File | Source (Unsplash) | Photographer | Licence |
| --- | --- | --- | --- |
| team-reviewing-data-charts-monitor.webp | https://unsplash.com/photos/colleagues-reviewing-data-charts-in-workspace-FPXnt5DsW5s | Vitaly Gariev | Unsplash License (free) |
| team-discussing-results-at-screen.webp | https://unsplash.com/photos/diverse-team-collaborating-around-a-computer-screen-Y32qbykD69g | Vitaly Gariev | Unsplash License (free) |

## Industries (`/industries`)

Photos in `public/images/industries/`. Each was checked on its Unsplash page ("Free to use under the Unsplash License"; none are Unsplash+), and none appear on any other page. Client logos in the Experience section are the existing files in `public/brand/clients/`.

| File | Used for | Source (Unsplash) | Photographer | Licence |
| --- | --- | --- | --- | --- |
| lahore-skyline-minar-e-pakistan.webp | Hero | https://unsplash.com/photos/brown-concrete-tower-during-daytime-NDw1gxtfglY | Syed Bilal Javaid | Unsplash License (free) |
| clothing-store-interior-racks.webp | E-Commerce, Retail & Fashion | https://unsplash.com/photos/clothes-store-interior-P3pI6xzovu0 | Clark Street Mercantile | Unsplash License (free) |
| doctor-talking-with-patient-clinic.webp | Healthcare & Wellness | https://unsplash.com/photos/doctor-talking-to-patient-in-clinic-tl447mekwuQ | National Cancer Institute | Unsplash License (free) |
| university-lecture-hall-students.webp | Education & E-Learning | https://unsplash.com/photos/people-sitting-on-chair-in-front-of-computer-YRMWVcdyhmI | Dom Fou | Unsplash License (free) |
| modern-residential-building-facade.webp | Real Estate & Property | https://unsplash.com/photos/black-and-white-cocnrete-building-low-angle-photography-koH7IVuwRLw | Luke van Zyl | Unsplash License (free) |
| chef-preparing-food-restaurant-kitchen.webp | Food & Restaurants | https://unsplash.com/photos/chef-chopping-vegetables-in-restaurant-kitchen-y-XZf_TNRms | Pylyp Sukhenko | Unsplash License (free) |
| advisor-meeting-client-office.webp | Finance & Professional Services | https://unsplash.com/photos/man-and-woman-talking-inside-office-W7aXY5F2pBo | Amy Hirschi | Unsplash License (free) |
| product-team-working-open-office.webp | Technology & SaaS | https://unsplash.com/photos/three-men-sitting-on-chair-beside-tables-mpN7xjKQ_Ns | Austin Distel | Unsplash License (free) |
| workers-on-factory-production-line.webp | Manufacturing & Industrial | https://unsplash.com/photos/a-group-of-people-in-a-factory-bCgsKqFzUcg | Arno Senoner | Unsplash License (free) |
| guest-at-hotel-check-in-desk.webp | Travel & Hospitality | https://unsplash.com/photos/man-standing-beside-counter-QpjyqYy5R-U | Helena Lopes | Unsplash License (free) |

Several glossy factory photos in the same search looked possibly synthetic, so they were skipped in favour of a documentary-style shot.

## Blog: NovaroX Insights (`/blogs`, `/blogs/[slug]`)

Photos in `public/images/blog/`, verified on 6 December 2026. Each Unsplash page showed "Unsplash License" (free, not Unsplash+). None of these photos appear on any other page, and no photo is used twice within the blog. 3D renders and logo renders in the same searches were skipped as synthetic-looking. The same data, with alt text, lives in `src/lib/blog/images.ts`. Article pages show a visible credit under every image.

Licence URL for all rows: https://unsplash.com/license. Attribution is given as "Photo: {Photographer} on Unsplash", linking to the photo page.

| File | Article · placement | Source (Unsplash) | Photographer | Licence |
| --- | --- | --- | --- | --- |
| google-search-on-laptop.webp | SEO vs Google Ads · cover | https://unsplash.com/photos/KqiykWgHBtQ | SumUp | Unsplash License (free) |
| laptop-analytics-dashboard.webp | SEO vs Google Ads · inline | https://unsplash.com/photos/VCtI-0qlVgA | Myriam Jessier | Unsplash License (free) |
| developer-working-on-website.webp | WordPress vs Custom Website · cover | https://unsplash.com/photos/iEiUITs149M | Campaign Creators | Unsplash License (free) |
| hand-sketching-website-wireframes.webp | WordPress vs Custom Website · inline | https://unsplash.com/photos/sv8oOQaUb-o | Amélie Mourichon | Unsplash License (free) |
| packing-online-order-box.webp | Shopify in Pakistan · cover | https://unsplash.com/photos/MGaFENpDCsw | Bench Accounting | Unsplash License (free) |
| delivery-rider-on-scooter.webp | Shopify in Pakistan · inline | https://unsplash.com/photos/afDu-GuxjjM | Lucian Alexe | Unsplash License (free) |
| smartphone-whatsapp-logo.webp | WhatsApp Chatbots · cover | https://unsplash.com/photos/bNBl5cHclMA | Mourizal Zativa | Unsplash License (free) |
| support-agents-with-headsets.webp | WhatsApp Chatbots · inline | https://unsplash.com/photos/mHusyBu4bxM | Charanjeet Dhiman | Unsplash License (free) |
| brand-identity-stationery-set.webp | Logo vs Brand Identity · cover | https://unsplash.com/photos/y1efzWi1XYU | Slidebean | Unsplash License (free) |
| choosing-colour-swatches.webp | Logo vs Brand Identity · inline | https://unsplash.com/photos/KBuWq5B6R9E | Helena Lopes | Unsplash License (free) |
| phone-showing-ai-assistant.webp | Ready-Made vs Custom AI · cover | https://unsplash.com/photos/Aj7cDaR6QXs | Solen Feyissa | Unsplash License (free) |
| team-discussing-around-laptop.webp | Ready-Made vs Custom AI · inline | https://unsplash.com/photos/5QgIuuBxKwM | Headway | Unsplash License (free) |
| street-food-vendor-at-work.webp | Start an Online Business in Pakistan · cover (also the blog homepage featured story) | https://unsplash.com/photos/PJApHlAUSJI | LumenSoft Technologies | Unsplash License (free) |
| laptop-phone-notebook-desk.webp | Start an Online Business in Pakistan · inline | https://unsplash.com/photos/NuFUbftUu_s | Unsplash | Unsplash License (free) |

Notes:
- The WhatsApp cover shows the WhatsApp logo, and the SEO cover shows the Google homepage. These are used editorially to illustrate the article topic. They do not imply endorsement. The Unsplash License doesn't cover trademarks.
- The street-vendor photo appeared in Lahore search results, but its Unsplash page doesn't state a location. The site therefore does not claim it shows Pakistan.
- Helena Lopes also photographed a different image used on the Industries page. That is a different photo, so it is not a reuse.