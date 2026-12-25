# Sparktacus

A new 2-minute puzzle every day. Plain HTML and JavaScript, nothing to install.

**Keep this repository private.** `towns.js` holds every later day's map and solution.

## Put it online

You need a GitHub account, a Vercel account and a computer. GitHub can't open a zip, and its upload page takes folders only on a computer.

1. Unzip the file on your computer.
2. On GitHub, make a **new repository** in your own account and set it to **Private**.
3. Choose **uploading an existing file**. Open the unzipped folder, select everything inside it and drag it in. Then press **Commit changes**.
4. Check that GitHub shows `vercel.json` and `middleware.js` on the first page, not inside another folder.
5. On Vercel, sign in **with that GitHub account**, choose **Add New, Project** and import the repository. Change no settings. Press **Deploy**.

The project's name on Vercel becomes the address, like `name.vercel.app`, if nobody has it yet. Choose it before you press Deploy.

**The game is public as soon as you deploy.** Anyone who opens it before the first day gets the first town, and their result counts for that day.

## Change the date or the address

Both are in `config.js`. Open it on GitHub, press the pencil, edit the line and commit. The site rebuilds itself.

- `start`: the day the first town is played, like `'2026-12-26'`. Don't change it once people are playing.
- `url`: leave it empty to use Vercel's own address. After you add a domain in Vercel, put it here, like `'https://example.com'`.

## Check these once it's online

1. **Today's town opens** on your phone. Play one win and one miss **with the sound on**.
2. **A later day stays closed:** add `/days/5.js` to the address. It should say "Not open yet."
3. **Share a result** to yourself. The last line should be your web address. If it's missing, fill in `url`.
4. **The link picture:** send the address to yourself in WhatsApp and in iMessage. Both keep the first version they see, so do this before you share it widely.

## Count players with Umami (on)

The Umami website ID is `umami` in `config.js`. Umami counts visits on your own address only, plus six moments as events: town started, try used, town cleared, went for 3 stars, solution viewed and share tapped. It uses no cookies, and nothing about the person is sent. To turn it off, empty the quotes.

## Count players with Vercel (off)

1. In your Vercel project, open **Analytics** and press **Enable**.
2. Vercel shows a line with `src="/.../script.js"`. Copy that path into `counts` in `config.js`, between the quotes.

That counts visits on the free plan. The game also reports town started, try used, town cleared, went for 3 stars, solution viewed and share tapped, but Vercel only shows those on its paid plan. Nothing about the person is sent.

## Good to know

- **Days 8 to 30** have their own maps but share one stand-in town, Overdue. Day 8 is a week after `start`. To give a day its own town, replace `...LATER` on its line in `towns.js` and leave its map alone.
- After day 30 the list starts again with day 1.
- Once people are playing, don't reorder or remove towns, and don't change `save`.
- Vercel's free plan is for personal, non-commercial sites.
- `middleware.js` keeps other days' maps closed. A host without something like it can't do that.
- The fonts, Anton and Barlow, are under the SIL Open Font License.
