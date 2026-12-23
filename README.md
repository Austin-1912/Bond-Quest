# Austin & Saili: The Bond Quest (first playable)

## Put it online (free)
Create a public GitHub repository, upload these files, then Settings → Pages → Deploy from branch → main / root.
Open the HTTPS link on both phones, rotate to landscape, and use Add to Home Screen.

## Play
Austin creates a room and sends the link. Saili opens it and taps Join. Austin keeps the game on screen (his phone runs the world).
Keyboard: arrows, Space, Shift, E.

## Limits
- Signalling uses the free PeerJS cloud; relay uses PeerJS defaults. Neither is guaranteed, and current limits were not checked.
- Peers can see each other's IP address. Anyone with the room code can join while the second seat is empty.

## Still to test on phones
Wi-Fi to mobile data, Android and iPhone touch controls, reconnection, full level run.

## Not built yet
Phaser/TypeScript/Vite, offline PWA, audio, prediction, ready lobby, emotes/hug, rescue, bond meter, customisation,
Our Room, memories, letters, achievements, backup, worlds 2-5.

## Test
`node test.js`
