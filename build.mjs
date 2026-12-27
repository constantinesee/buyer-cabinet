// Собирает готовую страницу из content.json. Запуск: node build.mjs
import fs from 'node:fs';
const c=JSON.parse(fs.readFileSync('content.json','utf8')), out='public';
const get=p=>p.split('.').reduce((o,k)=>o[k],c);
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const nb=s=>esc(s).replace(/(^|[\s(«])([А-Яа-яЁё]{1,2}) (?=\S)/g,'$1$2\u00a0').replace(/ –/g,'\u00a0–').replace(/(\d) (?=[\dа-я₽])/g,'$1\u00a0');
const T=(tag,p,cls='',attr='')=>`<${tag}${cls?` class="${cls}"`:''}${attr?' '+attr:''} data-k="${p}">${nb(get(p))}</${tag}>`;
const each=(p,f)=>get(p).map((x,i)=>f(`${p}.${i}`,x,i)).join('');
const btn=(where,cls='')=>`<a class="btn ${cls}" href="#zayavka" data-cta="${where}">${esc(c.cta)}</a>`;
const pic=(n,w,h,alt,cls='',sizes='100vw',eager)=>`<img class="${cls}" src="img/${n}.webp" srcset="img/${n}-s.webp ${Math.round(w/2)}w, img/${n}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
const table=(cls,eager,alt)=>`<div class="table ${cls}">${pic('chair',2400,1000,'','chair','(max-width:760px) 250vw,110vw',eager)}${pic('table',2400,1000,alt,'','(max-width:760px) 250vw,110vw',eager)}`;
const seats=[[22.8,24],[36.4,24],[50,24],[63.6,24],[77.2,24],[93.5,47.5],[77.2,71],[63.6,81],[50,71],[36.4,71],[22.8,71],[9,47.5]];
const FREE=7; let m=-1;
const ld={"@context":"https://schema.org","@type":"FAQPage",mainEntity:c.faq.items.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))};
const f=c.form.fields, inp=(k,type='text',ac='')=>`<label class="f"><span data-k="form.fields.${k}.0">${esc(f[k][0])}</span><input name="${k}" type="${type}" ${ac?`autocomplete="${ac}"`:''} placeholder="${esc(f[k][1])}" required maxlength="160"><em class="err"></em></label>`;
const html=`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.seo.title)}</title><meta name="description" content="${esc(c.seo.description)}"><link rel="canonical" href="${c.seo.url}/">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(c.seo.title)}"><meta property="og:description" content="${esc(c.seo.description)}"><meta property="og:image" content="${c.seo.url}/img/og.jpg"><meta property="og:url" content="${c.seo.url}/"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#e2e9e5"><link rel="icon" href="img/icon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/tenor-cyr.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/golos-cyr.woff2" as="font" type="font/woff2" crossorigin>
<style>${fs.readFileSync('src/style.css','utf8')}</style><script type="application/ld+json">${JSON.stringify(ld)}</script></head><body>
<a class="skip" href="#main">К содержанию</a>
<p class="notice" data-k="notice">${nb(c.notice)}</p>
<header class="top"><a class="logo" href="#main" aria-label="Двенадцать, в начало">Двенадцать</a>
<button class="burger" aria-expanded="false" aria-controls="menu">Меню</button>
<nav id="menu" aria-label="Разделы">${c.menu.map(([t,h])=>`<a href="#${h}">${t}</a>`).join('')}${btn('header','small')}</nav></header>
<main id="main">
<section class="hero"><div class="wrap"><div class="hero-t">${T('h1','hero.title')}</div><div class="hero-s">${T('p','hero.text')}<div class="acts">${btn('hero')}<a class="link" href="#vstuplenie" data-k="hero.more">${nb(c.hero.more)}</a></div></div></div>
${table('t-hero',true,'Накрытый стол на двенадцать мест, вид сверху. Один стул отодвинут')}</div></section>
<section class="about wrap" id="klub">${T('h2','about.title')}<div class="about-p">${each('about.text',p=>T('p',p))}</div>
<dl class="who">${each('about.who',p=>`<div>${T('dt',p+'.0')}${T('dd',p+'.1')}</div>`)}</dl></section>
<section class="film"><video poster="img/poster.webp" muted loop playsinline preload="none" aria-label="Стол со свечами, камера медленно движется вдоль него"><source src="img/film.mp4" type="video/mp4"></video><div class="film-b wrap">${T('p','film.caption')}<button class="pause" type="button">Остановить видео</button></div></section>
<section class="ben" id="chlenstvo"><div class="wrap ben-g"><div class="ben-pic">${pic('det',1500,1000,'Тарелка, свечи и бокал на дубовом столе','','(max-width:900px) 100vw,45vw')}</div><div>${T('h2','benefits.title')}<ul>${each('benefits.items',p=>`<li>${T('h3',p+'.0')}${T('p',p+'.1')}</li>`)}</ul>${btn('benefits')}</div></div></section>
<section class="fmt wrap" id="formaty">${T('h2','formats.title')}<table><thead><tr>${each('formats.head',p=>T('th',p,'','scope="col"'))}</tr></thead><tbody>${each('formats.items',(p)=>`<tr>${T('th',p+'.0','','scope="row"')}${[1,2,3].map(i=>`<td data-h="${esc(c.formats.head[i])}"><span data-k="${p}.${i}">${nb(get(p+'.'+i))}</span></td>`).join('')}</tr>`)}</tbody></table></section>
<section class="mem" id="uchastniki"><div class="wrap mem-h">${T('h2','members.title')}${T('p','members.text')}</div>
<div class="mem-s">${table('t-mem',false,'Стол, вид сверху')}<div class="seats">${seats.map(([x,y],i)=>{const free=i===FREE;if(!free)m++;const p=free?'members.free':`members.items.${m}`;return `<button type="button" style="left:${x}%;top:${y}%" class="${free?'is-free':''}" aria-pressed="false" data-p="${p}" aria-label="${esc(get(p)[0])}"></button>`}).join('')}</div></div></div>
<div class="wrap"><div class="card" aria-live="polite"><h3></h3><dl><div><dt>${esc(c.members.give)}</dt><dd></dd></div><div><dt>${esc(c.members.ask)}</dt><dd></dd></div></dl><div class="nav"><button type="button" data-d="-1">Предыдущий</button><button type="button" data-d="1">Следующий</button></div></div></div></section>
<section class="ev wrap" id="vstrechi">${T('h2','events.title')}<ul>${each('events.items',p=>`<li>${T('time',p+'.0')}<div>${T('h3',p+'.2')}<p>${`<span data-k="${p}.1">${nb(get(p+'.1'))}</span>, <span data-k="${p}.3">${nb(get(p+'.3'))}</span>`}</p></div></li>`)}</ul>${btn('events','line')}</section>
<section class="rev"><div class="wrap">${T('h2','reviews.title')}<div class="rev-g">${each('reviews.items',p=>`<figure>${T('blockquote',p+'.0')}<figcaption>${T('span',p+'.1')}<small>${esc(c.reviews.label)}</small></figcaption></figure>`)}</div></div></section>
<section class="terms wrap" id="usloviya">${T('h2','terms.title')}<div class="terms-g"><div class="price">${T('strong','terms.price')}${T('span','terms.per')}<ul>${each('terms.incl',p=>T('li',p))}</ul>${btn('terms')}</div><div class="side"><dl><div>${T('dt','terms.extra.0')}${T('dd','terms.extra.1')}</div><div>${T('dt','terms.extra2.0')}${T('dd','terms.extra2.1')}</div></dl>${T('h3','terms.need')}<ul>${each('terms.needs',p=>T('li',p))}</ul></div></div></section>
<section class="steps" id="vstuplenie"><div class="wrap steps-g"><div class="steps-pic">${pic('seat',1100,1360,'Отодвинутый стул у стола со свечами','','(max-width:900px) 100vw,42vw')}</div><div>${T('h2','steps.title')}<ol>${each('steps.items',p=>`<li>${T('h3',p+'.0')}${T('p',p+'.1')}</li>`)}</ol></div></div></section>
<section class="faq wrap" id="voprosy">${T('h2','faq.title')}<div>${each('faq.items',p=>`<details><summary data-k="${p}.0">${nb(get(p+'.0'))}</summary>${T('p',p+'.1')}</details>`)}</div></section>
<section class="apply" id="zayavka"><div class="apply-t">${table('t-form',false,'')}</div></div><div class="wrap apply-g"><div class="apply-h">${T('h2','form.title')}${T('p','form.text')}</div>
<form novalidate>${inp('name','text','name').replace('class="f"','class="f wide"')}${inp('contact','text')}${inp('company','text','organization')}<label class="f"><span data-k="form.fields.role.0">${esc(f.role[0])}</span><select name="role" required><option value="">Выберите</option>${c.form.roles.map(r=>`<option>${r}</option>`).join('')}</select><em class="err"></em></label>${inp('city','text','address-level2')}<label class="f wide"><span data-k="form.fields.goal.0">${esc(f.goal[0])}</span><textarea name="goal" rows="3" required maxlength="1200" placeholder="${esc(f.goal[1])}"></textarea><em class="err"></em></label>
<label class="hp" aria-hidden="true">Сайт<input name="website" tabindex="-1" autocomplete="off"></label>
<label class="ok wide"><input type="checkbox" name="consent" required><span data-k="form.consent">${nb(c.form.consent)}</span><em class="err"></em></label>
<div class="wide"><button class="btn" type="submit">${esc(c.cta)}</button><p class="fail" role="alert"></p></div></form>
<div class="done" tabindex="-1" hidden>${T('h3','form.done')}${T('p','form.doneText')}${T('p','form.demo','demo')}</div></div></section>
</main>
<footer id="kontakty"><div class="wrap"><p class="big">Двенадцать</p><div>${T('h2','contacts.title')}<a href="mailto:${c.contacts.mail}" data-k="contacts.mail">${c.contacts.mail}</a>${T('p','contacts.city')}</div><p class="by">Дизайн и разработка: Константин Алешин. Все изображения и видео созданы для этого сайта в 3D.</p></div></footer>
<script id="content" type="application/json">${JSON.stringify(c).replace(/</g,'\\u003c')}</script><script>${fs.readFileSync('src/app.js','utf8')}</script></body></html>`;
fs.rmSync(out,{recursive:true,force:true}); fs.cpSync('static',out,{recursive:true}); fs.writeFileSync(out+'/index.html',html);
fs.writeFileSync(out+'/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${c.seo.url}/sitemap.xml\n`);
fs.writeFileSync(out+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${c.seo.url}/</loc></url></urlset>`);
console.log('Готово:',(html.length/1024).toFixed(0)+' КБ');
