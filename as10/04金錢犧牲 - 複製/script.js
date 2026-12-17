(() => {
const root = document.querySelector('.s04-chapter');
if (!root) return;

const film=root.querySelector('#s04-film'), timeline=root.querySelector('#s04-timeline'), hint=root.querySelector('#s04-hint'), darken=root.querySelector('#s04-darken');
const panels=[...root.querySelectorAll('.s04-panel')];
// 後半段依工作表的畫面切點分配獨立捲動距離，讓文字有閱讀時間。
const scenes=[
  [4.5,5,0],[5,7.33,1],[7.33,9.25,2],[9.25,10.25,3],[10.25,11.25,4],
  [11.25,12.25,5],[12.25,14.75,6],[14.75,15.75,7],[15.75,17.08,8],
  [17.08,18.58,9],[18.58,19.58,10],[19.58,20.58,11],[20.58,21.58,12],
  [21.58,23.32,null],[23.32,23.32,13]
];
let mode='waiting', length=0, target=null, lastProgress=0, displayedProgress=0, previousFrame=0, firstRevealStart=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function seek(){if(target!==null&&!film.seeking&&film.readyState>=1&&Math.abs(film.currentTime-target)>.035)film.currentTime=target}
function render(position){
  const index=Math.min(scenes.length-1,Math.floor(position));
  const part=Math.max(0,Math.min(1,position-index));
  const [from,to,panelIndex]=scenes[index];
  target=from+(to-from)*part;seek();
  const firstEntrance=reduced?1:Math.min(1,(performance.now()-firstRevealStart)/900);
  panels.forEach((panel,i)=>{
    const active=i===panelIndex;
    let opacity=active?Math.min(1,index===0?firstEntrance:index===scenes.length-1?(part-.5)/.2:part/.16,(index===scenes.length-1?1:(1-part)/.16)):0;
    opacity=Math.max(0,opacity);
    panel.style.opacity=opacity;panel.style.visibility=opacity>0?'visible':'hidden';
    const entrance=index===0?firstEntrance:index===scenes.length-1?Math.max(0,Math.min(1,(part-.5)/.2)):Math.min(1,part/.16);
    const rise=reduced?0:(entrance<1?24*(1-entrance):index!==scenes.length-1&&part>.84?-24*(part-.84)/.16:0);
    panel.style.transform=`translateY(calc(-50% + ${rise}px))`;
  });
  darken.style.opacity=index===scenes.length-1?String(.78*Math.min(1,part/.45)):'0';
  hint.style.opacity=position<.05?'1':'0';
}
function beginScroll(){
  film.pause();mode='scroll';length=innerHeight*1.5;firstRevealStart=performance.now();
  hint.textContent='';render(0);
}
function update(){if(mode!=='scroll')return;lastProgress=Math.max(0,Math.min(scenes.length-.001,-root.getBoundingClientRect().top/length))}
function tick(now){
  frame = 0;
  const bounds = root.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) {
    if (mode === 'intro') film.pause();
    previousFrame = 0;
    return;
  }
  if (bounds.top <= 0 && mode === 'waiting') {
    mode = 'intro';
    playIntro();
  }
  if (mode === 'intro' && (film.currentTime >= 4.5 || film.error)) beginScroll();
  update();
  if(mode==='scroll'){
    const elapsed=previousFrame?Math.min(50,now-previousFrame):16;
    const difference=lastProgress-displayedProgress;
    displayedProgress+=difference*(1-Math.exp(-elapsed/150));
    if(Math.abs(difference)<.001)displayedProgress=lastProgress;
    render(displayedProgress);
  }
  previousFrame=now;
  if ((mode === 'intro' && !film.paused) || (mode === 'scroll' && (displayedProgress !== lastProgress || now - firstRevealStart < 900))) schedule();
}
let frame = 0;
function schedule() {
  if (!frame) frame = requestAnimationFrame(tick);
}
function playIntro() {
  film.play().then(() => { hint.textContent = ''; hint.style.pointerEvents = ''; schedule(); }).catch(() => {
    if (film.error) { schedule(); return; }
    hint.textContent = '點擊開始播放';
    hint.style.pointerEvents = 'auto';
  });
}
function resize() {
  length = innerHeight * 1.5;
  timeline.style.height = (length * scenes.length) + 'px';
  schedule();
}
hint.addEventListener('click', playIntro);
film.addEventListener('seeked', seek);
film.addEventListener('error', schedule);
window.addEventListener('scroll', () => {
  if (mode === 'intro' && film.paused && !hint.textContent && root.getBoundingClientRect().top <= 0 && root.getBoundingClientRect().bottom > 0) playIntro();
  schedule();
}, { passive: true });
window.addEventListener('resize', resize);
resize();
})();
