# TravelEase – Travel & Tour Booking System

A modern, responsive front-end travel agency website built with pure HTML5, CSS3, and Vanilla JavaScript.

## Folder Structure

```
travel-tour-booking-system/
├── index.html          # Home page
├── about.html          # About page
├── services.html       # Tour Packages page
├── contact.html        # Booking / Contact page
├── css/
│   └── style.css       # All styles (external, no inline CSS)
├── js/
│   └── app.js          # All JavaScript features
├── images/             # (placeholder – images loaded via Unsplash URLs)
└── README.md
```

## Pages

| Page | Description |
|------|-------------|
| `index.html` | Home – Hero slider, stats, intro, featured destinations, packages, testimonials, CTA |
| `about.html` | About – Company story, mission/vision, target customers, services, strengths, team |
| `services.html` | Tour Packages – Searchable, filterable package cards |
| `contact.html` | Booking – Full booking form with validation and summary |

## JavaScript Features

1. **Sticky Header** – Transparent on hero, solid white on scroll
2. **Mobile Nav Toggle** – Hamburger menu for mobile
3. **Hero Slider** – Auto-playing with prev/next and dot indicators
4. **Destination Search** – Search by name/description across packages
5. **Category Filter** – Filter by Beach, Mountain, Historical, Adventure, Island
6. **Booking Form Validation** – Real-time and on-submit validation with error messages
7. **Booking Summary** – Shows submitted data in a styled summary card
8. **Modal Confirmation** – Popup after successful booking
9. **Newsletter Form** – Email subscription with modal feedback
10. **URL Pre-fill** – Clicking "Book Now" on a package auto-selects it in the form

## Design

- Color palette: Pink/Rose primary (`#e84393`), Navy (`#0d1b2a`), clean white/light grays
- Typography: Inter (body) + Playfair Display (headings)
- Layout: CSS Grid + Flexbox, fully responsive
- Images: High-quality photos via Unsplash CDN

## How to Run

Simply open `index.html` in any modern web browser. No build tools or server required.

## Browser Support

Chrome, Firefox, Safari, Edge (latest versions)
