// productMap.js
// Maps Ko-fi product names → Printify blueprint + variant IDs
//
// How to fill this in:
// 1. Upload your design PNGs to Printify (via their UI)
// 2. Run: curl -H "Authorization: Bearer YOUR_TOKEN" \
//           https://api.printify.com/v1/shops/YOUR_SHOP_ID/products.json
// 3. Copy blueprintId, printProviderId, and variant IDs for each size here
//
// Printify blueprint reference for common tshirts:
//   5 = Unisex Jersey Short Sleeve Tee (Bella+Canvas 3001) — recommended
//   12 = Men's Classic Tee
// Print providers vary by region — for Europe pick Latvia (99) or Netherlands

export const products = {
  "Ping me Dong": {
    blueprintId: "",
    printProviderId: "",
    variants: { S: "", M: "", L: "", XL: "", XXL: "" }
  },
  "Where is your desk?": {
    blueprintId: "",
    printProviderId: "",
    variants: { S: "", M: "", L: "", XL: "", XXL: "" }
  },
  "Bring me |": {
    blueprintId: "",
    printProviderId: "",
    variants: { S: "", M: "", L: "", XL: "", XXL: "" }
  },
  "tree -so \"me\"": {
    blueprintId: "",
    printProviderId: "",
    variants: { S: "", M: "", L: "", XL: "", XXL: "" }
  },
  "Mr ✓": {
    blueprintId: "",
    printProviderId: "",
    variants: { S: "", M: "", L: "", XL: "", XXL: "" }
  },
  "u/sheet/head": {
    blueprintId: "",
    printProviderId: "",
    variants: { S: "", M: "", L: "", XL: "", XXL: "" }
  },
  "Fingermando": {
    blueprintId: "",
    printProviderId: "",
    variants: { S: "", M: "", L: "", XL: "", XXL: "" }
  },
  "Young Potatos": {
    blueprintId: "",
    printProviderId: "",
    variants: { S: "", M: "", L: "", XL: "", XXL: "" }
  },
  "Potato Daddy": {
    blueprintId: "",
    printProviderId: "",
    variants: { S: "", M: "", L: "", XL: "", XXL: "" }
  }
}
