# Midnight Post

An original, fictional wedding website preview for Shehnai Invites at `/wedding-sample/midnight-post/`.

## Concept

A moonlit Jaipur post office delivers Mira and Kabir's invitation as a sequence of tactile letters, photos, date cards, and a silver scratch card. The entire experience stays in a phone-width canvas, including on desktop. The names, date, and locations are illustrative. The RSVP is a local demo and does not send guest information.

## Interactions

- Full-screen touch opening: tap the wax seal to unfold four embossed paper flaps and reveal the invitation beneath; a skip link is available
- The Start chapter and footer return link rewind the folds, reseal the envelope, and restart the invitation
- Scroll progress and section reveals, with reduced-motion support
- Subtle five-chapter navigation dock after the cover, with the current chapter marked as guests scroll
- Responsive editorial photo collage with a lightbox
- Pointer-enabled scratch card with a keyboard-accessible reveal button
- Downloadable `.ics` save-the-date
- Demo RSVP feedback
- Social share title, description, and image metadata for the configured Netlify host

The opening sequence takes direct inspiration from the local [Ivory theme](../recreations/ivory.html), particularly its full-screen flap construction and timed handoff. The scroll reveal and collage motion are inspired by the [21st.dev Scroll Reveal](https://mcp.21st.dev/%40cnippet-dev/components/scroll-reveal-2) and [Masonry Grid with Scroll Animation](https://dev.21st.dev/%40ravikatiyar162/components/masonry-grid-with-scroll-animation) interaction patterns.

## Original assets

The six WebP assets in `assets/` were created with the built-in image generation tool for this page and optimized locally. Prompts:

1. `midnight-post-office.webp`: cinematic moonlit Jaipur post office still life, indigo desk, handmade letters and crimson ribbon, brass stamps, jasmine, no lettering.
2. `rooftop.webp`: candid fictional Indian couple on a Jaipur rooftop at blue hour, red sari and ivory kurta, analog editorial photography.
3. `flower-market.webp`: same fictional couple walking through a Jaipur flower market at dusk, marigolds and lanterns, analog editorial photography.
4. `envelope-closed.webp`: a new indigo embossed envelope painting, generated using Ivory's closed artwork as a composition reference.
5. `envelope-open.webp`: a matching open painting with an ivory paper panel for live typography.
6. `wax-seal.webp`: transparent oxblood wax seal, generated from Ivory's seal as a material reference; initials are live HTML text.

To turn this preview into a live couple's website, replace the sample copy and images, date and venue details, calendar event, and connect the RSVP form to the intended guest workflow.

## Client review and sharing

Open `index.html` directly or serve `public/` locally and visit `/wedding-sample/midnight-post/`. The footer links to the Shehnai Invites Instagram page used elsewhere in this project. The RSVP remains a visible, no-send demo and the event venues are explicitly illustrative.

The Open Graph image URL is prepared for the Netlify host configured in this repository. Publish the current `public/` folder before sharing a public campaign URL; then verify the share card against the deployed address.
