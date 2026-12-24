# Shiva Parvathi Ayurveda Centre - Website Version 2.0

A responsive static storefront built with HTML, CSS and vanilla JavaScript.

## What's included
- Premium emerald and antique-gold visual identity.
- Launch countdown and ribbon-cutting interaction (1-2 January 2027 only).
- Full catalogue extracted from the supplied product list: **530 entries across 15 sections**.
- Search by product name/code, category filters, sorting and load-more pagination.
- Square 5:5 product-image slots.
- Add-to-cart, quantity controls, cart subtotal and local browser cart persistence.
- Individual Buy Now and cart checkout open a prepared WhatsApp message.
- UPI ID displayed and included in the order message; UPI deep link can open a compatible mobile payment app.
- Local quick-help FAQ assistant for common shop questions.

## Run locally
1. Open this folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

Keep `index.html`, `style.css`, `script.js` and `products.js` together in the same folder.

## Add your product pictures
Every product has a square image frame (1:1 ratio). Copy each product image into the `images` folder and name it exactly as shown in `product-image-index.csv`.

Example: for product ID `wellness-product-109`, use:
`images/wellness-product-109.jpg`

Supported: JPG, JPEG, PNG or WebP. If you use another extension, update the matching `image` field in `products.js`.

The CSV file maps every product to its expected image filename. Product codes may repeat between different sections, so use the full Product ID filename rather than only the code.

## Catalogue and price handling
- Product names, product codes, DP, SP and RSP were extracted from the uploaded 23-page PDF.
- The website shows **DP as the listed rupee price** and keeps SP/RSP as separate source values, without adding a rupee symbol to them.
- The household-cleaning table in the supplied PDF does not show a visible category heading; this website labels that group **Home Care** based on the product names.
- The uploaded file metadata indicates creation on 12 January 2026. Confirm current prices, stock and product names with the business before publishing or accepting payment.

## Order and payment flow
- **Buy Now:** sends one product and its listed DP to WhatsApp.
- **Add to Cart:** stores selected products in the visitor's browser (`localStorage`).
- **Checkout on WhatsApp:** sends the full list and subtotal to `+91 79815 02710`, including UPI ID `7981502710-2@ybl`.
- **Open UPI App:** uses a standard `upi://pay` deep link with the current product subtotal. Shipping charges are not included.

The page does not receive, store or verify payments. Confirm stock, final amount and delivery charges on WhatsApp before the customer pays. After payment, request the UPI transaction reference on WhatsApp. The static website does not include automatic order notifications, inventory syncing, payment verification, customer logins or an admin backend.

## Quick Help assistant
The on-page assistant answers a small set of common questions about catalogue search, ordering, shipping, UPI and the business. It is a local FAQ assistant, not a connected generative-AI model. A true AI assistant needs a secure server-side API integration; never place a private AI API key in front-end JavaScript.

## Business information currently shown
- Business: Shiva Parvathi Ayurveda Centre
- Proprietor: Shivarth Dronachary
- Phone / WhatsApp: 7981502710
- UPI ID: 7981502710-2@ybl
- Address: CBN Colony, Nizamabad, Telangana - 503001
- FSSAI: 23626026001447
- Association: independent business associated with AWPL

