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
// The illustration, quotation and attribution are native widget elements.
const verticalPad = family === 'large' ? 22 : 18;
const sidePad = family === 'small' ? 19 : family === 'large' ? 22 : 20;
w.setPadding(verticalPad, sidePad, verticalPad, sidePad);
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
// The rounded Black Speech border stays fixed, but the dragon is a separate
// transparent image, so the entire content group can move and resize together.
// Tengwar transcription: Glǽmscrafu; Tengwar Annatar Italic, Johan Winge.
const theme = light ? 'light' : 'dark';
async function loadAsset(name) {
  const imageCache = fm.joinPath(fm.documentsDirectory(), 'tolkien-daily-v7-'+name);
  try {
    if (fm.fileExists(imageCache)) {
      const cached = fm.readImage(imageCache);
      if (cached) return cached;
    }
  } catch(e) {}
  try {
    const req = new Request('https://madenew82-cell.github.io/tolkien-daily/dynamic-assets/'+name);
    req.timeoutInterval = 8;
    const img = await req.loadImage();
    if (!img) return null;
    try { fm.writeImage(imageCache,img); } catch(e) {}
    return img;
  } catch(e) { return null; }
}
const [borderImage,dragonImage] = await Promise.all([
  loadAsset('border-'+family+'-'+theme+'.jpg'),
  loadAsset('dragon-'+theme+'.png')
]);
if (borderImage) w.backgroundImage=borderImage;
else applyPalette();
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

    const gap = large ? 6 : 3;
    const artWidth = small ? (len>130?75:len>75?88:104)
      : large ? (len>180?205:len>110?230:255)
      : (len>220?115:len>155?132:len>110?145:len>75?160:181);
    const size = small ? (len>130?10:len>75?11:len>45?12:14)
      : large ? (len>180?20:len>110?24:28)
      : (len>220?11.5:len>155?12.5:len>110?14:len>75?15.5:18);

    // Only the OUTSIDE spacers are flexible. The two internal gaps are
    // identical, regardless of quote length.
    w.addSpacer();
    if (dragonImage) {
      const art = w.addImage(dragonImage);
      art.imageSize = new Size(artWidth,artWidth*196/640);
      art.centerAlignImage();
      art.applyFittingContentMode();
      w.addSpacer(gap);
    }
    const q = addText('“'+entry.quote+'”',new Font('Georgia',size),palette.ink);
    q.minimumScaleFactor=0.60; q.lineLimit=large?12:small?7:5;
    w.addSpacer(gap);
    const author = addText(credit,Font.mediumSystemFont(creditSize),palette.credit);
    author.lineLimit=twoCreditLines?2:1; author.minimumScaleFactor=0.65;
    if (stale) {
      w.addSpacer(gap);
      addText('Last quote · '+entry.date,Font.systemFont(8),palette.credit).lineLimit=1;
    }
    w.addSpacer();
  }
  w.url = feedURL.replace(/quotes\.json(?:\?.*)?$/,'');
}
// The date is checked again on each refresh. iOS chooses actual refresh time.
w.refreshAfterDate = new Date(Date.now()+30*60*1000);
Script.setWidget(w);
if (!config.runsInWidget) await w.presentMedium();
Script.complete();
