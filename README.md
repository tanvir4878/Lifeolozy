# Lifeolozy (GitHub + Cloudflare Workers, D1 + R2)

## File map: kon file-e ki edit korben
| File | Ki ache |
|---|---|
| src/worker.js | Homepage, section → subtopic → content pages, SEO, sitemap, API (layout/text/section naam ekhane) |
| src/style.css | Sob color, design, mobile layout (theme color: `--p`, `--p2`, button: `--ac` ekdom upore) |
| src/admin.html | Admin panel (/admin): subtopic, content, product, ads management |
| wrangler.jsonc | Cloudflare config (D1 ID ekhane) |
| schema.sql | Articles, subtopics, products, settings tables (shudhu ekbar run korte hoy) |

## Setup
1. GitHub repo-te sob file upload (`src` folder shoho). Ager `public` folder thakle delete korun, ar lagbe na.
2. Cloudflare D1: `lifeolozy-db` banan, Console-e schema.sql run korun, Database ID `wrangler.jsonc`-e boshan.
3. R2 bucket `lifeolozy-images` banan.
4. Workers & Pages > Import repository, Worker name `lifeolozy`, deploy command `npx wrangler deploy`.
5. Settings > Variables and Secrets > Secret `ADMIN_PASSWORD` add kore redeploy.
6. `https://YOUR-SITE/admin` e login.

## Kivabe edit/update korben
1. GitHub-e file-e click > pencil (Edit) icon > change > Commit changes.
2. Cloudflare auto deploy kore, 1-2 minute por site-e dekha jabe (Ctrl+Shift+R).
3. Color change: `src/style.css` er prothom 2 line-e `--p` (main deep green), `--p2` (aro dark), `--ac` (Buy Now orange).
4. Section-er nam/icon change: `src/worker.js` er shurur `const S=[...]` list.
5. Content, product, ads: Admin panel theke (code edit lagbe na).

## Section → Subtopic → Content workflow (Admin)
1. **Add Subtopic** tab: section select (jemon Hair Care) > subtopic name (jemon "Hairfall") > subtopic image upload > short description > Save.
2. **Add Content** tab: subtopic select (jemon Hairfall) > content page title (jemon "How to Stop Hair Fall Naturally") > thumbnail upload > full content > one or more content images > FAQ > Save / Publish.
3. Subtopic select korle section automatic set hoy. Subtopic na dile purono section-level content add kora jabe.
4. **Manage** tab theke subtopic/content edit ba delete kora jabe. Subtopic delete korle tar content pages delete hoy na—section-level content hoye jay.
5. Website-e section page-e subtopic cards dekhabe. Subtopic page-e tar content pages, ar article page-e subtopic breadcrumb + content image gallery dekhabe.
6. Add Product tab > Show on content page select kore product dien (khali rakhle puro section-e dekhabe).
7. Meta description, keywords, JSON-LD (Article, FAQ, Breadcrumb) ar FAQ title/content theke auto toiri hoy.

## Database update
Updated `schema.sql` ekbar run korun. Existing install-er jonno worker automatically `subtopics` table ar `articles` er `subtopic_id` / `images` column add korer chesta korbe, tai purono content overwrite hoy na.
