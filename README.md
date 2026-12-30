# Burn the Bills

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

The Umami website ID is `umami` in `config.js`. Umami counts visits on your own addresses only, plus seven moments as events, each at most once per device and day:

- `spark_1`: the first spark is lit
- `finish`: a win, or all 3 tries used
- `win`: 16 or more homes freed
- `stars_3`: all 24 freed
- `share_tap`: Share is tapped
- `back_d1`: the device also played yesterday, sent with the day's first spark
- `streak_7`: the 7th day in a row, sent with that day's first spark

Only the name is sent, because Umami counts every extra detail as one more event and its free plan stops at 100,000 a month. It uses no cookies, and nothing about the person is sent. To turn it off, empty the quotes.

## Count players with Vercel (off)

1. In your Vercel project, open **Analytics** and press **Enable**.
2. Vercel shows a line with `src="/.../script.js"`. Copy that path into `counts` in `config.js`, between the quotes.

That counts visits on the free plan. The game also reports the same seven moments, but Vercel only shows those on its paid plan. Nothing about the person is sent.

## Good to know

- **Days 14, 16, 18 to 23 and 25 to 30** bring back earlier towns and their toads, each on its own new map. In `towns.js`, `again` on a day's line names the town that comes back. To give the day a town of its own, replace `again` with the town, issue, theme, bills and toad, and leave its map alone.
- **From day 31** (25 January 2027) the 30 towns come back in a shuffled order, a different one each round and the same for every player. `order.js` holds that order. Rows that have started must stay as they are, or today's town would change while people play.
- Once people are playing, don't reorder or remove towns in `towns.js`, and don't change `save`.
- Vercel's free plan is for personal, non-commercial sites.
- `middleware.js` keeps other days' maps closed. A host without something like it can't do that.
- The fonts, Anton and Barlow, are under the SIL Open Font License.
