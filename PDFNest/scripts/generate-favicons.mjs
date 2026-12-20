import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const publicDir=resolve(root,'public')
mkdirSync(publicDir,{recursive:true})

function crc32(buffer){
  let crc=0xffffffff
  for(const byte of buffer){
    crc^=byte
    for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
  }
  return (crc^0xffffffff)>>>0
}

function chunk(type,data){
  const typeBuffer=Buffer.from(type)
  const length=Buffer.alloc(4);length.writeUInt32BE(data.length)
  const checksum=Buffer.alloc(4);checksum.writeUInt32BE(crc32(Buffer.concat([typeBuffer,data])))
  return Buffer.concat([length,typeBuffer,data,checksum])
}

function roundedRectMask(px,py,x,y,width,height,radius){
  const cx=Math.max(x+radius,Math.min(x+width-radius,px))
  const cy=Math.max(y+radius,Math.min(y+height-radius,py))
  return (px-cx)**2+(py-cy)**2<=radius**2
}

function makePng(size){
  const pixels=Buffer.alloc(size*size*4)
  const margin=Math.round(size*.06),radius=Math.round(size*.22)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4
    const inside=x>=margin&&x<size-margin&&y>=margin&&y<size-margin&&roundedRectMask(x,y,margin,margin,size-margin*2,size-margin*2,radius)
    if(!inside)continue
    const t=(x+y)/(size*2)
    pixels[i]=Math.round(112+(221-112)*t)
    pixels[i+1]=Math.round(66+(51-66)*t)
    pixels[i+2]=Math.round(246+(143-246)*t)
    pixels[i+3]=255
  }
  const setWhite=(x,y,alpha=255)=>{if(x<0||y<0||x>=size||y>=size)return;const i=(y*size+x)*4;pixels[i]=255;pixels[i+1]=255;pixels[i+2]=255;pixels[i+3]=alpha}
  const left=Math.round(size*.31),top=Math.round(size*.23),right=Math.round(size*.69),bottom=Math.round(size*.77),fold=Math.round(size*.12),stroke=Math.max(2,Math.round(size*.045))
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
    const border=x<left+stroke||x>right-stroke||y<top+stroke||y>bottom-stroke
    const folded=x>right-fold&&y<top+fold
    if(border&&!folded)setWhite(x,y)
  }
  for(let d=0;d<=fold;d++)for(let w=0;w<stroke;w++){
    setWhite(right-fold+d,top+d+w)
    setWhite(right-fold+d+w,top+d)
  }
  for(const yy of [.48,.59,.70]){
    const lineY=Math.round(size*yy)
    for(let y=lineY;y<lineY+stroke;y++)for(let x=Math.round(size*.39);x<=Math.round(size*.61);x++)setWhite(x,y)
  }
  const raw=Buffer.alloc((size*4+1)*size)
  for(let y=0;y<size;y++){
    const offset=y*(size*4+1);raw[offset]=0
    pixels.copy(raw,offset+1,y*size*4,(y+1)*size*4)
  }
  const header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=6
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))])
}

const png48=makePng(48)
writeFileSync(resolve(publicDir,'favicon-48.png'),png48)
writeFileSync(resolve(publicDir,'favicon-96.png'),makePng(96))
writeFileSync(resolve(publicDir,'apple-touch-icon.png'),makePng(180))

const icoHeader=Buffer.alloc(22)
icoHeader.writeUInt16LE(0,0);icoHeader.writeUInt16LE(1,2);icoHeader.writeUInt16LE(1,4)
icoHeader[6]=48;icoHeader[7]=48;icoHeader[8]=0;icoHeader[9]=0
icoHeader.writeUInt16LE(1,10);icoHeader.writeUInt16LE(32,12);icoHeader.writeUInt32LE(png48.length,14);icoHeader.writeUInt32LE(22,18)
writeFileSync(resolve(publicDir,'favicon.ico'),Buffer.concat([icoHeader,png48]))

console.log('Generated favicon-48.png, favicon-96.png, apple-touch-icon.png, and favicon.ico')
