# Laundry web app: feature checklist

Feature list taken from a review of swashlaundrysoftware.com (home, features, multi-store, hotel linen, hospital linen and startup pages), used only as a checklist. All design, copy and code here are our own.

Legend: [x] built in this preview · [~] built as a demo, needs a live integration · [ ] to do

## Customer-facing website (SEO)
- [x] Modern, artistic homepage with booking CTA, WhatsApp button on every page
- [x] Service pages (6), price list, area landing pages (Malad, Kandivali, Goregaon)
- [x] Book a free pickup form (date, slot, services, pincode check)
- [x] Pincode coverage check
- [x] Live order tracking page
- [x] For business page (hotels, hospitals, salons, offices)
- [x] FAQs, about, contact, privacy, custom 404
- [x] Technical SEO: titles, descriptions, canonicals, Open Graph, sitemap.xml, robots.txt, web manifest
- [x] Schema markup: DryCleaningOrLaundry, Service, OfferCatalog, FAQPage, BreadcrumbList
- [x] Static pre-rendered HTML for every marketing page (fast, crawlable)
- [ ] Blog
- [ ] Real photos, Google reviews widget, embedded map
- [ ] GA4, Search Console, conversion tracking

## Online order booking and customer app
- [x] Request pickup from home
- [x] Customer app: sign in, active orders with progress, order history, invoices
- [x] Payment history, pay dues online (simulated)
- [x] Order status notifications inbox
- [x] Wallet, loyalty points, referral code
- [~] OTP sign-in (demo picks a sample customer)
- [ ] Installable branded Android/iOS app (PWA manifest is in place; store apps later)

## Billing, POS and invoices
- [x] POS for walk-in, pickup and business orders
- [x] Garment picker, multiple services per garment, qty, editable rate, notes per item
- [x] Express charge, discount, due date, advance payment (UPI, cash, card, wallet)
- [x] GST tax invoice (CGST + SGST, SAC, GSTIN, amount in words) with logo
- [x] Proforma / estimate
- [x] Tag printing, one tag per piece (50 x 25 mm labels)
- [~] Payment gateway (button simulates; connect Razorpay/PhonePe)
- [ ] Thermal receipt printer format, barcode/QR on tags

## Orders, workshop and tracking
- [x] Order list with search by order, tag, name or mobile
- [x] Full status flow: pickup requested → picked up → received → washing → drying → ironing → quality check → ready → out for delivery → delivered
- [x] Workshop module: kanban by stage, scan/type tag to move to next stage, late orders flagged
- [x] Status history with timestamps

## Pickup and delivery, rider app
- [x] Assign pickups and deliveries to riders from admin
- [x] Rider app: assigned list, accept or reject, navigate, call, count pieces, mark picked up
- [x] Rider collects payment at the door, marks delivered
- [x] Rider expense entries (fuel, parking)
- [ ] Live rider location, route optimisation

## CRM and WhatsApp
- [x] Customer list, segments (top spenders, inactive 30 days, with dues, business)
- [x] Customer profile, tags, price list, statement of account (copy as CSV)
- [~] WhatsApp notifications on order received, ready, out for delivery, delivered, invoice, pickup confirmed (editable templates; opens WhatsApp with text; automatic sending needs WhatsApp Business API)
- [x] Marketing campaigns to segments, message log
- [ ] SMS/email channel, automated win-back schedules

## Pricing and services
- [x] Multiple price lists: B2C, B2B, by region; editable rate grid
- [x] Multiple services (wash and fold, wash and iron, dry cleaning, steam ironing, shoe and bag care, home linen)

## Money and reports
- [x] Analytical dashboard: month sales, collections, expenses, profit, dues, 14-day and 6-month charts
- [x] Expense management by category and store
- [x] Reports: invoice history, payment history, payments by mode, outstanding dues, GST summary, service mix, store comparison, CSV copy

## Multi-store and franchise
- [x] Store switcher across every admin screen
- [x] Per-store sales, collections, expenses, net; add stores and franchises
- [x] Riders per store
- [ ] Role-based staff logins and permissions per store

## Hotel and hospital linen (B2B)
- [x] Business clients with par levels per item
- [x] Batch in/out counts, linen still with us, shortage notes
- [ ] RFID, monthly B2B consolidated invoice, hygiene audit log

## Platform (for launch)
- [ ] Cloud database and real auth (today the demo saves in the browser)
- [ ] Offline mode for the counter
- [ ] Data backup and export
- [ ] Hosting and domain
