import { generatePaintMarks } from "../shared/seeded-random";
export class PaintEngine {
  private ctx: CanvasRenderingContext2D; private mask: HTMLCanvasElement; private mctx: CanvasRenderingContext2D;
  private image = new Image(); private raf = 0; private start = 0;
  constructor(private canvas: HTMLCanvasElement, private seed: string, private fraction: number, private prior: number, private duration: number, private fallback = false) {
    this.ctx = canvas.getContext("2d")!; this.mask = document.createElement("canvas"); this.mctx = this.mask.getContext("2d")!;
  }
  async load(url: string) {
    if (!this.fallback && url) {
      this.image.crossOrigin = "anonymous";
      await new Promise<void>((resolve, reject) => { this.image.onload = () => resolve(); this.image.onerror = () => reject(); this.image.src = url; }).catch(() => { this.fallback = true; });
    }
    this.resize(); window.addEventListener("resize", () => this.resize()); this.start = performance.now(); this.draw(this.start);
  }
  private resize() { const dpr = Math.min(devicePixelRatio, 2), rect = this.canvas.getBoundingClientRect(); this.canvas.width = this.mask.width = rect.width * dpr; this.canvas.height = this.mask.height = rect.height * dpr; }
  private mark(m: ReturnType<typeof generatePaintMarks>[number], w: number, h: number) {
    const x=m.x*w,y=m.y*h,rx=m.rx*w,ry=m.ry*h; this.mctx.save(); this.mctx.translate(x,y); this.mctx.rotate(m.rotation); this.mctx.globalAlpha=m.alpha;
    if(m.kind===1){this.mctx.fillRect(-rx,-ry,rx*2,ry*2)} else {this.mctx.beginPath(); this.mctx.ellipse(0,0,rx,ry,0,0,Math.PI*2); this.mctx.fill()}
    if(m.kind>=2) for(let i=0;i<5;i++){this.mctx.globalAlpha=.2;this.mctx.beginPath();this.mctx.arc((i-2)*rx*.3,Math.sin(i)*ry,Math.max(2,ry*.35),0,Math.PI*2);this.mctx.fill()}
    this.mctx.restore();
  }
  private draw = (now: number) => {
    const w=this.canvas.width,h=this.canvas.height, marks=generatePaintMarks(this.seed), target=Math.floor(marks.length*this.fraction), base=Math.floor(marks.length*this.prior);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches, p=reduced?1:Math.min(1,(now-this.start)/this.duration), count=Math.floor(base+(target-base)*(1-Math.pow(1-p,3)));
    this.mctx.clearRect(0,0,w,h); this.mctx.fillStyle="#fff"; for(let i=0;i<count;i++) this.mark(marks[i],w,h);
    this.ctx.clearRect(0,0,w,h); this.ctx.save(); if(this.fallback){const g=this.ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,"#c94b35");g.addColorStop(.5,"#407a76");g.addColorStop(1,"#d2a65a");this.ctx.fillStyle=g;this.ctx.fillRect(0,0,w,h)} else {const scale=Math.min(w/this.image.naturalWidth,h/this.image.naturalHeight),iw=this.image.naturalWidth*scale,ih=this.image.naturalHeight*scale;this.ctx.drawImage(this.image,(w-iw)/2,(h-ih)/2,iw,ih)}
    this.ctx.globalCompositeOperation="destination-in"; this.ctx.drawImage(this.mask,0,0); this.ctx.restore();
    if(p<1) this.raf=requestAnimationFrame(this.draw);
  };
  destroy(){cancelAnimationFrame(this.raf)}
}
