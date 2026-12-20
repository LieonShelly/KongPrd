import { useEffect, useRef } from 'react'
import { rgb } from './data'

export default function FusionPage({ words, full, done }: {words:string[], full:boolean, done:()=>void}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      done()
      return
    }
    const colors = words.map(word => ({rgb:rgb(word).split(',').map(Number)}))
    const size=192, img=ctx.createImageData(size,size), n=colors.length
 const sigma=Math.max(.065,Math.min(.18,.30*Math.sin(Math.PI/n)+.04));
 const spots=colors.map(({rgb},j)=>{const a=2*Math.PI*j/n+2.8;return {rgb,x:.5+.275*Math.cos(a),y:.5+.275*Math.sin(a)}});
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(y+.5)/size;let total=0,r=0,g=0,b=0;
  for(const p of spots){const d=(u-p.x)**2+(v-p.y)**2,w=Math.exp(-d/(2*sigma*sigma));total+=w;r+=w*p.rgb[0];g+=w*p.rgb[1];b+=w*p.rgb[2]}
  const k=4*(y*size+x);img.data[k]=Math.round(r/total);img.data[k+1]=Math.round(g/total);img.data[k+2]=Math.round(b/total);img.data[k+3]=255;
    }
    ctx.putImageData(img,0,0)
    const timer = setTimeout(done,full ? 4050 : 3000)
    return () => clearTimeout(timer)
  },[words,full,done])
  return <div className={full ? 'ci-fusion full' : 'ci-fusion'}>
    {words.map((w,i) => <i key={w} style={{backgroundColor:'rgb('+rgb(w)+')',rotate:360*i/words.length+'deg'}} />)}
    <canvas width="192" height="192" ref={canvas}/>
  </div>
}
