# Bilibili R3 request adapter

Based on kokoryh/Sparkle, GPL-3.0. Copyright remains with upstream authors. Modified 2026-12-12.

Corresponding upstream source (including build instructions): https://github.com/kokoryh/Sparkle/tree/6afa4746835781bd32ec9744337998201672471b

Upstream bundle: https://raw.githubusercontent.com/kokoryh/Sparkle/6afa4746835781bd32ec9744337998201672471b/dist/bilibili.protobuf.request.js

To reproduce: download the exact upstream bundle, replace the function starting at `function sn(` through (not including) `function kt(` with the readable function in `sponsorblock-fetch.js`, followed by a newline. Add the two attribution comment lines from the modified bundle. No other upstream bundle logic is altered. The function uses the upstream logger N and fetch adapter. License text included.

The HTTP client uses the current route (no explicit node/policy). Auto mode retries once on transport failure, HTTP errors, or malformed responses; a valid empty array stops retries. Manual server selection uses only the selected host. Each attempt is limited to 3 seconds. Existing upstream handler catches lookup failures. Device behavior and actual endpoint availability require verification in Loon.
