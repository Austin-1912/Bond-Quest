# Progress

## Version 17: visual effects, step 7
- Warm colour finish: deeper, richer colours with gold in the lights and plum in the shadows; whites stay white. Worked into the last line of every material, so there is no second pass over the screen. Also in photos from the couple's camera. Settings, Visual effects has the switch.

## Version 16: visual effects, step 6
- Light through leaves and snow: leaves, grass and flowers glow in their own colour when the sun is behind them, and Himachal's snow carries light into its shaded side. Worked out from the sunlight that is there already; no extra drawing. Strongest in the Sanctuary, Goa and the wedding, faint in the moonlit forest. Settings, Visual effects has the switch.

## Version 15: visual effects, step 5
- Soft sun shadows in Balanced and High: crisp where they start, softer with distance. Only the two characters and large things cast them. The shadow area moves in whole steps, so edges stay still while walking. Performance has none, as before. Settings, Visual effects has the switch; off removes sun shadows and is the biggest single saving.

## Version 14: the first three effects made lighter, and step 4, particles
- Lighter: the sky is drawn last, so only the visible part is painted; below High the sky's light leans the existing light instead of being worked out per pixel; the ground does one texture lookup per pixel instead of two; contact shadows reach 36 m instead of 52 m.
- Particles: snowflakes in Himachal, tumbling petals at the wedding, splashes in Mumbai's rain, fireflies in the forest that circle you while you hold hands. One draw per world, moved by the graphics chip. Settings, Visual effects has the switch.

## Version 13: visual effects, step 3
- World skies: a painted sky with its own time of day for each world (Himachal alpine morning with an aurora once the fire is lit, Goa midday to golden sunset, wedding rose gold, Mumbai blue dusk, forest teal night; the Sanctuary keeps its seasons). Thin clouds and horizon haze.
- The sky lights the scene through a light probe worked out from the painting, in place of the old two-colour light. No image is downloaded and nothing extra is drawn. Settings, Visual effects has the switch.

## Version 12: visual effects, step 2
- Natural ground: grass that varies, pebbles and ragged edges on paths, ripples in Goa's sand, drifts and glints in Himachal's snow, rock that is less flat. Two 256 pixel tiles are made once in code. No extra drawing. Settings, Visual effects has the switch; off gives back the earlier ground shader.
- Mumbai keeps its own ground (paving, wet road, puddles).

## Version 11: visual effects, step 1
- Soft contact shadows (light ambient occlusion) under both characters, their boots, benches, trees, rocks, lamps, walls, furniture, keepsakes and the pet, in all six worlds. No extra pass over the scene. Settings, Visual effects has the switch.
- The Sanctuary courtyard paving was drawn 13 cm above where you stand. It is level with your feet now.

## Version 10: Moonlit Forest in 3D
- A moonlit valley: old trees with little lit doors, glowing flowers and mushrooms, fireflies, a wading stream with a wooden bridge, a ravine with two waterfalls, a lake with an island, two hidden clearings.
- Hidden Pathway: at each of three forks Saili's moonlight shows silver footprints that only she can see, and only Austin can wake the flower that opens the trail.
- Two Bridges: Austin's sun bloom holds the bridge that Saili needs, and Saili's moonstone holds the one that Austin needs.
- Sun and Moon Crystals: two lenses sweep over three crystals. Both lights must reach the same crystal.
- Ending: the old tree lights up when you stand under it hand in hand. Memory "Where Our Adventure Began", 16 hearts, bouncing mushrooms and a glowing flower in the Sanctuary.
- Four versions of the puzzles, saved between visits. The original side-scrolling forest still opens from the same portal.

## Version 9: Mumbai Meri Jaan in 3D
- A rainy evening in one compact town: railway station with a local train, a street with a downpour, a food lane, a cafe front, Marine Drive, a viewpoint pier and the bay with its city.
- Weather: clear evening, downpour, gentle rain, rain stopping. Streets get wet and mirror the nearest lamps. Rain is moved by the graphics chip.
- Shared Umbrella: Austin finds the handle, Saili the canopy. The street only opens to the two of you together.
- Street-Food Adventure: each card shows half of the order, and the reader cannot fetch it. Then both cook at the counter.
- City Lights: three pairs of switches, from the far ends of Marine Drive to the middle.
- Ending on the sea wall, the memory "Mumbai After Dark", 16 hearts, and a waterfront lamp in the Sanctuary.
- Himachal: walking slowly off the ice no longer leaves you stuck at the edge of the lake island. Stone steps lead up on both sides.
- The original side-scrolling Mumbai level still opens from the same portal.

## Version 8: bug fixes after the second play test
- Legs stay joined to the body when running, flying and swimming, and kick in the water. The body now leans from the hips.
- Held hands stay together while swimming, on slopes and on ledges.
- Landing on a rock, or bumping your head under a bridge, jetty or roof, no longer throws you sideways.
- Being wedged on a steep slope no longer builds up speed and launches you. After a moment you can jump out.
- Pressing Sit while still pushing the stick keeps you seated.
- The partner's name tag no longer freezes after leaving the Sanctuary or Goa.
- You arrive in each world facing forward, and the camera stays out of portals and pillars.
- Buttons no longer show through the action wheel. Settings rows no longer overlap. Unticked boxes look unticked.
- Snow and petals shrink near the camera and stay out of the cabin.

## Version 7: Our home
- Farm: nine beds, 12 crops that grow in real time (15 minutes to a day), watering speeds them up, nothing ever withers
- Kitchen in the cabin: 15 recipes found by trying ingredients, three gentle steps, cooked in turns when both are online
- Love mailbox: letters with flowers or meals, read receipts
- Pet: kitten, puppy, bunny, fox cub or red panda; feed, fetch, cuddle; always happy
- Daily surprise: a heart, a magical seed or one of 20 treasures, same place on both phones
- Decorating: 22 pieces of furniture, 16 places, string lights, cabin roofs
- Journal: moments, pictures, meals, letters, fish, finds
- Seasons: six looks that follow the calendar, plus birthday and anniversary looks on days you enter
- Fish go to the pantry and to one shared fish journal
- One home on two phones: linked by consent on both, combined without losing anything, kept in step while apart
- No streaks, no penalties

## Version 6: The Wedding Mystery in 3D
- New world: palace garden at dusk with a gate, courtyard and rangoli, stage and mandap, lantern walk, lotus pond with a pavilion, terrace, 16 hearts
- Puzzle 1, Missing Decorations: each player's painting shows only them how to dress the other's flower stands
- Puzzle 2, Lantern Pathway: gold and lavender lanterns lit in turns raise a path of lotus leaves
- Puzzle 3, Hidden Keepsake: four notes, two for each player, leave exactly one of nine gifts; both must choose it
- Ending under the arch: lights, petals, music, sky lanterns, Dance and Picture buttons, memory "A Celebration of Us"
- Four versions of the puzzles, chosen at random; progress is saved between visits
- Keepsakes in the Sanctuary for each finished world: mountain lantern, seashell, wedding arch, waterfront lamp
- Fixed: travelling was blocked while dancing
- Both phones need this version to play together

## Version 5: reliability, saves, camera
- Room survives a refresh on either phone. The host returns to the same world, with puzzles as they were, and the guest rejoins by itself
- Reconnects for up to 10 minutes, with a Stop trying button; clear status dot; Connection details panel
- Switching apps tells the partner; closing the page is noticed at once; a second tab is refused
- Incoming messages are checked and limited; both phones must run the same version
- Fixed: small backward tugs while walking on the backup route; a possible freeze when a world change arrived during loading
- Saves: format 2 with upgrade, a previous copy, damaged saves set aside, two tabs combined, backups added instead of replacing
- Bond points: repeated emotes pay once per ten minutes, big rewards pay once
- Interaction wheel (hold hands, hug, high five, dance, sit together, flower, watch the sun, camera), each needs a yes
- Couple's camera with poses, and an album kept on the phone
- Performance, Balanced and High graphics, automatic reduction, 30 frame limit on very slow phones, Goa loaded only when needed, recovery when the phone drops the graphics
- Separate sliders for music, effects and nature sounds, mute everything, camera distance

## Works now
- Goa Getaway in 3D: beach, village, lighthouse, hidden cove, sea with a tide, three co-op puzzles, boat ride and sunset ending, 18 hearts, sea fishing
- Cloudfall Valley around the Sanctuary: a summit with a trail, two hills, a river, a lake with a jetty, a bridge, stepping stones, a windmill, five floating islets, 16 more hearts
- Unlimited gliding, four wing flaps, six rising winds, two wind roads, swimming, flying hand in hand
- Fishing with nine kinds of fish and a journal; map with both players, go to partner, arrow to partner
- Bond Sanctuary: courtyard and bond statue, cabin you can enter, pond and bridge, campfire, benches, lookout, memory garden, seven portals
- Austin (solar) and Saili (lunar): walk, run, jump, glide, sit, wave and other emotes, hug, high five, magic, joined hands
- Follow camera with free look, zoom, collision; phone joystick and keyboard/mouse
- Private rooms made by either player, invite link, third player refused, automatic reconnect, backup route
- Hand-holding with request, accept, decline, expiry, leader swap and release
- Himachal Hideaway in 3D: three co-op puzzles, one hidden area, 16 hearts, checkpoints, campfire ending, return portals
- All five original levels, alone or online, from the portals
- Bond level, memories, nicknames, colours, backup file, installable app, three graphics levels

## Changed after the first play test
- Portals no longer fade, the cabin has a ceiling, benches, logs, lamps, fires, pedestals and railings are solid
- Sit hand in hand, softer campfire and wind, fewer trees, less work per frame

## Tested
Automated rules (no browser): `node test3d.js`, `node testsave.js`, `node testhome.js` (includes 60 random histories on three phones combined in different orders).
Automated Chromium, software graphics, desktop computer:
- Himachal, Goa and the Wedding from start to finish by taps; flying, fishing, swimming, map; all five original levels open
- Camera, album after reload, saving a picture, settings, missing world file, lost graphics, damaged save, eight world changes without memory growth
- Two browsers on one computer, direct route and a local stand-in for the backup relay with added delay: join, third player, refresh on either side, broken messages, hands both ways, dancing, travel, leaving, Goa, the whole Wedding and fishing together

## Not tested
- Whether the real public relay services keep a sealed copy for days. Tested only with a local stand-in. Look at Our home > Shared with…: it says whether a service still held your copy
- Real Android phones and iPhones with this version: frame rate, heat, touch feel, saving and sharing pictures
- Two real phones on two real internet connections
- The public relay services themselves with this version (HiveMQ is new here)

## Not built yet
- Kootus Café and Starbound Realm (portals are locked)
- Day and night in the home world

## Files
`sim.js` rules, `scene.js` artwork, `goa.js` the Goa world, `wedding.js` the Wedding world, `mumbai.js` the Mumbai world, `forest.js` the Forest world, `fx.js` the visual effects with their switches, `home.js` rules of the shared home, `nest.js` its artwork, `homeui.js` its screens, `post.js` the sealed post office, `app.js` controls, screens and online play, `sound.js` audio, `relay.js` backup route, `save.js` saved progress, `album.js` pictures, `classic.html` with `game.js`, `art.js`, `ui.js` the original levels.
To replace a character model, change `makeChar` and `poseChar` in `scene.js`.
