const $ = id => document.getElementById(id)
const {files, groups, base} = LIBRARY
const size = n => {
  const i = Math.min(3,Math.floor(Math.log10(Math.max(n,1))/3))
  return Number((n / 1000**i).toFixed(1)) + ' ' + ['B','KB','MB','GB'][i]
}
function element(tag, text) {
  const node = document.createElement(tag)
  node.textContent = text
  return node
}
$('stats').textContent = new Set(files.map(f=>f.subject)).size + ' 门课程与专题 · ' + files.length + ' 份资料 · ' + size(files.reduce((n,f)=>n+f.size,0))
for (const group of groups) {
  const opt = document.createElement('optgroup')
  opt.label = group
  const subset = files.filter(f=>f.group===group)
  for (const subject of new Set(subset.map(f=>f.subject))) {
    opt.append(new Option(subject+'（'+subset.filter(f=>f.subject===subject).length+'）',subject))
  }
  if (subset.length) $('subject').append(opt)
}
for (const type of new Set(files.map(f=>f.type))) $('type').append(new Option(type,type))

function item(f) {
  const row = element('li','')
  row.className = 'resource'
  const name = f.file.split('/').pop()
  const extension = name.includes('.') ? name.split('.').pop().toUpperCase().slice(0,6) : 'FILE'
  const badge = element('span',extension)
  const kinds = {pdf:/^PDF$/, word:/^(DOC|DOCX|WPS)$/, excel:/^(XLS|XLSX|CSV|ET)$/, ppt:/^(PPT|PPTX|DPS)$/,
    image:/^(PNG|JPG|JPEG|GIF|WEBP|BMP)$/, video:/^(MP4|MOV|WEBM|AVI)$/, zip:/^(ZIP|RAR|7Z)$/}
  const kind = Object.keys(kinds).find(k => kinds[k].test(extension)) || 'other'
  badge.className = 'file-badge file-badge--' + kind
  badge.setAttribute('aria-hidden','true')
  const info = element('div','')
  info.className = 'resource__info'
  const title = element('span',name)
  title.className = 'resource__name'
  const folder = f.file.split('/').slice(1,-1).join(' / ')
  const meta = element('small',[f.subject,folder,f.type,size(f.size)].filter(Boolean).join(' · '))
  meta.className = 'resource__meta'
  info.append(title,meta)
  const actions = document.createElement('div')
  actions.className = 'resource__actions'
  const url = base + f.file.split('/').map(encodeURIComponent).join('/')
  if (/\.(pdf|png|jpe?g|gif|webp|mp4|webm|txt)$/i.test(name)) {
    const preview = element('a','预览')
    preview.className = 'resource-link resource-link--preview'
    const phone = /Android|iPhone|iPad|Mobile|MicroMessenger/i.test(navigator.userAgent)
    preview.href = phone && /\.pdf$/i.test(name) && base.startsWith('https://')
      ? 'viewer.html?f=' + encodeURIComponent(new URL(url).pathname) : url
    preview.target = '_blank'
    preview.rel = 'noopener'
    actions.append(preview)
  }
  const download = element('a','下载')
  download.className = 'resource-link resource-link--download'
  download.href = url + (base.startsWith('https://') ? '?download=1' : '')
  download.download = name
  actions.append(download)
  // 记录下载和预览次数；统计脚本加载失败时不影响使用
  for (const link of actions.children) {
    link.addEventListener('click', () =>
      window.umami?.track(link.textContent, {file:f.file, subject:f.subject}))
  }
  row.append(badge,info,actions)
  return row
}
let results, count
function more() {
  const batch = results.slice(count,count+30)
  $('list').append(...batch.map(item))
  count += batch.length
  $('more').hidden = count >= results.length
  $('shown').textContent = results.length ? `显示 ${count} / ${results.length} 份` : ''
}
function render() {
  const terms = $('q').value.trim().toLowerCase().split(/\s+/)
  const subject = $('subject').value, type = $('type').value
  results = files.filter(f=>(!subject || f.subject===subject) && (!type || f.type===type)
    && terms.every(t=>(f.subject+' '+f.file).toLowerCase().includes(t)))
  $('title').textContent = (subject || '全部资料') + ' · ' + results.length + ' 份'
  $('list').replaceChildren()
  $('empty').hidden = results.length>0
  count = 0
  more()
}
$('more').onclick = more
$('q').oninput = $('subject').onchange = $('type').onchange = render
$('reset').onclick = () => {
  $('q').value = $('subject').value = $('type').value = ''
  render()
}
render()

