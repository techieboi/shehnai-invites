const invitationDesigns = [
  {
    "slug": "ayodhya",
    "name": "Deepotsav",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Light",
    "action": "Light the ghats",
    "note": "Lamps illuminate the riverfront and temple before the names appear.",
    "cover": "../public/snapshot-media/0adaa3701559-1u7mivf.webp"
  },
  {
    "slug": "walk-ram-mandir",
    "name": "Ayodhya Dham",
    "occasion": "Wedding",
    "mode": "Walk-through",
    "motion": "Scroll",
    "action": "Climb the temple steps",
    "note": "The route moves from the illuminated steps through the arches to the blessing.",
    "cover": "../public/snapshot-media/775dca6c6a04-1j850k6.webp",
    "video": "../public/snapshot-media/712e24bc0aef-walk-ram-mandir.mp4"
  },
  {
    "slug": "walk-shiv-vivah",
    "name": "Shiv Vivah",
    "occasion": "Wedding",
    "mode": "Film",
    "motion": "Play",
    "action": "Play the wedding film",
    "note": "A timed Kailash wedding story follows the rites from lagan to vidaai.",
    "cover": "../public/snapshot-media/1f3f43b4992b-walk-shiv-vivah-poster-v3.jpg"
  },
  {
    "slug": "resham",
    "name": "Resham",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Part",
    "action": "Touch the embroidered rosette",
    "note": "White threadwork parts to reveal a jasmine swing in an embroidered garden.",
    "cover": "../public/snapshot-media/9c5898e901e9-1405osc.webp"
  },
  {
    "slug": "makhmal",
    "name": "Makhmal",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Part",
    "action": "Touch the mirrors",
    "note": "Rose velvet and gold embroidery divide to uncover a pearl swing.",
    "cover": "../public/snapshot-media/fd5dda8991dc-bgl8a3.webp"
  },
  {
    "slug": "sangamarmar",
    "name": "Sangamarmar",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Bloom",
    "action": "Press the inlaid lotus",
    "note": "The marble opens from the center onto a pavilion and lotus pool.",
    "cover": "../public/snapshot-media/47eeb5962406-wjrd50.webp"
  },
  {
    "slug": "nilambar",
    "name": "Nilambar",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Part",
    "action": "Turn the brass lock",
    "note": "Blue doors open onto a rooftop above Jodhpur.",
    "cover": "../public/snapshot-media/591f80ba06a4-kdeihi.webp"
  },
  {
    "slug": "jharokha",
    "name": "Jharokha",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Part",
    "action": "Open the haveli doors",
    "note": "The entrance opens onto a lakeside terrace at dusk.",
    "cover": "../public/snapshot-media/be889fdd1d40-120q7u0.webp",
    "sample": "aanya-rohan-wedding.html"
  },
  {
    "slug": "ivory",
    "name": "Ivory",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Break the wax seal",
    "note": "An embossed envelope opens onto a pale garden and embroidered arch.",
    "cover": "../public/snapshot-media/475f16dcceeb-8499if.webp",
    "sample": "tara-dev-save-the-date.html"
  },
  {
    "slug": "kahani",
    "name": "Kahani",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Ring the bell",
    "note": "A bell starts a storybook opening.",
    "cover": "../public/snapshot-media/8fc4e7e77938-1pcgmr2.webp"
  },
  {
    "slug": "ghar",
    "name": "Ghar",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Open the pop-up house",
    "note": "The paper house turns wedding functions into separate rooms.",
    "cover": "../public/snapshot-media/a2d23e88d27e-v1pv8.webp"
  },
  {
    "slug": "kaagaz",
    "name": "Kaagaz",
    "occasion": "Wedding",
    "mode": "Walk-through",
    "motion": "Scroll",
    "action": "Walk through the paper wedding",
    "note": "Scroll through a sequence of miniature paper settings.",
    "cover": "../public/snapshot-media/0624467e83c9-1tx3mcv.webp"
  },
  {
    "slug": "sheesh-mahal",
    "name": "Sheesh Mahal",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Light",
    "action": "Light the lamp",
    "note": "The illumination spreads into the mirrored hall.",
    "cover": "../public/snapshot-media/fdd2f2057ddd-mfnfcw.webp"
  },
  {
    "slug": "roshni",
    "name": "Roshni",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Light",
    "action": "Touch the lattice",
    "note": "A lantern lights behind the jaali.",
    "cover": "../public/snapshot-media/54aefdfe2be8-37elk9.webp"
  },
  {
    "slug": "kamal",
    "name": "Kamal",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Bloom",
    "action": "Touch the water",
    "note": "A flower boat moves across the lotus pool.",
    "cover": "../public/snapshot-media/0b6402fd805d-yjh02s.webp"
  },
  {
    "slug": "temple",
    "name": "Temple",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Light",
    "action": "Light the brass lamp",
    "note": "The lamp reveals the temple setting and gold-on-ivory invitation.",
    "cover": "../public/snapshot-media/46481f66bf95-1x3mpjh.webp"
  },
  {
    "slug": "jharokha-film",
    "name": "Jharokha Film",
    "occasion": "Wedding",
    "mode": "Film",
    "motion": "Play",
    "action": "Open the doors and walk in",
    "note": "The doorway is the start of a cinematic approach.",
    "cover": "../public/snapshot-media/866ab38b9a4c-1qp7gef.webp"
  },
  {
    "slug": "ivory-film",
    "name": "Ivory Film",
    "occasion": "Wedding",
    "mode": "Film",
    "motion": "Play",
    "action": "Break the seal to begin",
    "note": "The envelope opens as a timed film.",
    "cover": "../public/snapshot-media/0f6eecfccfc6-u5dg16.webp"
  },
  {
    "slug": "zardozi",
    "name": "Zardozi",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Break the seal",
    "note": "A sealed cover opens to a textile-led invitation.",
    "cover": "../public/snapshot-media/ca4799a0af96-15a84w7.webp"
  },
  {
    "slug": "moti",
    "name": "Moti",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Touch the pearls",
    "note": "A pearl-trimmed presentation box opens.",
    "cover": "../public/snapshot-media/85c5338ee490-1b0nhcr.webp"
  },
  {
    "slug": "noor",
    "name": "Noor",
    "occasion": "Nikah",
    "mode": "Tap",
    "motion": "Light",
    "action": "Touch the jaali",
    "note": "The lattice lantern reveal leads into the nikah invitation.",
    "cover": "../public/snapshot-media/03bb8ccedfb4-1xiqf0i.webp"
  },
  {
    "slug": "mehtab",
    "name": "Mehtab",
    "occasion": "Nikah",
    "mode": "Tap",
    "motion": "Part",
    "action": "Open the doors",
    "note": "The entry reveals a moonlit wedding setting.",
    "cover": "../public/snapshot-media/198bc28c779f-jy61u1.webp"
  },
  {
    "slug": "anand-karaj",
    "name": "Anand Karaj",
    "occasion": "Anand Karaj",
    "mode": "Tap",
    "motion": "Light",
    "action": "Touch the kalire",
    "note": "The ornaments cue the Golden Temple illumination.",
    "cover": "../public/snapshot-media/5d9985002be0-15lihjq.webp"
  },
  {
    "slug": "paithani",
    "name": "Paithani",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Part",
    "action": "Lower the antarpat",
    "note": "The ceremonial divider drops to reveal the names.",
    "cover": "../public/snapshot-media/6b8f05cc6c11-jgu30.webp"
  },
  {
    "slug": "muga",
    "name": "Muga",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Touch the xorai",
    "note": "The lid lifts against a sunrise setting.",
    "cover": "../public/snapshot-media/117f8733d6d9-1hceklm.webp"
  },
  {
    "slug": "talambralu",
    "name": "Talambralu",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Scatter",
    "action": "Scatter the turmeric rice",
    "note": "A falling rice effect leads into the Telugu wedding invitation.",
    "cover": "../public/snapshot-media/f8f2e4084bad-1oxt3g5.webp"
  },
  {
    "slug": "kohbar",
    "name": "Kohbar",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Draw",
    "action": "Reveal the Kohbar painting",
    "note": "The Mithila illustration is traced into view.",
    "cover": "../public/snapshot-media/9d8e5d50ee15-i2purv.webp"
  },
  {
    "slug": "rangeelo",
    "name": "Rangeelo",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Unroll the cloth",
    "note": "The invitation is revealed as a colorful textile unfurls.",
    "cover": "../public/snapshot-media/e6442eb8389a-11skxd9.webp"
  },
  {
    "slug": "mithai",
    "name": "Mithai",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Open the mithai box",
    "note": "The sweets box lid becomes the opening flap.",
    "cover": "../public/snapshot-media/80148859c6a3-bvsmvw.webp"
  },
  {
    "slug": "kanjivaram",
    "name": "Kanjivaram",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Part",
    "action": "Touch the jasmine",
    "note": "The silk opens from an accent of jasmine.",
    "cover": "../public/snapshot-media/2163f265fad8-fex3ea.webp"
  },
  {
    "slug": "phulkari",
    "name": "Phulkari",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Part",
    "action": "Untie the parandi",
    "note": "Unfastening the braid opens onto the embroidery.",
    "cover": "../public/snapshot-media/f1ae67270233-1bka99g.webp"
  },
  {
    "slug": "pichwai",
    "name": "Pichwai",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Bloom",
    "action": "Open the lotus",
    "note": "The bud blooms into an illustrated pond and wedding welcome.",
    "cover": "../public/snapshot-media/8e5a8cd7c931-11efrod.webp",
    "sample": "meera-arjun-engagement.html"
  },
  {
    "slug": "mehfil",
    "name": "Mehfil",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Light",
    "action": "Light up the hall",
    "note": "The hall illumination is the invitation’s reveal.",
    "cover": "../public/snapshot-media/581a8a5c33b0-1iccsoh.webp"
  },
  {
    "slug": "parda",
    "name": "Parda",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Part",
    "action": "Part the curtains",
    "note": "The stage opens behind velvet curtains and a chandelier.",
    "cover": "../public/snapshot-media/4d1ef4d6b1be-173kpdm.webp"
  },
  {
    "slug": "safar",
    "name": "Safar",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Open the airmail envelope",
    "note": "The letter leads to a journey between family cities.",
    "cover": "../public/snapshot-media/70c5a5febe7b-1tcsh57.webp"
  },
  {
    "slug": "shubho-drishti",
    "name": "Shubho Drishti",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Part",
    "action": "Part the paan leaves",
    "note": "The leaves move apart in a Bengali wedding reveal.",
    "cover": "../public/snapshot-media/ea0d104fdf51-7703it.webp"
  },
  {
    "slug": "gulabi-mahal",
    "name": "Gulabi Mahal",
    "occasion": "Wedding",
    "mode": "Tap",
    "motion": "Light",
    "action": "Light the palace scene",
    "note": "The illumination introduces the signature palace-themed card.",
    "cover": "../public/snapshot-media/e025d4c3aeca-z0d3bw.webp"
  },
  {
    "slug": "walk-haveli",
    "name": "The haveli walk",
    "occasion": "Wedding",
    "mode": "Walk-through",
    "motion": "Scroll",
    "action": "Walk through the haveli",
    "note": "Move from the entrance into a courtyard and function rooms.",
    "cover": "../public/snapshot-media/b7528a383096-11e0kwj.webp",
    "video": "../public/snapshot-media/97458bb42da9-walk-haveli.mp4"
  },
  {
    "slug": "walk-jheel-mahal",
    "name": "Jheel Mahal",
    "occasion": "Wedding",
    "mode": "Walk-through",
    "motion": "Scroll",
    "action": "Cross the lake",
    "note": "The approach takes guests from the water to the palace.",
    "cover": "../public/snapshot-media/45eaec31112b-19bxfva.webp",
    "video": "../public/snapshot-media/2ffb7d9316d2-walk-jheel-mahal.mp4"
  },
  {
    "slug": "walk-mandapam",
    "name": "Mandapam",
    "occasion": "Wedding",
    "mode": "Walk-through",
    "motion": "Scroll",
    "action": "Walk to the mandapam",
    "note": "The route crosses a kolam and a lamp-lined corridor at sunrise.",
    "cover": "../public/snapshot-media/36a7c7f7ad6f-101ggo1.webp",
    "video": "../public/snapshot-media/3e67a662f536-walk-mandapam.mp4"
  },
  {
    "slug": "walk-gulabi-gali",
    "name": "Gulabi Gali",
    "occasion": "Wedding",
    "mode": "Walk-through",
    "motion": "Scroll",
    "action": "Walk down the pink lane",
    "note": "Invitation details appear along a golden-hour street.",
    "cover": "../public/snapshot-media/837adeef1678-yr1w5e.webp",
    "video": "../public/snapshot-media/967b0454bf4b-walk-gulabi-gali.mp4"
  },
  {
    "slug": "walk-saat-rang",
    "name": "Saat Rang",
    "occasion": "Wedding",
    "mode": "Walk-through",
    "motion": "Scroll",
    "action": "Walk through the wedding scenes",
    "note": "The visual story progresses through a sequence of colorful settings.",
    "cover": "../public/snapshot-media/176902c24fca-17wcnu6.webp",
    "video": "../public/snapshot-media/a38bb6914bae-walk-saat-rang.mp4"
  },
  {
    "slug": "walk-shalimar",
    "name": "Shalimar",
    "occasion": "Nikah",
    "mode": "Walk-through",
    "motion": "Scroll",
    "action": "Walk through the garden",
    "note": "The garden route unfolds as the guest moves through the invitation.",
    "cover": "../public/snapshot-media/2674e2efecf3-jegd51.webp",
    "video": "../public/snapshot-media/e00905c8ba04-walk-shalimar.mp4"
  },
  {
    "slug": "walk-pehla-nimantran",
    "name": "Pehla Nimantran",
    "occasion": "Wedding",
    "mode": "Film",
    "motion": "Play",
    "action": "Play the invitation film",
    "note": "The announcement plays as a timed visual story.",
    "cover": "../public/snapshot-media/e4e26ba1919b-walk-pehla-nimantran-poster-v3.jpg",
    "video": "../public/snapshot-media/136811acccc0-walk-pehla-nimantran.mp4"
  },
  {
    "slug": "walk-kankotri",
    "name": "Kankotri Film",
    "occasion": "Wedding",
    "mode": "Film",
    "motion": "Play",
    "action": "Play the Kankotri film",
    "note": "The Gujarati invitation is presented as a timed sequence.",
    "cover": "../public/snapshot-media/86f9dc994d8c-walk-kankotri-poster-v2.jpg",
    "video": "../public/snapshot-media/f9899ef0fd54-walk-kankotri.mp4"
  },
  {
    "slug": "walk-sakura",
    "name": "Cherry Blossoms",
    "occasion": "Wedding",
    "mode": "Film",
    "motion": "Play",
    "action": "Play Cherry Blossoms",
    "note": "A blossom-led film introduces the invitation.",
    "cover": "../public/snapshot-media/ec9edcf427d3-walk-sakura-poster-v2.jpg",
    "video": "../public/snapshot-media/532de8c179e6-walk-sakura.mp4"
  },
  {
    "slug": "photobooth",
    "name": "Photobooth",
    "occasion": "Save the date",
    "mode": "Tap",
    "motion": "Print",
    "action": "Print the photo strip",
    "note": "A camera flash precedes the strip and the date.",
    "cover": "../public/snapshot-media/0254188a48e9-1emuit0.webp"
  },
  {
    "slug": "antenna",
    "name": "Antenna",
    "occasion": "Save the date",
    "mode": "Tap",
    "motion": "Signal",
    "action": "Switch on the television",
    "note": "Retro broadcast segments deliver the announcement.",
    "cover": "../public/snapshot-media/8d41716c48ff-cidxap.webp"
  },
  {
    "slug": "coming-soon",
    "name": "Coming Soon",
    "occasion": "Save the date",
    "mode": "Film",
    "motion": "Play",
    "action": "Play the trailer",
    "note": "The announcement is paced like a trailer and ends on the date.",
    "cover": "../public/snapshot-media/75d2f65410a1-1hjcu27.webp"
  },
  {
    "slug": "do-dhaage",
    "name": "Do Dhaage",
    "occasion": "Save the date",
    "mode": "Tap",
    "motion": "Tie",
    "action": "Tie the red threads",
    "note": "Two family timelines join at a knot.",
    "cover": "../public/snapshot-media/8781cf166d1e-14ushek.webp"
  },
  {
    "slug": "hum-dono",
    "name": "Hum Dono",
    "occasion": "Save the date",
    "mode": "Tap",
    "motion": "Unfold",
    "action": "Open the scrapbook",
    "note": "An envelope reveals a couple’s scrapbook page.",
    "cover": "../public/snapshot-media/c70ddd3dd522-1un8ag7.webp"
  },
  {
    "slug": "trunk-call",
    "name": "Trunk Call",
    "occasion": "Save the date",
    "mode": "Tap",
    "motion": "Signal",
    "action": "Pick up the phone",
    "note": "A voice message and transcript carry the announcement in Saath’s reference.",
    "cover": "../public/snapshot-media/dccd039b7778-gqhmg1.webp"
  },
  {
    "slug": "akhbaar",
    "name": "Akhbaar",
    "occasion": "Engagement",
    "mode": "Tap",
    "motion": "Print",
    "action": "Reveal the newspaper",
    "note": "The engagement is the front-page announcement.",
    "cover": "../public/snapshot-media/9cc9ad83f6c9-djdh7w.webp"
  },
  {
    "slug": "genda",
    "name": "Genda",
    "occasion": "Haldi & Mehndi",
    "mode": "Tap",
    "motion": "Part",
    "action": "Part the marigolds",
    "note": "The flower strings give way to a haldi or mehndi card.",
    "cover": "../public/snapshot-media/801138db1cb1-1t7wfs3.webp"
  },
  {
    "slug": "ram-darbar",
    "name": "Ram Darbar",
    "occasion": "Wedding",
    "mode": "Card",
    "motion": "Unfold",
    "action": "View the printed card",
    "note": "The card places the Ram Darbar blessing over the wedding invitation.",
    "cover": "../public/snapshot-media/7f6767c4b5a2-1htiiyq.webp"
  }
];
