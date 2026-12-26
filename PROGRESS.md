# Progress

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
- Keepsakes in the Sanctuary for each finished world: mountain lantern, seashell, wedding arch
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
- 3D versions of the forest and Mumbai (the original versions are playable)
- Kootus Café and Starbound Realm (portals are locked)
- Day and night in the home world

## Files
`sim.js` rules, `scene.js` artwork, `goa.js` the Goa world, `wedding.js` the Wedding world, `home.js` rules of the shared home, `nest.js` its artwork, `homeui.js` its screens, `post.js` the sealed post office, `app.js` controls, screens and online play, `sound.js` audio, `relay.js` backup route, `save.js` saved progress, `album.js` pictures, `classic.html` with `game.js`, `art.js`, `ui.js` the original levels.
To replace a character model, change `makeChar` and `poseChar` in `scene.js`.
