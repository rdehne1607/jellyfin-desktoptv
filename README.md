# Jellyfin Desktop TV

A local fork of [Jellyfin Desktop](https://github.com/jellyfin/jellyfin-desktop) for a TV connected to a PC. Its full-screen start, toolbar, library shelves, focus cues, and playback actions take their cues from [Jellyfin for Android TV](https://github.com/jellyfin/jellyfin-androidtv). It runs on Qt WebEngine and uses the Desktop mpv player.

## Connecting

Start the app and choose a server from **Local servers** or enter a URL such as `https://media.example.org/jellyfin`. Use the circular arrow to search again. The picker shows a name and URL for each result. Check the address before signing in. Discovery uses Jellyfin's IPv4 broadcast protocol on UDP port 7359 and requires auto-discovery on the server. If broadcasts are blocked, use the address field.

The app remembers the selected server after connecting. To choose another, open the gear on Home and select **Reset Saved Server**. This changes the web client host and leaves the previous server's sign-in intact.

## Controls

| Input | Action |
| --- | --- |
| Arrow keys or D-pad | Move between items and shelves. Each shelf remembers its focused item. |
| Up from the first shelf | Go to Search, then move left or right through the toolbar. |
| Enter or Select | Open the focused item. |
| Escape or Back | Close the keyboard or settings, return to the first card on Home, or use the current screen's Back action. |
| Down from an empty address field | Open the on-screen address keyboard. |

Use `--windowed` to run in a window. Use `--desktop` for the original browsing layout. Restore TV defaults with `--tv --fullscreen`. If you previously picked a layout inside Jellyfin Web, set **Display → Layout** to **Auto** for the app default to apply.

## Development

Install the dependencies described in [Linux](dev/linux/README.md), [Windows](dev/windows/README.md) or [macOS](dev/macos/README.md). On Linux with Qt 6, libmpv headers, CMake, Ninja and a C++ compiler installed, run

```sh
git submodule update --init --recursive
cmake -S . -B build -G Ninja -DUSE_STATIC_MPVQT=ON -DCMAKE_BUILD_TYPE=Release
cmake --build build
ctest --test-dir build --output-on-failure
build/src/jellyfin-desktoptv
```

The fork uses its own application ID, settings, cache, web storage and local control socket. Linux profiles live under `~/.local/share/jellyfin-desktoptv/profiles/`. The Windows and macOS app name is `Jellyfin Desktop TV`.

The server supplies Jellyfin Web. The TV modifications in `native/desktopTV.js` and `native/desktopTV.css` use the TV home and item views, so the server controls authentication, home-section order, media access, and playback progress. Changes to the web client's markup can require matching selector updates. The native setup page, address keyboard and server picker live in `native/` and are compiled into the app.
