// Tolkien Daily • Scriptable
// The website's setup button fills in FEED_URL for you. Alternatively paste
// the full https://.../quotes.json address into the Scriptable widget parameter.
const FEED_URL = "REPLACE_WITH_PUBLISHED_FEED_URL";
const feedURL = (args.widgetParameter || FEED_URL).trim();
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), 'tolkien-daily-cache-v1.json');
const w = new ListWidget();
w.setPadding(14, 16, 14, 16);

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
  const line = w.addText(text); line.font = font; line.textColor = new Color(color); return line;
}
function themeBackground(theme) {
  const colors = {Joy:['183329','536044'],Generosity:['3d3020','6b5436'],Loyalty:['182f37','3a5359'],Courage:['3a3030','6a4f39'],Faithfulness:['213a32','50634d'],Discovery:['223c42','385f60'],Hope:['253044','4e5d68'],Purpose:['30382a','676948'],Wisdom:['302b37','544b60'],Grief:['242f3b','475b61'],Beauty:['243d30','597450'],Perseverance:['302c2a','645746']};
  const palette = colors[theme] || ['1c3028','4d5940'];
  const gradient = new LinearGradient(); gradient.colors = palette.map(c=>new Color(c)); gradient.locations = [0,1]; gradient.startPoint = new Point(0,0); gradient.endPoint = new Point(1,1); w.backgroundGradient = gradient;
}
let data = null, offline = false;
if (!feedURL.startsWith('https://')) {
  themeBackground('Hope');
  addText('TOLKIEN DAILY',Font.boldSystemFont(10),'d5c59a'); w.addSpacer();
  addText('Connect your quote feed.',Font.mediumSystemFont(16),'faf0dd'); w.addSpacer();
  addText('Open the website’s widget setup or edit its parameter.',Font.systemFont(10),'d5c59a');
} else {
  try {
    const req = new Request(feedURL); req.timeoutInterval = 12; const candidate = await req.loadJSON();
    if (!valid(candidate)) throw new Error('Invalid quote feed');
    data = candidate; fm.writeString(cachePath,JSON.stringify({url:feedURL,data}));
  } catch (err) {
    offline = true;
    try { const cache = JSON.parse(fm.readString(cachePath)); if (cache.url === feedURL && valid(cache.data)) data=cache.data; } catch(e){}
  }
  const date = easternDate(new Date());
  // Use today's entry, or the most recent previous entry with a visible date.
  const entry = data && data.entries.filter(e=>e.date<=date).sort((a,b)=>b.date.localeCompare(a.date))[0];
  if (!entry) {
    themeBackground('Hope'); addText('TOLKIEN DAILY',Font.boldSystemFont(10),'d5c59a'); w.addSpacer();
    addText(data ? 'The first quote is coming soon.' : 'Quote feed unavailable.',Font.mediumSystemFont(17),'faf0dd');
    w.addSpacer(); addText('Tap to open the website.',Font.systemFont(10),'d5c59a');
  } else {
    themeBackground(entry.theme);
    const small = config.widgetFamily === 'small';
    const overline = entry.date===date ? 'TOLKIEN DAILY  •  '+entry.theme.toUpperCase() : 'LAST QUOTE  •  '+entry.date;
    addText(overline,Font.boldSystemFont(9),'e5d4aa').lineLimit=1;
    w.addSpacer(6);
    const size = small ? (entry.quote.length>75?14:17) : (entry.quote.length>110?17:20);
    const q = addText('“'+entry.quote+'”',new Font('Georgia',size),'fff7e8'); q.minimumScaleFactor=0.62; q.lineLimit=small?5:4;
    w.addSpacer();
    const author = addText(entry.speaker+'  ·  '+entry.work,Font.mediumSystemFont(small?9:10),'e7d8bb'); author.lineLimit=small?2:1; author.minimumScaleFactor=0.7;
    if (offline) addText('Offline cache',Font.systemFont(9),'e7d8bb');
  }
  w.url = feedURL.replace(/quotes\.json(?:\?.*)?$/,'');
}
// The date is checked again on each refresh. iOS chooses actual refresh time.
w.refreshAfterDate = new Date(Date.now()+30*60*1000);
Script.setWidget(w);
if (!config.runsInWidget) await w.presentMedium();
Script.complete();
