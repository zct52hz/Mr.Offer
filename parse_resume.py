import sys,json,base64,io,re,zipfile,unicodedata,xml.etree.ElementTree as ET
FIELDS=['name','contact','education','workTitle','workDate','work','projectTitle','projectDate','project','skills']

HEADERS={
 'education':['教育背景','教育经历','教育信息','教育情况','学历背景','学习经历','学业背景','education','educational background'],
 'work':['实习经历','实习经验','实习实践','实习工作经历','工作实习经历','工作经历','工作经验','职业经历','工作履历','internship experience','internships','internship','work experience','professional experience','employment'],
 'project':['项目经验','项目经历','项目实践','科研经历','科研项目','研究经历','学术研究','竞赛经历','比赛经历','project experience','projects','research experience'],
 'skills':['软件基础','所获荣誉','技能与证书','技能及证书','专业技能','个人技能','技能特长','相关技能','语言技能','技能证书','资格证书','职业技能','荣誉奖项','获奖情况','获奖经历','荣誉奖励','技能','证书','skills','certifications','awards'],
 'other':['校园经历','校园经验','校园实践','校内经历','社团经历','学生工作','社会实践','实践经历','志愿经历','志愿服务','个人优势','自我评价','个人总结','兴趣爱好','其他经历','其他信息','求职意向','个人信息','基本信息','个人简介','profile','summary','activities','volunteer experience','interests']
}
ALIASES=sorted([(re.sub(r'\s','',h).lower(),k,h) for k,hs in HEADERS.items() for h in hs],key=lambda x:-len(x[0]))

def clean_line(line):
    line=unicodedata.normalize('NFKC',line)
    line=re.sub(r'[\u200b\ufeff\x00]','',line).strip()
    # Chinese character spacing often comes from justified PDF glyph positions.
    line=re.sub(r'(?<=[\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])','',line)
    return line

def heading(line):
    # Ignore decorative bullets, section numbering and enclosing brackets.
    line=re.sub(r'^\s*(?:[◆●■▶★【\[（(]|[一二三四五六七八九十\d]+[、.．)）])+\s*','',line)
    compact=re.sub(r'\s','',line).lower()
    for alias,key,label in ALIASES:
        if compact==alias or compact.rstrip(':：】])）-—')==alias:
            return key,label,''
        # Only colon-delimited inline headings: avoid matching prose such as 工作经历丰富.
        if compact.startswith(alias) and compact[len(alias):].startswith((':','：','】',']')):
            pos=0;count=0
            while pos<len(line) and count<len(alias):
                if not line[pos].isspace():count+=1
                pos+=1
            return key,label,line[pos:].lstrip(':：】] \t')
    return None

def classify(text):
    fields={k:'' for k in FIELDS};fields['other']=''
    buckets={k:[] for k in HEADERS};loose=[];current=None
    warnings=[];lines=[clean_line(l) for l in text.splitlines() if l.strip()]
    for line in lines:
        h=heading(line)
        if h:
            current,label,rest=h
            if current=='other' or (current=='skills' and label in ['荣誉奖项','获奖情况','获奖经历','荣誉奖励']):buckets[current].append(label)
            if rest:buckets[current].append(rest)
        else:
            # Unknown standalone headings end the previous section, rather than swallowing it.
            compact=re.sub(r'\s','',line)
            if len(compact)<=12 and re.fullmatch(r'[\u4e00-\u9fff]+(?:经历|背景|评价|信息|情况|技能|证书)',compact):
                current='other';buckets[current].append(line)
            elif current:buckets[current].append(line)
            else:loose.append(line)
    # Name needs evidence; do not substitute a university/company if no person is found.
    explicit=next((re.search(r'(?:姓名|name)\s*[:：]\s*([\u4e00-\u9fff·]{2,8}|[A-Za-z][A-Za-z .-]{1,35})',l,re.I) for l in lines if re.search(r'(?:姓名|name)\s*[:：]',l,re.I)),None)
    if explicit:fields['name']=explicit.group(1).strip()
    else:
        excluded=r'大学|学院|学校|公司|银行|事务所|专业|本科|硕士|博士|简历|求职|背景|经历|技能|姓名|信息|教育|政治|群众|党员|实习|金融|科技|管理'
        for line in loose[:8]:
            if re.fullmatch(r'[\u4e00-\u9fff·]{2,4}',line) and not re.search(excluded,line):fields['name']=line;break
    if not fields['name']:warnings.append('未能可靠识别姓名，请手动填写；学校和公司名称不会作为姓名。')
    contacts=[]
    # Extract contact tokens across all sections, as PDF extraction order may vary.
    for line in lines:
        compact=re.sub(r'\s','',line)
        for match in re.finditer(r'(?<!\d)(?:\+?86[- ]?)?1[3-9]\d{9}(?!\d)|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}',compact):
            value=match.group().removeprefix('E-mail:').removeprefix('Email:')
            if value not in contacts:contacts.append(value)
    fields['contact']=' · '.join(contacts)
    remaining=[]
    for line in loose:
        compact=re.sub(r'\s','',line)
        if line==fields['name'] or re.match(r'^(姓名|name)\s*[:：]',line,re.I) or re.fullmatch(r'(个人)?简历|resume|curriculum vitae',line,re.I):continue
        if re.search(r'@|1[3-9]\d{9}',compact):
            # Preserve any additional address/intention information in the unclassified area.
            if re.search(r'地址|城市|意向|所在地',line):remaining.append(line)
            continue
        if re.search(r'大学|学院|本科|硕士|博士|GPA|主修|专业[:：]|学士|相关课程',line,re.I):buckets['education'].append(line)
        else:remaining.append(line)
    # Never discard text that cannot be assigned with confidence.
    if remaining:
        buckets['other'].extend(['待核对内容']+remaining)
        warnings.append('部分内容缺少明确标题，已放入“其他经历与待核对内容”，请核对归属。')
    for key,value in buckets.items():fields[key]='\n'.join(value).strip()
    for key,label in [('education','教育背景'),('work','实习经历'),('project','项目经历')]:
        if not fields[key]:warnings.append('未识别到'+label+'，请检查原文标题或补充对应内容。')
    return {'text':text,'fields':fields,'warnings':warnings,'unassigned':'\n'.join(remaining)}

def extract(data):
    ext=data.get('ext','').lower()
    if ext not in ['docx','pdf','txt']:raise ValueError('仅支持 DOCX、文字型 PDF 和 TXT；DOC 请先另存为 DOCX')
    raw=base64.b64decode(data.get('data',''),validate=True)
    if not raw or len(raw)>10*1024*1024:raise ValueError('文件为空或超过 10 MB')
    if ext=='pdf':
        from pypdf import PdfReader
        if not raw.startswith(b'%PDF'):raise ValueError('不是有效的 PDF')
        reader=PdfReader(io.BytesIO(raw))
        if reader.is_encrypted:raise ValueError('请先解密 PDF 后上传')
        if len(reader.pages)>40:raise ValueError('最多解析 40 页简历')
        # Coordinate-based reading avoids content-stream order and font-map issues.
        try:
            import pymupdf
            with pymupdf.open(stream=raw,filetype='pdf') as document:
                text='\n'.join(page.get_text('text',sort=True) for page in document)
        except ImportError:
            text=''
        if len(text.strip())<15:
            text='\n'.join(page.extract_text() or '' for page in reader.pages)

    elif ext=='docx':
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            if sum(i.file_size for i in z.infolist())>40*1024*1024:raise ValueError('Word 解压内容过大')
            xml=z.read('word/document.xml')
            if b'<!DOCTYPE' in xml or b'<!ENTITY' in xml:raise ValueError('不支持此 Word 内容')
            root=ET.fromstring(xml);ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
            text='\n'.join(''.join(t.text or '' for t in p.findall('.//w:t',ns)) for p in root.findall('.//w:p',ns))
    else:
        try:text=raw.decode('utf-8-sig')
        except UnicodeDecodeError:text=raw.decode('gb18030')
    text=text.replace('\x00','').strip()
    if len(text)<15:raise ValueError('未提取到足够文字；扫描件不支持，请上传文字型 PDF 或 DOCX')
    if len(text)>60000:raise ValueError('简历文字超过 60000 字，请精简文件')
    return classify(text)
if __name__=='__main__':
    try:print(json.dumps(extract(json.load(sys.stdin)),ensure_ascii=False))
    except Exception as e:print(json.dumps({'error':str(e) if isinstance(e,ValueError) else '文件损坏、格式不支持或解析依赖缺失'},ensure_ascii=False));sys.exit(1)
