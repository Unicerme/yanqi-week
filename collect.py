from datetime import datetime,timezone,timedelta
from pathlib import Path
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
from bs4 import BeautifulSoup
import re,json
base='https://calendar.ucas.ac.cn'
now=datetime.now(timezone(timedelta(hours=8)))
def get(url):
    with urlopen(url,timeout=12) as r:return BeautifulSoup(r.read().decode('utf8'),'html.parser')
def event(url):
    text=' '.join(get(url).stripped_strings).split('活动名称：')[-1]
    title,rest=text.split(' 地点：',1)
    place=re.split('主讲人：|联系人：|联系方式：|开始时间：',rest)[0].strip()
    start,end=re.search(r'开始时间：\s*(.{16})\s*结束时间：\s*(.{16})',rest).groups()
    for dt in [start,end]:datetime.strptime(dt,'%Y-%m-%d %H:%M')
    if re.search('线上|会议号|会议ID|腾讯会议|zoom|直播',place,re.I):place='线上 · 入口见原文'
    if len(title)>150 or len(place)>90 or re.search(r'\d{6}|https?:|密码',place):place='见原文'
    if len(title)>150 or re.search('工作会议|党政联席|办公会',title):return
    return dict(title=title.strip(),place=place,start=start,end=end,url=url,source='国科大活动日历',deadline='未注明')
page=get(base+'/index/weekIndex.do?classificationId=0')
urls=set()
for i in range(3):
    urls.update(base+t['href'] for t in page.select('a[href^="/index/calDetail.do?id="]') if re.fullmatch('/index/calDetail.do\\?id=[a-f0-9]+',t['href']))
    if i<2:page=get(base+page.select_one('a.up-n')['href'])
if not urls:raise RuntimeError('Calendar unavailable')
with ThreadPoolExecutor(3) as pool:events=sorted(filter(None,pool.map(event,sorted(urls)[:65])),key=lambda e:e['start'])
target=Path('site/calendar.json')
checked=now.strftime('%Y-%m-%d %H:%M')
prior=json.loads(target.read_text('utf8'))['events'] if target.exists() else []
# Preserve completed sessions; a fresh record for the same calendar URL supersedes it.
archive={e['url']:e for e in prior if (e.get('end') or e['start'])<checked}
archive.update((e['url'],e) for e in events)
events=sorted(archive.values(),key=lambda e:e['start'])
target.write_text(json.dumps(dict(checked=checked,events=events),ensure_ascii=False,indent=2),encoding='utf8')
print(len(events),'events')

