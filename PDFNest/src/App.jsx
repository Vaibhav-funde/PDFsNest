import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, Combine, FileArchive, FileImage, FileText, Image, LockKeyhole, Menu, Moon, Search, ShieldCheck, Sparkles, Sun, X, Zap } from 'lucide-react'
import './index.css'
import { toolCatalog } from './data/toolCatalog'

const ToolPageLazy=lazy(()=>import('./components/ToolPage'))
function ToolPage(props){return <Suspense fallback={<main className="tool-page"><div className="container"><p>Loading PDF workspace…</p></div></main>}><ToolPageLazy {...props}/></Suspense>}

const categories = ['All tools', 'Organize', 'Optimize', 'Convert']
const iconMap={Organize:Combine,Optimize:FileArchive,'Convert to PDF':FileImage,'Convert from PDF':Image}
const tools=toolCatalog.map((tool,i)=>({...tool,desc:tool.description,icon:iconMap[tool.category]||FileText,tone:['violet','blue','mint','rose','amber'][i%5]}))

function useTheme(){
  const [dark,setDark]=useState(()=>localStorage.getItem('pdfsnest-theme')==='dark')
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';localStorage.setItem('pdfsnest-theme',dark?'dark':'light')},[dark])
  return [dark,setDark]
}

function ScrollToTop(){
  const {pathname}=useLocation()
  useEffect(()=>{window.scrollTo(0,0)},[pathname])
  return null
}

const siteUrl='https://www.pdfsnest.com'
const analyticsId='G-H0L812NFNC'

function loadGoogleAnalytics(){
  if(window.gtag)return
  window.dataLayer=window.dataLayer||[]
  window.gtag=function(){window.dataLayer.push(arguments)}
  window.gtag('js',new Date())
  window.gtag('config',analyticsId,{send_page_view:false})
  const script=document.createElement('script')
  script.async=true
  script.src=`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`
  script.dataset.pdfsnestAnalytics='true'
  document.head.appendChild(script)
}

function Analytics(){
  const {pathname,search}=useLocation()
  const [consent,setConsent]=useState(()=>localStorage.getItem('pdfsnest-analytics-consent'))
  useEffect(()=>{
    if(consent==='granted')loadGoogleAnalytics()
  },[consent])
  useEffect(()=>{
    if(consent==='granted'&&window.gtag){
      window.gtag('event','page_view',{
        page_path:`${pathname}${search}`,
        page_location:window.location.href,
        page_title:document.title
      })
    }
  },[consent,pathname,search])
  const choose=value=>{
    localStorage.setItem('pdfsnest-analytics-consent',value)
    setConsent(value)
  }
  if(consent)return null
  return <aside className="analytics-consent" aria-label="Analytics consent"><div><strong>Help us improve PDFsNest</strong><p>With your permission, Google Analytics measures anonymous site usage. Your PDF files and document content are never sent to Analytics. Read our <Link to="/privacy">Privacy Policy</Link>.</p></div><div className="analytics-consent-actions"><button className="consent-reject" onClick={()=>choose('denied')}>No thanks</button><button className="button small" onClick={()=>choose('granted')}>Allow analytics</button></div></aside>
}

const pageSeo={
  '/':{title:'PDFsNest — Free Online PDF Tools',description:'Free private PDF tools that process files locally in your browser. Merge, split, compress and convert PDFs with PDFsNest.'},
  '/all-tools':{title:'Free Online PDF Tools | PDFsNest',description:'Browse free browser-based tools to merge, split, compress, organize and convert PDF files privately.'},
  '/features':{title:'Private Browser PDF Tools — Features | PDFsNest',description:'Discover local-first PDF processing, clear workflows and private browser-based document tools.'},
  '/pricing':{title:'Free PDF Tools — Pricing | PDFsNest',description:'Use supported PDFsNest browser PDF tools for free with no account or hidden processing fee.'},
  '/about':{title:'About PDFsNest — Private PDF Tools',description:'Learn how PDFsNest provides clear, local-first browser tools for common PDF and document tasks.'},
  '/contact':{title:'Contact PDFsNest Support',description:'Contact PDFsNest support to report a problem or get help with a browser-based PDF tool.'},
  '/privacy':{title:'Privacy Policy | PDFsNest',description:'Read how PDFsNest handles documents, analytics consent and information in its local-first browser PDF tools.'},
  '/terms':{title:'Terms and Conditions | PDFsNest',description:'Read the terms and conditions for using PDFsNest browser-based PDF tools.'},
  '/login':{title:'No Account Required | PDFsNest',description:'Use supported PDFsNest PDF tools without registration, cloud history or a subscription.'}
}

function Seo(){
  const {pathname}=useLocation()
  useEffect(()=>{
    const tool=toolCatalog.find(item=>pathname===`/tools/${item.slug}`)
    const keywordName=tool?.name.toLowerCase()
    const meta=tool?{
      title:tool.slug==='merge-pdf'?'Merge PDF Online Free – Combine PDF Files | PDFsNest':`${tool.name} Online Free | PDFsNest`,
      description:tool.slug==='merge-pdf'?'Merge PDF files online for free. Combine multiple PDFs in your chosen order privately in your browser—no account or server upload required.':`${tool.description} Use this free ${tool.name.toLowerCase()} tool privately in your browser without uploading files to a PDFsNest processing server.`,
      keywords:`${keywordName}, ${keywordName} online, free ${keywordName}, PDF tools, PDFsNest`
    }:{...(pageSeo[pathname]||{title:'Page Not Found | PDFsNest',description:'The requested PDFsNest page could not be found.'}),keywords:'PDF tools, merge PDF, split PDF, compress PDF, convert PDF, PDFsNest'}
    const canonical=`${siteUrl}${pathname==='/'?'':pathname}`
    document.title=meta.title
    const setMeta=(selector,attribute,value)=>{
      let element=document.head.querySelector(selector)
      if(!element){element=document.createElement('meta');document.head.appendChild(element)}
      element.setAttribute(attribute,value)
    }
    setMeta('meta[name="description"]','content',meta.description)
    setMeta('meta[name="keywords"]','content',meta.keywords)
    setMeta('meta[property="og:title"]','content',meta.title)
    setMeta('meta[property="og:description"]','content',meta.description)
    setMeta('meta[property="og:url"]','content',canonical)
    setMeta('meta[name="twitter:title"]','content',meta.title)
    setMeta('meta[name="twitter:description"]','content',meta.description)
    let link=document.head.querySelector('link[rel="canonical"]')
    if(!link){link=document.createElement('link');link.rel='canonical';document.head.appendChild(link)}
    link.href=canonical
    let schema=document.head.querySelector('script[data-pdfsnest-schema]')
    if(!schema){schema=document.createElement('script');schema.type='application/ld+json';schema.dataset.pdfsnestSchema='true';document.head.appendChild(schema)}
    const organization={'@type':'Organization','@id':`${siteUrl}/#organization`,name:'PDFsNest',url:siteUrl,logo:`${siteUrl}/apple-touch-icon.png`,email:'supportpdfnest@gmail.com'}
    const website={'@type':'WebSite','@id':`${siteUrl}/#website`,name:'PDFsNest',url:siteUrl,description:meta.description,publisher:{'@id':`${siteUrl}/#organization`}}
    const application=tool?{'@type':'WebApplication','@id':`${canonical}#application`,name:tool.name,url:canonical,description:meta.description,applicationCategory:'UtilitiesApplication',operatingSystem:'Any',isAccessibleForFree:true,offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},publisher:{'@id':`${siteUrl}/#organization`}}:null
    const faq=tool?.slug==='merge-pdf'?{'@type':'FAQPage','@id':`${canonical}#faq`,mainEntity:[['How can I merge PDF files?','Choose at least two PDFs, arrange their order and select Process file. The combined document will be available to preview and download.'],['Are my PDF files uploaded?','No. This merge workflow runs locally in supported browsers and does not upload documents to a PDFsNest processing server.'],['How many PDFs can I combine?','You can select multiple files, subject to your device memory and the 100 MB limit for each file.'],['Can I change the PDF order?','Yes. Use the up and down controls beside each selected file before processing.']].map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}:null
    schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':[organization,website,application,faq].filter(Boolean)})
  },[pathname])
  return null
}

function Navbar({dark,setDark}){
  const [open,setOpen]=useState(false)
  const themeButton = <button className="icon-button" onClick={()=>setDark(!dark)} aria-label="Toggle theme">{dark?<Sun/>:<Moon/>}</button>
  return <header className="nav-wrap"><nav className="nav container" aria-label="Primary navigation">
    <Link className="brand" to="/"><span className="brand-mark"><FileText size={21}/></span>PDFs<span>Nest</span></Link>
    <div className="mobile-actions">
      {themeButton}
      <button className="icon-button menu-button" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>
    </div>
    <div className={`nav-links ${open?'open':''}`}>{[['Tools','/all-tools'],['Features','/features'],['Pricing','/pricing'],['About','/about'],['Login','/login']].map(([l,p])=><NavLink key={p} to={p} onClick={()=>setOpen(false)}>{l}</NavLink>)}{themeButton}<a className="button small" href="/#tools">Get started</a></div>
  </nav></header>
}

// Homepage upload is intentionally disabled; uploads belong to individual tools.
function UploadBox(){return null}

function ToolSection(){
  const [query,setQuery]=useState(''),[category,setCategory]=useState('All tools')
  const filtered=useMemo(()=>tools.filter(t=>(category==='All tools'||t.category===category||(category==='Convert'&&t.category.startsWith('Convert')))&&(`${t.name} ${t.desc}`).toLowerCase().includes(query.toLowerCase())),[query,category])
  return <section className="section container" id="tools"><div className="section-heading"><span className="kicker">Toolbox</span><h2>One calm place for every PDF task</h2><p>Choose a tool to open its real browser-side workspace.</p></div><div className="tool-controls"><label className="search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tools" aria-label="Search tools"/></label><div className="chips">{categories.map(c=><button className={category===c?'active':''} onClick={()=>setCategory(c)} key={c}>{c}</button>)}</div></div>{filtered.length?<div className="tool-grid">{filtered.map(t=>{const Icon=t.icon;return <Link className="tool-card" to={`/tools/${t.slug}`} key={t.name}><div className={`tool-icon ${t.tone}`}><Icon/></div><div><span className="tool-category">{t.category}</span><h3>{t.name}</h3><p>{t.desc}</p></div></Link>})}</div>:<div className="empty"><Search/><h3>No tools found</h3><p>Try another search or category.</p><button className="text-button" onClick={()=>{setQuery('');setCategory('All tools')}}>Clear filters</button></div>}</section>
}

function FAQ(){const items=[['Are my files uploaded?','The planned tools prioritize local browser processing. Each tool will clearly explain its handling.'],['Is PDFsNest free?','This frontend project has no paid plan or checkout.'],['Do the PDF tools work now?','This delivery covers setup and the responsive homepage. Tool cards honestly show their implementation phase.'],['Which browsers are supported?','The homepage supports current Chrome, Edge, Firefox, and Safari.']];return <section className="section container faq"><div><span className="kicker">Questions, answered</span><h2>Good tools should be clear.</h2><p>What the current frontend does—and what comes next.</p></div><div>{items.map(([q,a],i)=><details key={q} open={i===0}><summary>{q}<ChevronDown/></summary><p>{a}</p></details>)}</div></section>}

function Home({notify}){return <main><section className="hero"><div className="hero-orb one"/><div className="hero-orb two"/><div className="container hero-grid"><motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.55}}><div className="eyebrow"><Sparkles size={16}/> Private, practical PDF tools</div><h1>Your documents.<br/><span>Your browser.</span><br/>Your control.</h1><p className="hero-copy">A focused workspace for everyday PDF tasks—designed to process files locally whenever the browser allows it.</p><div className="hero-points"><span><Check/> No account required</span><span><Check/> Clear workflows</span></div></motion.div><motion.div initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}} transition={{delay:.15,duration:.5}}><UploadBox notify={notify}/></motion.div></div></section><section className="trust"><div className="container trust-row"><span><ShieldCheck/> Local-first processing</span><span><Zap/> Fast browser workflows</span><span><LockKeyhole/> Privacy by design</span></div></section><ToolSection/><section className="section soft"><div className="container privacy-grid"><div className="privacy-art"><div className="doc doc-one"><FileText/><span/><span/><span/></div><div className="doc doc-two"><ShieldCheck/></div><div className="orbit"/></div><div><span className="kicker">Built differently</span><h2>Private by default, simple by design</h2><p>When a tool can run locally, your document does not need to leave your device.</p><ul className="check-list"><li><Check/> Visible status and honest limitations</li><li><Check/> No hidden upload claims</li><li><Check/> Download directly to your device</li></ul><Link className="inline-link" to="/features">Explore the approach <ArrowRight/></Link></div></div></section><section className="section container"><div className="section-heading centered"><span className="kicker">How it works</span><h2>From file to finished in three steps</h2></div><div className="steps">{[['01','Choose a tool','Pick a focused workflow.'],['02','Work locally','Review options in the browser.'],['03','Download','Save the result to your device.']].map(([n,h,p])=><article key={n}><span>{n}</span><h3>{h}</h3><p>{p}</p></article>)}</div></section><section className="section testimonial-section"><div className="container"><div className="section-heading centered"><span className="kicker">Illustrative feedback</span><h2>The experience we are designing for</h2><p>Clearly marked samples—not claims from real customers.</p></div><div className="quote-grid">{[['“I always know where my file is.”','Sample user · Freelancer'],['“Focused instead of crowded.”','Sample user · Student'],['“The privacy language is clear.”','Sample user · Small business']].map(([q,a])=><blockquote key={a}><Sparkles/><p>{q}</p><cite>{a}</cite></blockquote>)}</div></div></section><FAQ/><section className="cta"><div className="container"><div><span className="kicker">Start locally</span><h2>Your next PDF task has a cleaner home.</h2></div><a className="button light" href="#tools">Explore tools <ArrowRight/></a></div></section></main>}

const pages={
  '/all-tools':{title:'All PDF tools',eyebrow:'Product',intro:'Choose from browser-based tools for organizing, optimizing and converting documents.',sections:[['Organize documents','Merge, split, extract, remove, reorder and rotate PDF pages.'],['Convert files','Create PDFs from images, DOCX, spreadsheets and HTML, or export PDF content to images and editable formats.'],['Know the limits','Tools that cannot be implemented genuinely in a frontend-only browser clearly explain their limitation instead of creating misleading files.']]},
  '/features':{title:'Features',eyebrow:'Product',intro:'Practical document workflows designed around privacy, clarity and direct downloads.',sections:[['Local-first processing','Supported operations run in your browser. Files are not sent to a PDFsNest processing server.'],['Clear controls','Every tool provides file validation, progress or processing status, errors, reset controls and real downloads.'],['Responsive interface','PDFsNest is designed for current desktop and mobile browsers, though large documents work best on devices with more memory.'],['Honest results','PDFsNest reports when a document cannot be compressed, repaired, decrypted or converted faithfully.']]},
  '/pricing':{title:'Pricing',eyebrow:'Product',intro:'PDFsNest currently provides its browser tools without a paid subscription or checkout.',notice:'There is no premium account, automatic renewal or payment collection in this version.',sections:[['Free browser tools','Supported processing features are available without creating an account.'],['No hidden processing fee','PDFsNest does not call a metered document-processing API. Your hosting provider or internet provider may still apply their own charges.'],['Future changes','If paid services are introduced later, their price and terms should be displayed before users purchase anything.']]},
  '/about':{title:'About PDFsNest',eyebrow:'Company',intro:'PDFsNest is an original, local-first workspace for common PDF and document tasks.',sections:[['Why it exists','Document tools should be easy to understand. PDFsNest focuses on direct workflows without pretending unsupported browser features are available.'],['How it works','The application uses browser-compatible open-source libraries to read, transform and download supported files on the user’s device.'],['Our principles','Privacy-conscious processing, honest limitations, accessible controls and a clean experience guide the project.'],['Project status','PDFsNest is an independently developed frontend project and is not affiliated with iLovePDF, Adobe or Microsoft.']]},
  '/contact':{title:'Contact',eyebrow:'Company',intro:'Need help with a PDFsNest tool or want to report a problem?',notice:'Email: supportpdfnest@gmail.com',sections:[['Email support','supportpdfnest@gmail.com'],['Before reporting an issue','Include the tool name, browser, device, file type, approximate file size and the exact error message. Never send confidential documents unless you trust the recipient and understand how they will be handled.'],['Technical questions','First try a current version of Chrome, Edge, Firefox or Safari, then retry with a smaller non-confidential sample file.'],['Privacy requests','Because this version has no accounts or processing server, PDFsNest normally has no server-side document to locate or delete. Hosting logs may still be controlled by the selected hosting provider.']]},
  '/privacy':{title:'Privacy policy',eyebrow:'Legal',intro:'This policy explains how the current frontend-only version of PDFsNest handles information.',notice:'Draft updated December 20, 2026. Review with a qualified professional and add the final operator identity and contact details before commercial launch.',sections:[['Files and document content','Supported tools process selected files inside the browser. PDFsNest does not intentionally upload document content to its own backend because this version has no processing backend.'],['Local browser storage','The website stores the selected light or dark theme and analytics consent choice in localStorage. Generated downloads remain on the user’s device according to browser settings.'],['Third-party resources','The website may request fonts and Google Analytics resources from Google and is delivered through the chosen hosting provider. Those providers may receive standard technical data such as IP address, browser information, requested URL and timestamps.'],['Analytics and cookies','Google Analytics loads only after a visitor selects “Allow analytics.” It measures page views, navigation and general site interactions using Measurement ID G-H0L812NFNC. PDFsNest does not send selected PDF files, document content or filenames to Analytics. Visitors can decline analytics without losing access to PDF tools.'],['Data retention','PDFsNest itself does not retain uploaded documents on a server. Browser memory is released when possible and cleared when the tab closes, but downloaded files remain until the user removes them. Google Analytics data is retained according to the property settings and Google’s applicable policies.'],['Security and children','No browser application can guarantee absolute security. PDFsNest is a general document utility and is not intentionally directed to children.'],['Your choices','Users can decline analytics, clear site storage through browser settings to reset their consent choice, avoid selecting sensitive files, and close the page to end the local session.']]},
  '/terms':{title:'Terms and conditions',eyebrow:'Legal',intro:'These draft terms govern use of the current PDFsNest demonstration.',notice:'These are project draft terms, not legal advice. Add the operator’s legal name, jurisdiction and contact details and obtain professional review before public commercial use.',sections:[['Acceptance','By using PDFsNest, users agree to these terms and the published Privacy Policy. If they do not agree, they should not use the service.'],['Permitted use','Users may process documents they own or are authorized to handle. PDFsNest must not be used for unlawful activity, infringement, malware distribution or unauthorized circumvention of document security.'],['User responsibility','Users are responsible for verifying every output, keeping backups and protecting confidential information. Browser conversions may not preserve every font, layout, form, signature, animation or spreadsheet feature.'],['Availability','Tools may change, become unavailable or behave differently across browsers and devices. There is no guarantee of uninterrupted or error-free operation.'],['No warranty','The project is provided on an as-is and as-available basis to the extent permitted by applicable law.'],['Limitation of liability','To the extent permitted by law, the project operator is not responsible for lost files, corrupted output, lost profits or indirect damages resulting from use of the service.'],['Third-party software','PDFsNest uses open-source browser libraries and may link to third-party services. Their licenses, terms and privacy practices may apply separately.'],['Changes','Material changes should be published with a revised effective date. Continued use after a change may constitute acceptance where permitted by law.']]},
  '/login':{title:'No account required',eyebrow:'Access',intro:'The current PDFsNest version processes supported files without registration.',sections:[['Why there is no login','There is no account database, cloud file history or subscription system in this frontend-only project.'],['Your files remain yours','Select a tool, process the file locally where supported, and save the result directly to your device.'],['Future accounts','If accounts are added later, PDFsNest should publish updated privacy and security information before collecting personal data.']]}
}
function InfoPage({data}){return <main className="info-page"><div className="container info-layout"><aside><span className="kicker">{data.eyebrow}</span><h1>{data.title}</h1><p className="info-intro">{data.intro}</p>{data.notice&&<div className="info-notice">{data.notice}</div>}<Link className="button" to="/">Back to homepage</Link></aside><div className="info-sections">{data.sections.map(([heading,body])=><section key={heading}><h2>{heading}</h2><p>{body==='supportpdfnest@gmail.com'?<a className="inline-link" href="mailto:supportpdfnest@gmail.com">{body}</a>:body}</p></section>)}</div></div></main>}
function Footer(){return <footer><div className="container footer-grid"><div><Link className="brand" to="/"><span className="brand-mark"><FileText size={20}/></span>PDFs<span>Nest</span></Link><p>A local-first PDF workspace built for clarity.</p></div><div><strong>Product</strong><Link to="/all-tools">Tools</Link><Link to="/features">Features</Link><Link to="/pricing">Pricing</Link></div><div><strong>Company</strong><Link to="/about">About</Link><Link to="/contact">Contact</Link><a href="https://github.com/" target="_blank" rel="noreferrer">GitHub</a></div><div><strong>Legal</strong><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div></div><div className="container footer-bottom"><span>© 2026 PDFsNest. Original frontend project.</span><span>Files first. Fuss last.</span></div></footer>}

const seoGuides={
  'merge-pdf':{heading:'Combine PDFs securely in your browser',intro:'Combine two or more PDF documents into one organized file directly in your browser. PDFsNest processes supported files locally, so your documents are not uploaded to a PDFsNest processing server.',steps:['Choose two or more PDF files.','Arrange them in the correct order.','Process, preview and download the merged PDF.'],faqs:[['How can I merge PDF files?','Choose at least two PDFs, arrange their order and select Process file.'],['Are my files uploaded?','No. Supported files are processed locally in your browser.']]},
  'split-pdf':{heading:'Split PDF pages into separate files',intro:'Extract selected page ranges from a PDF and download the results without sending the document to a PDFsNest processing server.',steps:['Choose a PDF file.','Enter page ranges such as 1-3,4-6.','Process and download the separated PDFs.']},
  'compress-pdf':{heading:'Compress PDF files with honest results',intro:'Optimize readable PDF structure in your browser. If the document cannot be made smaller without reducing visual quality, PDFsNest clearly reports that result.',steps:['Choose a PDF file.','Start the browser-based optimization.','Download the result when a smaller valid file is available.']},
  'jpg-to-pdf':{heading:'Convert JPG images to one PDF',intro:'Combine JPG photographs or scans into a downloadable PDF with configurable page size and orientation.',steps:['Choose one or more JPG images.','Select page size and orientation.','Create and download the PDF.']},
  'word-to-pdf':{heading:'Convert readable Word content to PDF',intro:'Create a PDF from readable DOCX content in your browser. Complex fonts, positioning and advanced Word features may have layout limitations.',steps:['Choose a DOCX file.','Process its readable document content.','Preview and download the generated PDF.']},
  'pdf-to-jpg':{heading:'Convert PDF pages to JPG images',intro:'Render every PDF page as a JPG image locally in your browser and download one image or a ZIP for multiple pages.',steps:['Choose a PDF file.','Render its pages as JPG images.','Download the image or ZIP result.']}
}

function ToolSeoContent({tool}){
  const guide=seoGuides[tool.slug]
  if(!guide)return null
  return <section className="container tool-seo-content" aria-label={`${tool.name} guide`}><div className="tool-guide-intro"><h2>{guide.heading}</h2><p>{guide.intro}</p></div><div className="tool-guide-grid"><article><h2>How to use {tool.name}</h2><ol>{guide.steps.map(step=><li key={step}>{step}</li>)}</ol></article><article><h3>Private browser processing</h3><p>Supported files remain in the current browser tab while the tool works.</p></article><article><h3>Free and account-free</h3><p>Use this tool without registration, a subscription or a processing fee.</p></article><article><h3>Clear downloadable results</h3><p>Review the processing status and save the generated file directly to your device.</p></article></div>{guide.faqs&&<div className="tool-faq"><h2>{tool.name} frequently asked questions</h2>{guide.faqs.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>}<nav className="related-tools" aria-label="Related PDF tools"><strong>Related tools</strong><Link to="/tools/merge-pdf">Merge PDF</Link><Link to="/tools/split-pdf">Split PDF</Link><Link to="/tools/compress-pdf">Compress PDF</Link><Link to="/all-tools">All PDF tools</Link></nav></section>
}

export default function App(){const [dark,setDark]=useTheme(),[toast,setToast]=useState(null);const notify=(message,type='success')=>{setToast({message,type});setTimeout(()=>setToast(null),3400)};return <BrowserRouter><Seo/><ScrollToTop/><Analytics/><Navbar dark={dark} setDark={setDark}/><Routes><Route path="/" element={<Home notify={notify}/>}/>{toolCatalog.map(tool=><Route key={tool.slug} path={`/tools/${tool.slug}`} element={<><ToolPage tool={tool}/><ToolSeoContent tool={tool}/></>}/>)}{Object.entries(pages).map(([path,data])=><Route key={path} path={path} element={<InfoPage data={data}/>}/>)}<Route path="*" element={<InfoPage data={{title:'Page not found',eyebrow:'404',intro:'This path has no document.',sections:[['Return home','Use the navigation or return to the homepage to continue.']]}}/>}/></Routes><Footer/>{toast&&<div className={`toast ${toast.type}`} role="status">{toast.type==='success'?<Check/>:<X/>}{toast.message}</div>}</BrowserRouter>}
