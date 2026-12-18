import React, { useEffect, useRef, useState } from 'react';
import { A } from './adminApi.js';
import { Field, ImageField } from './Fields.jsx';
import { SeoPanel } from './Seo.jsx';

const slugify = (s) => String(s || '').toLowerCase().trim().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function Rich({ value, onChange }) {
  const ref = useRef(null), [src, setSrc] = useState(false);
  useEffect(() => { if (ref.current && ref.current.innerHTML !== value && !src) ref.current.innerHTML = value || ''; }, [value, src]);
  const cmd = (c, v) => { ref.current.focus(); document.execCommand(c, false, v); onChange(ref.current.innerHTML); };
  const link = () => { const u = prompt('Link URL (use /contact for internal links)'); u && cmd('createLink', u); };
  const img = async () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => { const m = await A.upload(i.files[0]); const alt = prompt('Image alt text') || ''; cmd('insertHTML', `<img src="${m.url}" alt="${alt.replace(/"/g, '')}">`); }; i.click(); };
  const B = ({ l, f, t }) => <button type="button" title={t} onMouseDown={(e) => { e.preventDefault(); f(); }}>{l}</button>;
  return (<div className="rich"><div className="rich-bar">
    <B l="H2" t="Heading 2" f={() => cmd('formatBlock', 'H2')} /><B l="H3" t="Heading 3" f={() => cmd('formatBlock', 'H3')} /><B l="¶" t="Paragraph" f={() => cmd('formatBlock', 'P')} />
    <B l={<b>B</b>} f={() => cmd('bold')} /><B l={<i>I</i>} f={() => cmd('italic')} /><B l="• List" f={() => cmd('insertUnorderedList')} /><B l="1. List" f={() => cmd('insertOrderedList')} /><B l="❝" t="Quote" f={() => cmd('formatBlock', 'BLOCKQUOTE')} /><B l="Link" f={link} /><B l="Image" f={img} />
    <button type="button" className={src ? 'on' : ''} onClick={() => setSrc(!src)}>&lt;/&gt;</button></div>
    {src ? <textarea className="rich-src" value={value} onChange={(e) => onChange(e.target.value)} /> : <div ref={ref} className="rich-area prose" contentEditable suppressContentEditableWarning onInput={() => onChange(ref.current.innerHTML)} />}</div>);
}

export default function BlogEditor({ id, back }) {
  const [p, setP] = useState(id === 'new' ? { title: '', slug: '', excerpt: '', content: '', featuredImage: '', featuredImageAlt: '', category: '', tags: [], author: 'Handover Crew', status: 'draft', publishAt: '', seo: { metaTitle: '', metaDescription: '', focusKeyword: '', canonical: '', ogTitle: '', ogDescription: '', ogImage: '', robots: 'index,follow', schemaType: 'BlogPosting' } } : null);
  const [msg, setMsg] = useState(''), [slugTouched, setTouched] = useState(id !== 'new'), [tagsText, setTags] = useState(null);
  useEffect(() => { if (id !== 'new') A.get('/posts/' + id).then((x) => { setP(x); setTags((x.tags || []).join(', ')); }); }, [id]);
  if (!p) return <p>Loading…</p>;
  const set = (k, v) => setP((x) => ({ ...x, [k]: v, ...(k === 'title' && !slugTouched ? { slug: slugify(v) } : {}) }));
  const save = async (status) => {
    const body = { ...p, status: status || p.status };
    try { const r = id === 'new' ? await A.post('/posts', body) : await A.put('/posts/' + id, body); setP(r); setMsg(status === 'published' ? 'Published ✓' : 'Saved ✓'); if (id === 'new') location.hash = '#/blog/' + r.id; } catch (e) { setMsg(e.message); } setTimeout(() => setMsg(''), 3000);
  };
  return (<><div className="bar"><h1>{id === 'new' ? 'New blog post' : 'Edit blog post'}</h1><div className="bar-r">{msg && <span className="ok">{msg}</span>}<button className="abtn ghost" onClick={back}>← All posts</button>{p.status === 'published' && <a className="abtn ghost" href={'/blog/' + p.slug} target="_blank" rel="noreferrer">View</a>}<button className="abtn ghost" onClick={() => save('draft')}>Save draft</button><button className="abtn" onClick={() => save('published')}>{p.status === 'published' ? 'Update' : 'Publish'}</button></div></div>
    <div className="editor-cols"><div>
      <section className="card"><div className="fld"><label>Title</label><input className="big" value={p.title} onChange={(e) => set('title', e.target.value)} placeholder="Post title" /></div>
        <div className="fld"><label>URL slug <small>/blog/{p.slug || '…'}</small></label><input value={p.slug} onChange={(e) => { setTouched(true); setP({ ...p, slug: slugify(e.target.value) }); }} /></div>
        <div className="fld"><label>Excerpt (shown in blog list)</label><textarea rows="2" value={p.excerpt} onChange={(e) => set('excerpt', e.target.value)} /></div>
        <div className="fld"><label>Content</label><Rich value={p.content} onChange={(v) => set('content', v)} /></div></section>
      <section className="card"><h2>SEO (Yoast-style)</h2><SeoPanel seo={p.seo} onChange={(s) => set('seo', s)} url={'/blog/' + p.slug} title={p.title} content={p.content} slugv={p.slug} excerpt={p.excerpt} image={p.featuredImage} alt={p.featuredImageAlt}
        extra={<Field f={{ label: 'Schema type', type: 'select', options: ['BlogPosting', 'Article', 'NewsArticle', 'HowTo'] }} value={p.seo.schemaType} onChange={(v) => set('seo', { ...p.seo, schemaType: v })} />} /></section>
    </div><aside>
      <section className="card"><h2>Publish</h2><Field f={{ label: 'Status', type: 'select', options: ['draft', 'published'] }} value={p.status} onChange={(v) => set('status', v)} />
        <div className="fld"><label>Publish date (optional, future = scheduled)</label><input type="datetime-local" value={p.publishAt ? new Date(new Date(p.publishAt) - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''} onChange={(e) => set('publishAt', e.target.value ? new Date(e.target.value).toISOString() : '')} /></div>
        <Field f={{ label: 'Author', type: 'text' }} value={p.author} onChange={(v) => set('author', v)} /></section>
      <section className="card"><h2>Featured image</h2><ImageField value={p.featuredImage} onChange={(v) => set('featuredImage', v)} /><Field f={{ label: 'Alt text', type: 'text' }} value={p.featuredImageAlt} onChange={(v) => set('featuredImageAlt', v)} /></section>
      <section className="card"><h2>Category & tags</h2><Field f={{ label: 'Category', type: 'text' }} value={p.category} onChange={(v) => set('category', v)} /><Field f={{ label: 'Tags (comma separated)', type: 'text' }} value={tagsText ?? (p.tags || []).join(', ')} onChange={(v) => { setTags(v); set('tags', v.split(',').map((x) => x.trim()).filter(Boolean)); }} /></section>
    </aside></div></>);
}
