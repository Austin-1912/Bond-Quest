# Austin & Saili: The Bond Quest (3D)

A private 3D adventure for two phones. It is a set of plain files: no build step, no server of your own, no payment.

## Put it online (GitHub Pages, free)

1. Open your `Bond-Quest` repository on GitHub.
2. Choose **Add file > Upload files**.
3. Unzip the download, select **all** the files inside it and drag them in. Let them replace the old ones.
4. Tap **Commit changes** and wait about two minutes.
5. Open your page. If the old game still shows, close the tab and open it again.

The old game is not lost: it is now `classic.html`, and all five original levels open from the portals.

## Play with Saili

1. Open the page, choose your character, tap **Enter the Sanctuary**.
2. Tap the first icon at the top right, then **Create a room**, then **Copy link**. Send it to her.
3. Keep the game open on your screen. She opens the link and taps **Join**.
4. Either of you can create the room. The other person gets the other character.

To install it like an app: Android Chrome menu > **Add to Home screen**; iPhone Safari Share > **Add to Home Screen**.

## Run it on a computer

In the folder, run `python3 -m http.server 8000` and open `http://localhost:8000`. For the rules test, run `node test3d.js`; for the saving tests, `node testsave.js`; for the home, `node testhome.js`.

## Free services it uses

| Service | Why | Limits |
| --- | --- | --- |
| GitHub Pages | Hosts the files | The page and repository files are public if the repository is |
| PeerJS public server | Lets two phones find each other | No uptime promise |
| Google and Cloudflare STUN | Direct phone-to-phone link | Each phone can see the other's internet address |
| EMQX, shiftr.io and HiveMQ public brokers | Backup route when networks block the direct link. Messages are encrypted with a key made from the room code | About 9 messages a second, slower, no uptime promise |
| Google Fonts | Lettering | Falls back to the phone's font |

Free connections cannot be guaranteed on every network. Some mobile and office networks block direct links between phones; then the game uses the backup route. A network that also blocks the backup services (secure web sockets on ports 443, 8084 and 8884) cannot be used. A paid TURN server would improve this, and it is not included. If joining fails, try mobile data on one phone.

The phone that created the room runs the world. If that phone is locked or in another app, the world waits until it is back. Both phones must have the same version: after an update, refresh both.

If either phone refreshes, or loses signal for less than ten minutes, the game reconnects by itself. **Play together > Connection details** shows the route, reply time and other facts for fault finding.
A room code is fine for a game but is not strong protection, so the game never sends photos or letters. Do not put personal photos in a public repository.

## Our home, on two phones

Play together once, in a room, and choose **Share our home** on one phone and **Yes** on the other. Both phones then show the same four pictures. If they differ, choose Unlink and try again.

After that, each phone keeps the whole home and leaves one sealed copy with free public relay services (the same ones as the backup route). When the other phone opens the game, it picks up that copy and combines it with its own. You do not have to be online together.

- The copy is encrypted with a key that was made on your two phones and is never sent anywhere. The services can see that a copy exists, its size and when it changes, not what is in it.
- The key is stored in each phone's browser. Anyone who can unlock your phone can read the letters.
- These are public test services. They do not promise to keep anything. If a service drops a copy, nothing is lost, because both phones still have everything, but news travels only after the sender opens the game again. For a guaranteed mailbox you would need a real database with an account, which this game does not use.
- Letters do not send a phone notification. They are waiting when the game is opened.
- Pictures are never part of this.

## Saved progress

Everything is saved in the phone's browser: hearts, bond level, memories, looks, fish, checkpoints and settings. While you are connected, hearts, bond level, original levels and finished worlds are shared with the other phone. Once your homes are linked, memories, fish, crops, letters, the pet and furniture are shared as well. Settings and pictures are not.

Browsers can erase this. Clearing browsing data does, private windows do, and iPhone Safari may after about a week without a visit unless the game is on the Home Screen. Use **Settings > Save a backup** now and then. Loading a backup adds to what you have and never removes anything.

If a save is ever damaged, the game restores the last good copy and keeps the damaged one aside.

## Pictures

Pictures from the couple's camera stay on the phone that took them, up to 60. They are never uploaded or sent and are not part of the backup file, so save the ones you love to the phone's gallery.
