# The Returnees

Website: https://www.thereturnees.africa

- `index.html` is the home page. Everything is inside it: drawings, colors and script. The lettering (Source Sans 3) is handed out by the site itself.
- `worker.js` is the small Cloudflare Worker `returnees` that serves it. It reads `main` of this repo, so a merge is live about five minutes later. It keeps the last good copy in the private Cloudflare bucket `returnees`.
- A change to `worker.js` itself has to be deployed to Cloudflare. A change to a page does not.

## Design rules
- Every number is a Fibonacci number: 3, 5, 8, 13, 21, 34, 55, 89, 144.
- Colors are one sweep of the color wheel, from red over gold to green. The arrow of the logo makes the same way.
- It just works: nothing to learn, nothing to explain.

Never put keys or passwords in this repo. It is public.
