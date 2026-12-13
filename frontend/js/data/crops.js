/* Crop categories.
   Used by: crop strip (hero), crop cards (home), product tabs, product cards.
   image = card photo (4:3), thumb = small square for the hero strip.
   To add a crop: add one line here and give products the same "slug". */
const CROPS = [
  { slug: "fruits",      name: "Fruits",      image: "images/about/crop-fruits.webp", thumb: "images/crops/thumb-fruits.webp",      blurb: "Nutrition for orchards and fruit plants." },
  { slug: "vegetables",  name: "Vegetables",  image: "images/about/crop-vegetables.webp", thumb: "images/crops/thumb-vegetables.webp",  blurb: "Support for leafy, root and fruiting vegetables." },
  { slug: "field-crops", name: "Field Crops", image: "images/about/crop-field-crops.webp", thumb: "images/crops/thumb-field-crops.webp", blurb: "For open-field crops grown across seasons." },
  { slug: "nursery",     name: "Nursery",     image: "images/about/crop-nursery.webp", thumb: "images/crops/thumb-nursery.webp",     blurb: "For seedlings, saplings and young plants." }
];
