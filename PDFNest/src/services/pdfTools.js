import { PDFDocument, degrees } from 'pdf-lib'
import * as pdfjsLib from 'pdfjs-dist'
import JSZip from 'jszip'
import mammoth from 'mammoth'
import { jsPDF } from 'jspdf'
import * as XLSX from '@e965/xlsx'
import { Document, Packer, Paragraph, TextRun } from 'docx'
import { saveAs } from 'file-saver'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

export const readBytes = file => file.arrayBuffer()
export const sizeLabel = bytes => `${(bytes / 1048576).toFixed(bytes > 1048576 ? 2 : 3)} MB`
export const downloadBlob = (data, name, type='application/pdf') => saveAs(data instanceof Blob ? data : new Blob([data], { type }), name)
export const downloadZip = async (entries, name) => { const zip=new JSZip(); entries.forEach(e=>zip.file(e.name,e.data)); saveAs(await zip.generateAsync({type:'blob'}),name) }

export function parseRanges(value, pageCount) {
  if (!value?.trim()) throw new Error('Enter a page range, for example 1-3,5.')
  const groups=value.split(',').map(v=>v.trim()).filter(Boolean).map(part=>{
    const match=part.match(/^(\d+)(?:-(\d+))?$/); if(!match) throw new Error(`Invalid range: ${part}`)
    const start=Number(match[1]),end=Number(match[2]||match[1]); if(start<1||end<start||end>pageCount) throw new Error(`Range ${part} is outside this ${pageCount}-page PDF.`)
    return Array.from({length:end-start+1},(_,i)=>start+i-1)
  }); return groups
}

export async function mergePdfs(files){const out=await PDFDocument.create();for(const f of files){const src=await PDFDocument.load(await readBytes(f));const pages=await out.copyPages(src,src.getPageIndices());pages.forEach(p=>out.addPage(p))}return out.save({useObjectStreams:true})}
export async function splitPdf(file,ranges){const src=await PDFDocument.load(await readBytes(file));const groups=parseRanges(ranges,src.getPageCount());return Promise.all(groups.map(async(indices,i)=>{const out=await PDFDocument.create();(await out.copyPages(src,indices)).forEach(p=>out.addPage(p));return{name:`${base(file.name)}-part-${i+1}.pdf`,data:await out.save()}}))}
export async function selectPdfPages(file,pages,mode='extract'){const src=await PDFDocument.load(await readBytes(file));const selected=new Set(parseRanges(pages,src.getPageCount()).flat());const indices=mode==='remove'?src.getPageIndices().filter(i=>!selected.has(i)):src.getPageIndices().filter(i=>selected.has(i));if(!indices.length)throw new Error('The result must contain at least one page.');const out=await PDFDocument.create();(await out.copyPages(src,indices)).forEach(p=>out.addPage(p));return out.save()}
export async function rotatePdf(file,pages,angle){const doc=await PDFDocument.load(await readBytes(file));const selected=pages?.trim()?new Set(parseRanges(pages,doc.getPageCount()).flat()):new Set(doc.getPageIndices());doc.getPages().forEach((p,i)=>{if(selected.has(i))p.setRotation(degrees((p.getRotation().angle+Number(angle))%360))});return doc.save()}
export async function organizePdf(file,order,rotations={}){const src=await PDFDocument.load(await readBytes(file));const indices=parseRanges(order,src.getPageCount()).flat();const out=await PDFDocument.create();const pages=await out.copyPages(src,indices);pages.forEach((p,i)=>{if(rotations[i])p.setRotation(degrees((p.getRotation().angle+rotations[i])%360));out.addPage(p)});return out.save()}
export async function rewritePdf(file){const doc=await PDFDocument.load(await readBytes(file));return doc.save({useObjectStreams:true,addDefaultPage:false,objectsPerTick:20})}
export async function compressPdf(file){const output=await rewritePdf(file);if(output.byteLength>=file.size)throw new Error('This PDF could not be made smaller without rasterizing pages and reducing visual quality. No misleading output was created.');return output}

export async function imagesToPdf(files,{pageSize='image',orientation='auto'}={}){const doc=await PDFDocument.create();for(const file of files){const bytes=await readBytes(file);const img=file.type==='image/png'?await doc.embedPng(bytes):await doc.embedJpg(bytes);let width=img.width,height=img.height;if(pageSize==='a4'){const landscape=orientation==='landscape'||(orientation==='auto'&&width>height);[width,height]=landscape?[841.89,595.28]:[595.28,841.89]}const page=doc.addPage([width,height]);const scale=Math.min(width/img.width,height/img.height);const w=img.width*scale,h=img.height*scale;page.drawImage(img,{x:(width-w)/2,y:(height-h)/2,width:w,height:h})}return doc.save()}
async function loadPdfJs(file){const loadingTask=pdfjsLib.getDocument({data:new Uint8Array(await readBytes(file))});return{pdf:await loadingTask.promise,loadingTask}}
async function closePdfJs(pdf,loadingTask){if(typeof pdf?.cleanup==='function')pdf.cleanup();if(typeof loadingTask?.destroy==='function')await loadingTask.destroy()}
export async function pdfToImages(file,format='jpeg',quality=.9,onProgress=()=>{}){const{pdf,loadingTask}=await loadPdfJs(file),results=[];try{for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n),viewport=page.getViewport({scale:1.7}),canvas=document.createElement('canvas');canvas.width=viewport.width;canvas.height=viewport.height;await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;const blob=await new Promise(resolve=>canvas.toBlob(resolve,`image/${format}`,quality));results.push({name:`${base(file.name)}-${n}.${format==='jpeg'?'jpg':'png'}`,data:blob});canvas.width=canvas.height=0;onProgress(Math.round(n/pdf.numPages*100))}return results}finally{await closePdfJs(pdf,loadingTask)}}
export async function extractText(file,onProgress=()=>{}){const{pdf,loadingTask}=await loadPdfJs(file),pages=[];try{for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n),content=await page.getTextContent();pages.push(content.items.map(i=>i.str).join(' ').replace(/\s+/g,' ').trim());onProgress(Math.round(n/pdf.numPages*100))}return pages}finally{await closePdfJs(pdf,loadingTask)}}
export async function pdfToDocx(file,onProgress){const pages=await extractText(file,onProgress);const doc=new Document({sections:[{children:pages.flatMap((text,i)=>[new Paragraph({children:[new TextRun({text:`Page ${i+1}`,bold:true})]}),new Paragraph(text)])}]});return Packer.toBlob(doc)}
export async function pdfToXlsx(file,onProgress){const pages=await extractText(file,onProgress),wb=XLSX.utils.book_new();pages.forEach((text,i)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Extracted text'],...text.split(/\s{2,}|\n/).filter(Boolean).map(v=>[v])]),`Page ${i+1}`));return XLSX.write(wb,{bookType:'xlsx',type:'array'})}
export async function htmlToPdf(html){const host=document.createElement('div');host.style.cssText='position:fixed;left:-10000px;top:0;width:760px;background:white;color:black;padding:32px';host.innerHTML=html;document.body.appendChild(host);try{const pdf=new jsPDF({unit:'pt',format:'a4'});await pdf.html(host,{margin:[36,36,36,36],autoPaging:'text',html2canvas:{scale:.8,useCORS:true}});return pdf.output('arraybuffer')}finally{host.remove()}}
export async function docxToPdf(file){const {value,messages}=await mammoth.convertToHtml({arrayBuffer:await readBytes(file)});if(!value.trim())throw new Error('No readable DOCX content was found.');return{data:await htmlToPdf(value),warnings:messages.map(m=>m.message)}}
export async function xlsxToPdf(file){const wb=XLSX.read(await readBytes(file),{type:'array'});let html='';wb.SheetNames.forEach(name=>{html+=`<h1>${escapeHtml(name)}</h1>${XLSX.utils.sheet_to_html(wb.Sheets[name])}`});return htmlToPdf(html)}
export const base=name=>name.replace(/\.[^.]+$/,'')
const escapeHtml=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
