# Huddle

Huddle is a browser-based meeting workspace. Create a room on your computer, send its invitation to someone on a phone or another computer, and meet through Jitsi Meet. Huddle manages room links and your local schedule. Jitsi provides live audio, video, chat, and screen sharing.

## Run Huddle on your computer

You need Python 3.7 or newer for the local web server, a modern browser, and an internet connection for calls. The web app is ready to serve from `dist/` and has no package installation or build step.

1. If you already have the project, open a terminal in the **Huddle** folder. On this Windows workspace, run `cd "E:\December Projects\Huddle"`. To get a fresh copy instead, run:

   ```sh
   git clone https://github.com/Viranske-1/Huddle.git
   cd Huddle
   ```

2. Start the local server from that folder:

   ```sh
   python -m http.server 8743 --bind 127.0.0.1 --directory dist
   ```

   If Windows recognizes `py` instead of `python`, use `py -3` in place of `python`.

3. Open [Huddle on this computer](http://127.0.0.1:8743/) in your browser. Keep the terminal open while using the dashboard. Press **Ctrl+C** in the terminal to stop the server.

## Make your first call

| Who | What to do |
| --- | --- |
| Host on the computer | Click **New meeting**, then **Copy invitation**. Send the copied link to your guest. In the same dialog, click **Enter room** to join from this computer. |
| Guest on a phone or another computer | Open the invitation beginning with `https://meet.jit.si/`. Follow the prompts to join. Guests can open this link directly without installing Huddle or running its local server. |
| Anyone already on the Huddle dashboard | Paste the invitation or its final room code into **Join a meeting**, then click **Join**. |

The host signs in to Jitsi to start the room. Guests can then join without an account. Choose your microphone and camera settings in Jitsi. If the embedded call or sign-in screen is unavailable, click **Open in Jitsi** to continue in a separate tab. **Leave room** closes the embedded call and returns you to Huddle. [Jitsi host sign-in guide](https://jitsi.org/blog/authentication-on-meet-jit-si/)

**Testing with your own phone?** Use the same invitation on both devices. The address `127.0.0.1` always points to the device you are using. For a two-device test in the same room, use headphones or turn off audio on one device to avoid feedback.

## Schedule a meeting

1. Click **Schedule meeting**, enter a name, and choose a future date and time in your local time zone.
2. Click **Create invitation**, then **Copy invitation**. Send guests the link and the planned time yourself.
3. On the day, open **My meetings**, select **Open room** beside the meeting, then **Enter room**.

Upcoming meetings appear in time order and stay on the list until one hour after their start time. Use the same browser, browser profile, and dashboard address to find them again. Clearing site data removes the saved schedule and display name. Instant meetings are separate from the schedule, so keep their invitations if you want to reuse them.

## Technologies and project files

| File or technology | Role |
| --- | --- |
| [dist/index.html](dist/index.html) | HTML5 defines the dashboard, join form, schedule list, and dialog. |
| [dist/style.css](dist/style.css) | CSS Grid, Flexbox, and media queries adapt the interface to desktop and mobile screens. |
| [dist/app.js](dist/app.js) | Plain JavaScript handles room creation, invitation validation, scheduling, profile settings, and the call view. |
| Web Crypto and Clipboard APIs | The browser generates a room code from 12 random bytes and copies its invitation link. If clipboard access fails, the app selects the link for manual copying. |
| Browser local storage | `huddle-meetings` holds meeting titles, times, and room codes. `huddle-name` holds the display name you can set with the **Me** button. |
| Jitsi Meet | Huddle loads the room URL in an HTML iframe. Jitsi handles participants and real-time media. Huddle's local server only serves the dashboard files. |
| [.openai/hosting.json](.openai/hosting.json) | The Sites hosting configuration identifies `dist/` as the publish directory. |

## Develop and verify a change

Edit the files in `dist/`, save, and refresh the dashboard. To check the main flows, create an instant meeting, use its invitation on a second device, then schedule a future meeting and refresh **My meetings** to confirm it persists. A two-person call checks the live media connection as well as the room link.

To host the dashboard at a shared address, publish the contents of `dist/` to a static web host with HTTPS. Calls still use Jitsi, and schedules remain local to each browser.
