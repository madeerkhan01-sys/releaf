# ReLeaf

Website for ReLeaf, handmade stationery from recycled paper, Islamabad and Rawalpindi.

- `index.html`: the story, the shop and the company gifts form
- `admin.html`: team dashboard for orders, products, enquiries and paper collected
- `pitch/`: investor pitch

Plain HTML, CSS and JavaScript with no build step. Open it with any static server, for example `python3 -m http.server`.

## Settings

`js/config.js` holds the WhatsApp number that orders are sent to and the dashboard passcode.
Starting products and prices are in `js/store.js`.

## How orders work

Checkout prepares the order as a WhatsApp message. In the dashboard, open Orders and choose
"Add order from message" to paste it in. Dashboard data is stored in the browser it is used in;
Settings has a backup and restore option.
