# Progress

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
Automated rules (no browser): `node test3d.js`, `node testsave.js`.
Automated Chromium, software graphics, desktop computer:
- Himachal and Goa from start to finish by taps; flying, fishing, swimming, map; all five original levels open
- Camera, album after reload, saving a picture, settings, missing world file, lost graphics, damaged save, eight world changes without memory growth
- Two browsers on one computer, direct route and a local stand-in for the backup relay with added delay: join, third player, refresh on either side, broken messages, hands both ways, dancing, travel, leaving, Goa and fishing together

## Not tested
- Real Android phones and iPhones with this version: frame rate, heat, touch feel, saving and sharing pictures
- Two real phones on two real internet connections
- The public relay services themselves with this version (HiveMQ is new here)

## Not built yet
- 3D versions of the forest, the wedding and Mumbai (the original versions are playable)
- Kootus Café and Starbound Realm (portals are locked)
- Letters, cabin decorating, anniversary event, weather and day/night in the home world

## Files
`sim.js` rules, `scene.js` artwork, `goa.js` the Goa world, `app.js` controls, screens and online play, `sound.js` audio, `relay.js` backup route, `save.js` saved progress, `album.js` pictures, `classic.html` with `game.js`, `art.js`, `ui.js` the original levels.
To replace a character model, change `makeChar` and `poseChar` in `scene.js`.
