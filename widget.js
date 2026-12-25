// Tolkien Daily • Scriptable
// The website's setup button fills in FEED_URL for you.
// Widget parameter: leave blank for black/gold; enter light for ivory/gold.
// An existing HTTPS feed URL parameter is also supported.
const FEED_URL = "REPLACE_WITH_PUBLISHED_FEED_URL";
const parameter = String(args.widgetParameter || '').trim();
const light = parameter.toLowerCase() === 'light';
const feedURL = parameter.startsWith('https://') ? parameter : FEED_URL;
const palette = light
  ? { background: ['faf9f5','ede8db'], ink:'181715', gold:'876327', credit:'6a5028' }
  : { background: ['101010','232221'], ink:'f7f6f1', gold:'d2af65', credit:'d7bd88' };
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), 'tolkien-daily-cache-v1.json');
const w = new ListWidget();
const family = ['small','medium','large'].includes(config.widgetFamily) ? config.widgetFamily : 'medium';
// Reserve the illustrated header, and center the quote and source as a
// single group in the clear space below it.
const topPad = family === 'small' ? 53 : family === 'large' ? 110 : 68;
const bottomPad = family === 'small' ? 9 : family === 'large' ? 28 : 10;
const sidePad = family === 'small' ? 24 : family === 'large' ? 36 : 25;
w.setPadding(topPad, sidePad, bottomPad, sidePad);
w.spacing = 0;

// The website and notification use the same date key: Eastern Time.
function easternDate(date) {
  // US Eastern daylight-saving transitions: second Sunday of March at
  // 07:00 UTC, first Sunday of November at 06:00 UTC.
  const year=date.getUTCFullYear();
  const firstMarch=new Date(Date.UTC(year,2,1)).getUTCDay();
  const firstNovember=new Date(Date.UTC(year,10,1)).getUTCDay();
  const start=Date.UTC(year,2,1+(7-firstMarch)%7+7,7);
  const end=Date.UTC(year,10,1+(7-firstNovember)%7,6);
  const offset=(date.getTime()>=start && date.getTime()<end)?-4:-5;
  return new Date(date.getTime()+offset*3600000).toISOString().slice(0,10);
}
function valid(data) {
  return data && Array.isArray(data.entries) && data.entries.some(e => /^\d{4}-\d{2}-\d{2}$/.test(e.date) && typeof e.quote==='string');
}
function addText(text, font, color) {
  const line = w.addText(text); line.font = font; line.textColor = new Color(color); line.centerAlignText(); return line;
}
function applyPalette() {
  const gradient = new LinearGradient();
  gradient.colors = palette.background.map(c=>new Color(c));
  gradient.locations = [0,1]; gradient.startPoint = new Point(0,0);
  gradient.endPoint = new Point(1,1);
  w.backgroundGradient = gradient;
}
// Decorative background: supplied dragon illustration with a Black Speech Ring-verse border.
// Tengwar transcription: Glǽmscrafu (ashnazgdurbatuluk.html); Tengwar Annatar Italic, Johan Winge.
async function applyBorder() {
  const name = 'ring-sides-dragon-top-'+family+'-'+(light?'light':'dark')+'.jpg';
  const imageCache = fm.joinPath(fm.documentsDirectory(), 'tolkien-daily-v5-'+name);
  try {
    if (fm.fileExists(imageCache)) {
      const cached = fm.readImage(imageCache);
      if (cached) { w.backgroundImage = cached; return; }
    }
  } catch (e) {}
  try {
    const req = new Request('https://madenew82-cell.github.io/tolkien-daily/balanced-assets/'+name);
    req.timeoutInterval = 8;
    const img = await req.loadImage();
    if (!img) throw new Error('Missing border image');
    w.backgroundImage = img;
    try { fm.writeImage(imageCache,img); } catch (e) {}
  } catch (e) { applyPalette(); w.setPadding(16,16,16,16); }
}
await applyBorder();
let data = null;
if (!feedURL.startsWith('https://')) {
  w.addSpacer();
  addText('Connect your quote feed.',Font.mediumSystemFont(16),palette.ink); w.addSpacer();
  addText('Open the website’s widget setup or edit its parameter.',Font.systemFont(10),palette.gold);
} else {
  try {
    const req = new Request(feedURL); req.timeoutInterval = 12; const candidate = await req.loadJSON();
    if (!valid(candidate)) throw new Error('Invalid quote feed');
    data = candidate; fm.writeString(cachePath,JSON.stringify({url:feedURL,data}));
  } catch (err) {
    try { const cache = JSON.parse(fm.readString(cachePath)); if (cache.url === feedURL && valid(cache.data)) data=cache.data; } catch(e){}
  }
  const date = easternDate(new Date());
  // Use today's entry, or the most recent previous entry with a visible date.
  const entry = data && data.entries.filter(e=>e.date<=date).sort((a,b)=>b.date.localeCompare(a.date))[0];
  if (!entry) {
    w.addSpacer();
    addText(data ? 'The first quote is coming soon.' : 'Quote feed unavailable.',Font.mediumSystemFont(17),palette.ink);
    w.addSpacer(); addText('Tap to open the website.',Font.systemFont(10),palette.gold);
  } else {
    const small = family === 'small';
    const large = family === 'large';
    const len = entry.quote.length;
    const credit = entry.speaker+'  ·  '+entry.work;
    const creditSize = small ? 8 : large ? 12 : 9;
    const twoCreditLines = credit.length > (small ? 26 : large ? 67 : 56);
    const stale = entry.date!==date;

    // Flexible spacers above AND below the complete quote-and-credit group
    // keep both elements together and distribute leftover room evenly.
    w.addSpacer();
    if (stale) {
      addText('Last quote · '+entry.date,Font.systemFont(8),palette.credit).lineLimit=1;
      w.addSpacer(3);
    }
    const size = small ? (len>130?10:len>75?11:len>45?12:14)
      : large ? (len>180?20:len>110?24:28)
      : (len>220?12:len>155?13.5:len>110?14.5:len>75?16:18);
    const q = addText('“'+entry.quote+'”',new Font('Georgia',size),palette.ink);
    q.minimumScaleFactor=0.60; q.lineLimit=large?12:small?7:5;
    w.addSpacer(small?3:large?7:4);
    const author = addText(credit,Font.mediumSystemFont(creditSize),palette.credit);
    author.lineLimit=twoCreditLines?2:1; author.minimumScaleFactor=0.65;
    w.addSpacer();
  }
  w.url = feedURL.replace(/quotes\.json(?:\?.*)?$/,'');
}
// The date is checked again on each refresh. iOS chooses actual refresh time.
w.refreshAfterDate = new Date(Date.now()+30*60*1000);
Script.setWidget(w);
if (!config.runsInWidget) await w.presentMedium();
Script.complete();
