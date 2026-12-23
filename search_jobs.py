import re,sys,json,requests,hashlib,bs4,concurrent.futures
sys.stdout.reconfigure(encoding='utf8')
p=json.loads(sys.stdin.buffer.read())
base='https://jobs.ultraai.site'
types={'校招':'campus','社招':'social','实习':'internship'}
params={'status':'active','page_size':24}
def values(k):
 v=p.get(k)
 return [x for x in (v if isinstance(v,list) else [v]) if x and x!='不限']
cities=values('city');kinds=values('type');industries=values('industry');roles=values('direction')
aliases={'产品':['产品'],'银行':['银行','信贷'],'证券':['证券','券商'],'基金':['基金','资管'],'金融科技':['金融科技','财经业务','金融'],'风险管理':['风控','风险管理','反欺诈'],'金融产品':['金融产品经理','金融产品实习','金融产品岗','产品与风控','支付产品经理','支付产品实习','金融风控产品经理','信贷产品经理','消费金融产品经理','投保与后援'],'AI 产品':['AI产品','智能产品','Agent产品'],'AI 应用':['AI应用','Agent','智能体'],'数字化审计':['审计'],'投资研究':['投研','投资研究'],'量化研究':['量化'],'策略运营':['策略运营','运营策略']}
def expand(xs):return list(dict.fromkeys(t for x in xs for t in aliases.get(x,[x])))
terms=[v.strip() for v in re.split(r'或者|以及|与|或|[、，,／/]',p.get('keyword','')) if v.strip()] or ['']
if p.get('refreshPath'):
 import re
 path=p['refreshPath']
 if not re.fullmatch(r'/jobs/[a-zA-Z0-9_-]+/[a-zA-Z0-9_%.-]+',path):raise ValueError('invalid path')
 rows=[dict(public_path=path,detail_url='',title='')]
else:
 def norm(t):return re.sub(r'\s+','',t).lower()
 def hits(xs,text):return any(norm(t) in text for t in expand(xs))
 def fetch(term):
  args=dict(params,q=term)
  if len(cities)==1:args['location']=cities[0]
  if len(kinds)==1:args['job_type']=types[kinds[0]]
  r=requests.get(base+'/api/jobs',params=args,timeout=10);r.raise_for_status()
  result=[]
  for j in r.json()['jobs']:
   if not j.get('is_active') or not j.get('detail_url','').startswith('https://') or not j.get('public_path','').startswith('/jobs/'):continue
   if cities and not any(c in (j.get('location') or '') for c in cities):continue
   if kinds and j.get('job_type') not in [types[k] for k in kinds]:continue
   title=norm(j['title']);text=norm(' '.join(str(j.get(k) or '') for k in ('title','organization','category','description_excerpt','source_label')))
   if industries and not hits(industries,text):continue
   if roles and not hits(roles,title+norm(j.get('category') or '')):continue
   if terms[0] and not all(norm(t) in text for t in terms):continue
   result.append(j)
  return sorted(result,key=lambda j:norm(term) not in norm(j['title']))
 queries=list(dict.fromkeys(industries+[x.replace(' ','') for x in roles]+[t for t in terms if t]+expand(roles)+expand(industries))) or ['']
 def safe(t):
  try:return fetch(t)
  except requests.RequestException:return None
 with concurrent.futures.ThreadPoolExecutor(4) as pool:groups=[g for g in pool.map(safe,queries) if g is not None]
 if not groups:raise RuntimeError('search unavailable')
 seen=set();titles=set();rows=[]
 from itertools import zip_longest
 for batch in zip_longest(*groups):
  for j in batch:
   if not j:continue
   key=(j.get('organization'),re.sub(r'\s+','',j['title']),j.get('location'))
   if key not in titles and j['detail_url'] not in seen and len(rows)<12:
    titles.add(key)
    seen.add(j['detail_url']);rows.append(j)
  if len(rows)>=12:break
def normalize_jd(duties,requirements):
 import re,unicodedata
 heading=r'(?:职位要求|任职要求|岗位要求|任职资格|招聘要求)'
 parts=re.split(r'(?:^|(?<=[\s。；;]))【?'+heading+r'】?(?:[ \t]*[:：]|(?=\s*(?:\n|\d+[、.．])))',duties,flags=re.M)
 def items(text):
  text=re.sub(r'(^|[\s；;。])\s*\d{1,2}[、．.](?!\d)',r'\1\n',text,flags=re.M)
  result={}
  for line in re.split(r'[\n•]+',text):
   line=re.sub(r'^(?:岗位职责|职位职责|'+heading+r')\s*[:：]\s*','',line.strip())
   key=re.sub(r'[\s，,。；;：:]+','',unicodedata.normalize('NFKC',line))
   if key:result.setdefault(key,line)
  return result
 req=items('\n'.join([requirements,*parts[1:]]))
 work=items(parts[0])
 return '\n'.join(v for k,v in work.items() if k not in req),'\n'.join(req.values())

def read(j):
 u=j['detail_url'];src=base+j['public_path'];desc=j.get('description_excerpt') or '请查看官网详情';req='请查看官网要求';label='职先机 · 摘要'
 try:
  page=requests.get(src,timeout=8);page.raise_for_status()
  d=bs4.BeautifulSoup(page.content,'html.parser')
  import re
  def lines(v):
   return chr(10).join(t.strip() for t in re.split(r'[•\n]+|(?<=。)\s*(?=\d+[、.])',v) if t.strip())
  fields={'duties':[],'requirements':[]}
  for section in d.select('section.dossier-section'):
   h=section.select_one('h2');body=section.select_one('.dossier-section__body')
   if not h or not body:continue
   title=h.get_text(strip=True)
   key='requirements' if re.search('要求|资格|条件',title) else 'duties' if re.search('职责|描述|内容|介绍|说明',title) else None
   if not key:continue
   for br in body.select('br'):br.replace_with(chr(10))
   blocks=body.select('li, p:not(li p)')
   fields[key].append(lines(chr(10).join(n.get_text(' ',strip=True) for n in blocks or [body])))
  x={}
  for script in d.select('script[type*=ld]'):
   try:
    obj=json.loads(script.string)
    x=next((v for v in (obj if isinstance(obj,list) else obj.get('@graph',[obj])) if v.get('@type')=='JobPosting'),{})
    if x:break
   except (ValueError,TypeError,AttributeError):continue
  def field(k,fallback):
   return chr(10).join(filter(None,fields[k])) or lines(bs4.BeautifulSoup(str(x.get(fallback) or ''),'html.parser').get_text(chr(10),strip=True))
  full=field('duties','description');needs=field('requirements','qualifications')
  full,needs=normalize_jd(full,needs)
  desc=full or desc;req=needs or req
  label='职先机 · 岗位详情' if full and needs else '职先机 · 部分信息'
  if '官网暂不可用' in d.get_text():label+=' · 官网暂不可用'
 except Exception:pass
 company=j.get('organization') or j.get('source_label') or '招聘单位'
 t=next((k for k,v in types.items() if v==j.get('job_type')),'以官网为准')
 return dict(id='live-'+hashlib.sha256(u.encode()).hexdigest()[:24],company=company,logo=company[0],title=j['title'],city=j.get('location') or '地点待确认',type=t,track=t,industry=j.get('category') or t,category=j.get('category') or t,degree='详见任职要求',salary='薪资以官网为准',url=u,sourceUrl=src,sourceLabel=label,captured=str(j.get('last_seen_at') or '')[:10],duties=desc,qualifications=req,skills=[],reasons=[desc[:85]+'…' if len(desc)>85 else desc])
with concurrent.futures.ThreadPoolExecutor(3) as pool:print(json.dumps(list(pool.map(read,rows))))
