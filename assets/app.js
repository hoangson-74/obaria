(function(){
  document.addEventListener('dragstart',e=>e.preventDefault(),true);
  document.querySelectorAll('img,a,video').forEach(e=>e.setAttribute('draggable','false'));
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('da-vao')));
  const it=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dt=()=>innerWidth<768;
  const ROOT=document.documentElement.dataset.root||'';

  /* ===== CANVAS BỤI ÁNH KIM & NGÔI SAO 4 CÁNH LẤP LÁNH (HERO & DẢI NHUNG ĐỎ) ===== */
  if(!it){
    document.querySelectorAll('.sao-canvas').forEach(cv=>{
      const ctx=cv.getContext('2d');
      if(!ctx)return;
      const dark=cv.dataset.mode==='dark';
      let W=0,H=0,mx=.5,my=.5;
      const resize=()=>{
        const r=cv.parentElement.getBoundingClientRect();
        const dpr=dt()?Math.min(devicePixelRatio||1,1.25):Math.min(devicePixelRatio||1,1.8);
        W=r.width;H=r.height;
        cv.width=Math.max(1,Math.floor(W*dpr));
        cv.height=Math.max(1,Math.floor(H*dpr));
        ctx.setTransform(dpr,0,0,dpr,0,0);
      };
      resize();
      addEventListener('resize',resize);
      if(!matchMedia('(pointer: coarse)').matches){
        cv.parentElement.addEventListener('pointermove',e=>{
          const r=cv.parentElement.getBoundingClientRect();
          mx=(e.clientX-r.left)/Math.max(1,r.width);
          my=(e.clientY-r.top)/Math.max(1,r.height);
        });
      }
      const count=dt()?16:38;
      const pts=Array.from({length:count},(_,i)=>({
        x:Math.random(),y:Math.random(),
        vy:.00018+Math.random()*.00034,
        vx:(Math.random()-.5)*.00012,
        r:i%4===0?5+Math.random()*5:1.5+Math.random()*2.8,
        star:i%4===0,
        ph:Math.random()*Math.PI*2,
        sp:.02+Math.random()*.035,
        depth:.4+Math.random()*.9
      }));
      const drawStar=(x,y,rad,alpha)=>{
        ctx.save();
        ctx.translate(x,y);
        ctx.fillStyle=dark?`rgba(248,223,182,${alpha})`:`rgba(255,253,248,${alpha})`;
        ctx.shadowColor=dark?'rgba(243,205,146,.95)':'rgba(214,162,96,.85)';
        ctx.shadowBlur=dt()?5:10;
        ctx.beginPath();
        for(let i=0;i<8;i++){
          const rr=i%2===0?rad:rad*.24;
          const a=(i*Math.PI)/4;
          if(i===0)ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);
          else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
        }
        ctx.closePath();ctx.fill();ctx.restore();
      };
      let vis=false,rafId=0;
      const tick=()=>{
        rafId=0;
        if(!vis||document.hidden)return;
        if(W>0&&H>0){
          ctx.clearRect(0,0,W,H);
          const ox=(mx-.5)*18, oy=(my-.5)*14;
          for(const p of pts){
            p.y-=p.vy; p.x+=p.vx; p.ph+=p.sp;
            if(p.y<-.05){p.y=1.05;p.x=Math.random()}
            if(p.x<-.05)p.x=1.05; if(p.x>1.05)p.x=-.05;
            const tw=.22+.78*(.5+.5*Math.sin(p.ph));
            const px=p.x*W+ox*p.depth, py=p.y*H+oy*p.depth;
            if(p.star){
              drawStar(px,py,p.r*(.65+.4*tw),tw*(dark?.85:.92));
            }else{
              ctx.beginPath();
              ctx.arc(px,py,p.r,0,Math.PI*2);
              ctx.fillStyle=dark?`rgba(246,216,172,${(tw*.55).toFixed(2)})`:`rgba(255,250,244,${(tw*.72).toFixed(2)})`;
              ctx.fill();
            }
          }
        }
        rafId=requestAnimationFrame(tick);
      };
      const startStop=on=>{vis=on;if(on&&!rafId&&!document.hidden){if(!W||!H)resize();rafId=requestAnimationFrame(tick)}else if(!on&&rafId){cancelAnimationFrame(rafId);rafId=0}};
      new IntersectionObserver(es=>startStop(es[0].isIntersecting),{rootMargin:'80px 0px'}).observe(cv.parentElement);
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&rafId){cancelAnimationFrame(rafId);rafId=0}else if(!document.hidden&&vis&&!rafId){rafId=requestAnimationFrame(tick)}});
    });
  }

  /* ===== HERO SLIDER 4 SẢN PHẨM ĐỦ PHIÊN BẢN (AUTOPLAY + HAIRLINE PROGRESS + SWIPE) ===== */
  const hs=document.getElementById('hero-slider');
  if(hs){
    const slides=[...hs.querySelectorAll('.hs-slide')];
    const tabs=[...hs.querySelectorAll('.hs-tabs .hs-tab')];
    const demEl=document.getElementById('hs-dem');
    const prevBtn=document.getElementById('hs-prev');
    const nextBtn=document.getElementById('hs-next');
    let cur=0, timer=null, paused=false;
    const DUR=6500;
    const restartProg=idx=>{
      const bar=tabs[idx]&&tabs[idx].querySelector('.hs-prog i');
      if(!bar)return;
      bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';
    };
    const show=idx=>{
      cur=(idx+slides.length)%slides.length;
      hs.dataset.theme=slides[cur].dataset.theme||'son';
      slides.forEach((s,i)=>{s.classList.toggle('dang',i===cur);s.setAttribute('aria-hidden',String(i!==cur))});
      tabs.forEach((d,i)=>{d.classList.toggle('dang',i===cur);d.setAttribute('aria-selected',String(i===cur))});
      if(demEl)demEl.textContent=`0${cur+1} / 0${slides.length}`;
      restartProg(cur);
      clearInterval(timer);
      if(!it&&!paused)timer=setInterval(()=>show(cur+1),DUR);
    };
    tabs.forEach((d,i)=>d.addEventListener('click',()=>show(i)));
    if(prevBtn)prevBtn.addEventListener('click',()=>show(cur-1));
    if(nextBtn)nextBtn.addEventListener('click',()=>show(cur+1));
    hs.addEventListener('mouseenter',()=>{paused=true;hs.classList.add('tam-dung');clearInterval(timer)});
    hs.addEventListener('mouseleave',()=>{paused=false;hs.classList.remove('tam-dung');if(!it){clearInterval(timer);timer=setInterval(()=>show(cur+1),DUR)}});
    let tx=0;
    hs.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
    hs.addEventListener('touchend',e=>{
      const dx=e.changedTouches[0].clientX-tx;
      if(Math.abs(dx)>44)show(dx<0?cur+1:cur-1);
    },{passive:true});
    if(!it)timer=setInterval(()=>show(cur+1),DUR);
  }

  /* Menu điện thoại + Tìm kiếm nhanh trên toàn bộ 35 trang + Chuyển ngôn ngữ */
  const ngan=document.getElementById('ngan-menu');
  const moBtn=document.getElementById('mo-menu');
  const dongBtn=document.getElementById('dong-menu');
  if(ngan&&moBtn){
    const mo=()=>{ngan.classList.add('mo-ra');ngan.setAttribute('aria-hidden','false');document.documentElement.style.overflow='hidden'};
    const dong=()=>{ngan.classList.remove('mo-ra');ngan.setAttribute('aria-hidden','true');document.documentElement.style.overflow=''};
    moBtn.addEventListener('click',mo);
    if(dongBtn)dongBtn.addEventListener('click',dong);
    ngan.addEventListener('click',e=>{if(e.target===ngan||e.target.closest('a'))dong()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ngan.classList.contains('mo-ra'))dong()});
  }

  const DANH_MUC_TIM=[
    {ten:'Combo 3 Son nước hoa vùng kín Obaria',mo:'Lưu hương lên đến 48h · Trọn bộ Desire · Muse · Grace',anh:'concept-son.jpg',slug:'combo-3-combo-son-nuoc-hoa-vung-kin-obaria',tu:'combo bo 3 son nuoc hoa vung kin obaria desire muse grace 48h luu huong'},
    {ten:'Son nước hoa vùng kín Obaria Desire 10ml',mo:'★ Bản Đặc Biệt · Lưu hương 48h · SensFeel™ for Her',anh:'cat-desire.webp',slug:'son-nuoc-hoa-vung-kin-obaria-desire',tu:'son nuoc hoa vung kin desire do ruou buoi toi hen ho cap doi sensfeel ban dac biet 48h luu huong'},
    {ten:'Son nước hoa vùng kín Obaria Muse 10ml',mo:'Trong trẻo hằng ngày · Lưu hương 48h · 0% cồn',anh:'cat-muse.webp',slug:'son-nuoc-hoa-vung-kin-obaria-muse',tu:'son nuoc hoa vung kin muse hong hang ngay di lam le hoa hong 48h luu huong'},
    {ten:'Son nước hoa vùng kín Obaria Grace 10ml',mo:'Thanh lịch sang trọng · Lưu hương 48h · 0% cồn',anh:'cat-grace.webp',slug:'son-nuoc-hoa-vung-kin-obaria-grace',tu:'son nuoc hoa vung kin grace vang dong di lam gap khach hoa cam nhai 48h luu huong'},
    {ten:'Kem làm hồng vùng kín Obaria Bloom Premium 50g',mo:'★ Bản Đặc Biệt hộp hồng · SensFeel™ & Menthol mát lạnh',anh:'cat-bloom-prem.webp',slug:'kem-duong-hong-vung-kin-obaria-bloom-premium',tu:'kem lam hong duong hong vung kin bloom premium hop hong cao cap sensfeel menthol ban dac biet'},
    {ten:'Kem làm hồng vùng kín Obaria Bloom 50g',mo:'Bản Thường hộp xanh · Dịu ẩm mỗi ngày · 4 chốt chăm sóc',anh:'cat-bloom-single.webp',slug:'kem-duong-hong-vung-kin-obaria-bloom',tu:'kem lam hong duong hong vung kin bloom hop xanh sang da 4 chot'},
    {ten:'Miếng dán đau bụng kinh Obaria',mo:'Hộp 6 miếng (3 túi zip) · 6 vị thảo dược Đông y · Ấm êm kín đáo',anh:'cat-miengdan.webp',slug:'mieng-dan-dau-bung-kinh-thao-duoc-obaria',tu:'mieng dan dau bung kinh obaria ngay dau thao duoc ngai cuu gung que dong y'},
    {ten:'Kem tẩy lông vùng kín Lô Hội Obaria 50g',mo:'Bộ sản phẩm tẩy lông Obaria · Cho Nam & Nữ · Sạch gọn 5–7 phút',anh:'cat-lohoi.webp',slug:'kem-tay-long-lo-hoi',tu:'bo san pham tay long kem tay long vung kin lo hoi muoi canxi nam nu'},
    {ten:'Kem tẩy lông Trà Xanh Obaria 50g',mo:'Bộ sản phẩm tẩy lông Obaria · Chiết xuất lá Trà Xanh · Vùng nách',anh:'cat-taylong.webp',slug:'kem-tay-long-tra-xanh-obaria',tu:'bo san pham tay long kem tay long tra xanh vung nach duoi canh tay'},
    {ten:'Kem tẩy lông Cúc La Mã Obaria 50g',mo:'Bộ sản phẩm tẩy lông Obaria · Chiết xuất Cúc La Mã · Cho da thường',anh:'cat-cuclama.webp',slug:'kem-tay-long-cuc-la-ma-obaria-giup-loai-bo-long-duong-am-va-lam-diu-da',tu:'bo san pham tay long kem tay long cuc la ma da thuong'}
  ];
  const boDau=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').trim();
  const ganTim=(formId,inpId,boxId)=>{
    const f=document.getElementById(formId),inp=document.getElementById(inpId),box=document.getElementById(boxId);
    if(!f||!inp||!box)return;
    const render=()=>{
      const q=boDau(inp.value);
      const ds=q?DANH_MUC_TIM.filter(x=>boDau(x.ten+' '+x.mo+' '+x.tu).includes(q)):DANH_MUC_TIM.slice(0,4);
      box.innerHTML=ds.length
        ? ds.slice(0,6).map(x=>`<a href="${ROOT}san-pham/${x.slug}/index.html"><img src="${ROOT}anh/${x.anh}" alt=""><span><b>${x.ten}</b><small>${x.mo}</small></span></a>`).join('')
        : `<div class="trong-tim">Chưa thấy sản phẩm khớp "${inp.value}". <a href="${ROOT}san-pham/index.html" style="display:inline;padding:0;color:var(--do);text-decoration:underline">Xem đủ 10 sản phẩm →</a></div>`;
      box.hidden=false;
    };
    inp.addEventListener('focus',render);
    inp.addEventListener('input',render);
    f.addEventListener('submit',e=>{
      e.preventDefault();
      const first=box.querySelector('a[href]');
      if(first&&boDau(inp.value))location.href=first.getAttribute('href');
      else render();
    });
    document.addEventListener('click',e=>{if(!f.contains(e.target))box.hidden=true});
    inp.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();box.hidden=true;inp.blur()}});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')box.hidden=true});
  };
  ganTim('form-tim','input-tim','goi-y-tim');
  ganTim('form-tim-mb','input-tim-mb','goi-y-tim-mb');

  const moTimBtn=document.getElementById('mo-tim-mb');
  const timMb=document.getElementById('tim-mb');
  const inpTimMb=document.getElementById('input-tim-mb');
  if(moTimBtn&&timMb){
    moTimBtn.addEventListener('click',()=>{
      timMb.hidden=!timMb.hidden;
      if(!timMb.hidden&&inpTimMb)setTimeout(()=>inpTimMb.focus(),60);
    });
  }

  document.querySelectorAll('.co-ngon-ngu .co').forEach(btn=>btn.addEventListener('click',()=>{
    document.querySelectorAll('.co-ngon-ngu .co').forEach(x=>x.classList.toggle('dang',x===btn));
    if(btn.dataset.lang==='en'){
      const t=document.getElementById('toast-gio');
      if(t){t.innerHTML='<span>Phiên bản tiếng Anh (EN) đang được Obaria hoàn thiện.</span>';t.classList.add('hien-ra');setTimeout(()=>t.classList.remove('hien-ra'),2600)}
    }
  }));

  /* Giỏ hàng đồng bộ toàn bộ 35 trang */
  const KEY='obaria_gio_hang_v1';
  const docGio=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
  const capNhatBadge=coNay=>{
    const tong=docGio().reduce((s,x)=>s+(x.sl||1),0);
    document.querySelectorAll('.gio b').forEach(b=>{
      b.textContent=tong;
      if(coNay){b.classList.remove('nay');void b.offsetWidth;b.classList.add('nay')}
    });
  };
  const luuGio=(g,coNay)=>{localStorage.setItem(KEY,JSON.stringify(g));capNhatBadge(!!coNay)};
  capNhatBadge(false);

  let toastEl=document.getElementById('toast-gio');
  if(!toastEl){toastEl=document.createElement('div');toastEl.id='toast-gio';toastEl.className='toast';document.body.appendChild(toastEl)}
  let toastTimer;
  const hienToast=ten=>{
    toastEl.innerHTML=`<span>Đã thêm <b>${ten}</b> vào giỏ</span><a href="${ROOT}gio-hang/index.html">Xem giỏ hàng</a>`;
    toastEl.classList.add('hien-ra');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toastEl.classList.remove('hien-ra'),3200);
  };

  const fmtVnd=n=>n?Number(n).toLocaleString('vi-VN')+'đ':'Liên hệ';

  /* Lightbox phóng to chứng nhận & Phát phóng sự VTV9 */
  const lb=document.getElementById('ob-lb');
  const lbImg=document.getElementById('ob-lb-img');
  const lbCap=document.getElementById('ob-lb-cap');
  const lbClose=document.getElementById('ob-lb-close');
  if(lb&&lbImg){
    const dongLb=()=>{lb.classList.remove('mo');lb.setAttribute('aria-hidden','true')};
    document.addEventListener('click',e=>{
      const btn=e.target.closest('[data-zoom]');
      if(!btn)return;
      lbImg.src=btn.dataset.zoom;
      lbImg.alt=btn.dataset.caption||'Chứng nhận Obaria';
      if(lbCap)lbCap.textContent=btn.dataset.caption||'';
      lb.classList.add('mo');lb.setAttribute('aria-hidden','false');
    });
    if(lbClose)lbClose.addEventListener('click',dongLb);
    lb.addEventListener('click',e=>{if(e.target===lb)dongLb()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lb.classList.contains('mo'))dongLb()});
  }

  document.addEventListener('click',e=>{
    const vp=e.target.closest('[data-vtv-play]');
    if(!vp)return;
    const stage=document.getElementById('vtv-stage');
    if(!stage)return;
    const src=vp.dataset.vtvPlay;
    stage.innerHTML=`<video src="${src}" poster="anh/chung-nhan/vtv-goc-nhin.webp" controls autoplay playsinline style="width:100%;height:100%;object-fit:cover"></video>`;
    stage.scrollIntoView({behavior:'smooth',block:'nearest'});
  });

  /* Chọn gói / Combo trên trang chi tiết sản phẩm */
  const goiItems=[...document.querySelectorAll('.goi-item')];
  if(goiItems.length){
    const giaCt=document.getElementById('gia-ct');
    const gocCt=document.getElementById('gia-goc-ct');
    const tkCt=document.getElementById('tiet-kiem-ct');
    const bMua=document.getElementById('btn-mua-ngay');
    const bGio=document.getElementById('btn-them-gio');
    goiItems.forEach(btn=>btn.addEventListener('click',()=>{
      goiItems.forEach(x=>x.classList.toggle('dang',x===btn));
      const g=+btn.dataset.goiGia||0, goc=+btn.dataset.goiGoc||0;
      if(giaCt)giaCt.textContent=fmtVnd(g);
      if(gocCt){gocCt.textContent=fmtVnd(goc);gocCt.style.display=goc>g?'':'none'}
      if(tkCt){
        const tk=goc-g;
        tkCt.textContent=tk>0?`Tiết kiệm ${fmtVnd(tk)} · Freeship`:'Freeship toàn quốc';
      }
      [bMua,bGio].forEach(el=>{
        if(!el)return;
        el.dataset.slug=btn.dataset.goiSlug;
        el.dataset.ten=btn.dataset.goiTen;
        el.dataset.qc=btn.dataset.goiQc;
        el.dataset.gia=String(g);
      });
    }));
  }

  window.obariaThemGio=function(item,chuyenTrang){
    const g=docGio();
    const f=g.find(x=>x.slug===item.slug);
    if(f){f.sl+=(item.sl||1);if(item.gia)f.gia=+item.gia}
    else g.push({slug:item.slug,ten:item.ten,qc:item.qc,anh:item.anh,gia:+item.gia||0,sl:item.sl||1});
    luuGio(g,true);
    if(chuyenTrang){location.href=ROOT+'thanh-toan/index.html'}else{hienToast(item.ten)}
  };

  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-add]');
    if(!b)return;
    e.preventDefault();
    const slEl=document.getElementById('sl-sp');
    const sl=slEl?Math.max(1,+slEl.textContent||1):1;
    window.obariaThemGio({slug:b.dataset.slug,ten:b.dataset.ten,qc:b.dataset.qc||'',anh:b.dataset.anh||'',gia:+b.dataset.gia||0,sl},b.dataset.buy==='1');
  });

  /* Số lượng & thư viện ảnh trang chi tiết */
  const slEl=document.getElementById('sl-sp');
  if(slEl){
    document.querySelectorAll('[data-sl]').forEach(b=>b.addEventListener('click',()=>{
      slEl.textContent=Math.max(1,(+slEl.textContent||1)+(+b.dataset.sl));
    }));
  }
  const anhChinh=document.getElementById('anh-chinh');
  const anhChinhCap=document.getElementById('anh-chinh-cap');
  if(anhChinh){
    document.querySelectorAll('.anh-phu button').forEach(b=>b.addEventListener('click',()=>{
      document.querySelectorAll('.anh-phu button').forEach(x=>x.classList.remove('dang'));
      b.classList.add('dang');
      anhChinh.src=b.dataset.src;
      anhChinh.classList.toggle('vua',b.dataset.vua==='1');
      if(anhChinhCap&&b.dataset.cap)anhChinhCap.textContent=b.dataset.cap;
      if(b.dataset.cap){anhChinh.alt=b.dataset.cap;anhChinh.title=b.dataset.cap}
    }));
  }

  /* Tương tác chiều sâu theo con trỏ chuột trên 4 chương Concept sản phẩm */
  if(!it&&!matchMedia('(pointer: coarse)').matches){
    document.querySelectorAll('.concept-sec').forEach(sec=>{
      sec.addEventListener('pointermove',e=>{
        const r=sec.getBoundingClientRect();
        sec.style.setProperty('--mx',(((e.clientX-r.left)/r.width-.5)*22).toFixed(1)+'px');
        sec.style.setProperty('--my',(((e.clientY-r.top)/r.height-.5)*18).toFixed(1)+'px');
      });
      sec.addEventListener('pointerleave',()=>{
        sec.style.setProperty('--mx','0px');sec.style.setProperty('--my','0px');
      });
    });
  }

  /* CONCEPT 01: PHÒNG HƯƠNG OBARIA — NỀN ĐỘNG THEO MÙI (TRÁI TIM · BLING BLING · X·O NỤ HÔN) & NGUYÊN LIỆU THẬT */
  const cSon=document.getElementById('world-son');
  if(cSon){
    const MUI={
      muse:{
        mood:'MUSE · NHẸ NHÀNG & TRONG TRẺO HẰNG NGÀY',
        ten:'Obaria Muse — Nhẹ nhàng, trong trẻo mỗi ngày',
        mota:'Hương lê tươi quyện hoa hồng và lan Nam Phi nhẹ nhàng, không nồng gắt, mang lại cảm giác sạch thoáng, chỉn chu và tự tin trọn ngày dài.',
        key:'✦ Kết hợp YogaBiotics™ (Hàn Quốc) cho cảm giác trong trẻo, tự tin suốt ngày dài.',
        t1:'Lê, hoa hồng, lá xanh, trái cây chín mọng và vỏ cam',
        t2:'Hoa hồng, diên vĩ, đào, hoa nhài và lan Nam Phi',
        t3:'Hổ phách, gỗ tuyết tùng, xạ hương và gỗ đàn hương',
        ings:[
          {src:'anh/prop-muse-le.webp',ten:'Quả lê tươi'},
          {src:'anh/prop-desire-hong.webp',ten:'Hoa hồng'},
          {src:'anh/prop-muse-lan.webp',ten:'Lan Nam Phi'}
        ],
        link:'san-pham/son-nuoc-hoa-vung-kin-obaria-muse/index.html',
        cta:'Xem Obaria Muse'
      },
      grace:{
        mood:'GRACE · THANH LỊCH & SANG TRỌNG ĐI LÀM',
        ten:'Obaria Grace — Thanh lịch, trưởng thành và sang trọng',
        mota:'Lựa chọn lý tưởng khi đi làm, gặp đối tác hay dự tiệc cần sự chỉn chu. Hương hoa cam tinh khiết hòa quyện hoa nhài và quả óc chó dịu dàng, sang trọng và tinh tế.',
        key:'✦ Kết hợp YogaBiotics™ (Hàn Quốc) mang lại phong thái thanh lịch và sang trọng.',
        t1:'Hoa cam thanh khiết, sạch sẽ và tinh tế',
        t2:'Hoa nhài mềm mại quyện cùng quả óc chó ngọt dịu',
        t3:'Hoắc hương, đậu tonka, diên vĩ và benzoin êm sâu',
        ings:[
          {src:'anh/prop-hoa-nhai.webp',ten:'Hoa nhài'},
          {src:'anh/prop-muse-lan.webp',ten:'Hoa cam tinh khiết'},
          {src:'anh/prop-desire-quyt.webp',ten:'Vỏ cam dịu'}
        ],
        link:'san-pham/son-nuoc-hoa-vung-kin-obaria-grace/index.html',
        cta:'Xem Obaria Grace'
      },
      desire:{
        mood:'DESIRE · NGỌT ẤM & QUYẾN RŨ HẸN HÒ',
        ten:'Obaria Desire — Một đêm, ba tầng cảm xúc',
        mota:'Phiên bản đặc biệt dành riêng cho những buổi hẹn hò và khoảnh khắc riêng tư. Sắc hương ngọt ấm, sâu lắng kết hợp phức hợp hoa nhài và quả carob SensFeel™ đầy lôi cuốn.',
        key:'✦ Ứng dụng SensFeel™ for Her (Tây Ban Nha) tôn lên nét hương nữ tính quyến rũ.',
        t1:'Quýt, cam bergamot, tiêu đen và chút rum ấm áp',
        t2:'Nhài Sambac, hoa mộc lan, hoa hồng và diên vĩ',
        t3:'Gỗ đàn hương, hoắc hương, đậu tonka, xạ hương trắng và hổ phách',
        ings:[
          {src:'anh/prop-desire-quyt.webp',ten:'Quýt & cam bergamot'},
          {src:'anh/prop-desire-hong.webp',ten:'Hoa hồng quyến rũ'},
          {src:'anh/prop-hoa-nhai.webp',ten:'Nhài Sambac'}
        ],
        link:'san-pham/son-nuoc-hoa-vung-kin-obaria-desire/index.html',
        cta:'Xem Obaria Desire'
      }
    };
    const ingWrap=[...cSon.querySelectorAll('.son-ing')];
    const chonMui=k=>{
      const d=MUI[k];if(!d)return;
      cSon.setAttribute('data-mui',k);
      cSon.querySelectorAll('.son-tab').forEach(x=>{const on=x.dataset.mui===k;x.classList.toggle('dang',on);x.setAttribute('aria-selected',String(on))});
      cSon.querySelectorAll('.son-bottle').forEach(x=>x.classList.toggle('dang',x.dataset.mui===k));
      document.getElementById('son-mood').textContent=d.mood;
      document.getElementById('son-ten').textContent=d.ten;
      document.getElementById('son-mota').textContent=d.mota;
      document.getElementById('son-key').textContent=d.key;
      document.getElementById('son-t1').textContent=d.t1;
      document.getElementById('son-t2').textContent=d.t2;
      document.getElementById('son-t3').textContent=d.t3;
      const cta=document.getElementById('son-cta');cta.href=d.link;cta.textContent=d.cta;
      if(d.ings){
        ingWrap.forEach(el=>el.classList.add('doi-ing'));
        setTimeout(()=>{
          d.ings.forEach((item,idx)=>{
            const im=document.getElementById('son-ing-'+(idx+1));
            const lb=document.getElementById('son-ing-n'+(idx+1));
            if(im)im.src=item.src;
            if(lb)lb.textContent=item.ten;
          });
          ingWrap.forEach(el=>el.classList.remove('doi-ing'));
        },160);
      }
    };
    cSon.querySelectorAll('.son-tab, .son-bottle').forEach(btn=>btn.addEventListener('click',()=>chonMui(btn.dataset.mui)));

    /* Vuốt ngang mượt trực tiếp trên bệ 3 thỏi Son + nút mũi tên < > */
    const MUI_ORD=['grace','muse','desire'];
    const stepMui=dir=>{
      const curK=cSon.getAttribute('data-mui')||'muse';
      const idx=MUI_ORD.indexOf(curK);
      const nextK=MUI_ORD[(idx+dir+MUI_ORD.length)%MUI_ORD.length];
      chonMui(nextK);
    };
    const sonPrev=document.getElementById('son-prev'), sonNext=document.getElementById('son-next');
    if(sonPrev)sonPrev.addEventListener('click',()=>stepMui(-1));
    if(sonNext)sonNext.addEventListener('click',()=>stepMui(1));
    const sonStage=document.getElementById('son-swipe-stage'), sonBo3=document.getElementById('son-bo3');
    if(sonStage){
      let sx=0,sy=0,st=0,dragged=false;
      sonStage.addEventListener('touchstart',e=>{
        if(e.touches.length!==1)return;
        sx=e.touches[0].clientX; sy=e.touches[0].clientY; st=Date.now(); dragged=false;
      },{passive:true});
      sonStage.addEventListener('touchmove',e=>{
        if(e.touches.length!==1)return;
        const dx=e.touches[0].clientX-sx, dy=e.touches[0].clientY-sy;
        if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>10){
          dragged=true;
          if(sonBo3)sonBo3.style.transform=`translateX(${(dx*.22).toFixed(1)}px) rotate(${(dx*.02).toFixed(1)}deg)`;
        }
      },{passive:true});
      sonStage.addEventListener('touchend',e=>{
        if(sonBo3)sonBo3.style.transform='';
        if(!dragged)return;
        const dx=e.changedTouches[0].clientX-sx;
        const vel=Math.abs(dx)/Math.max(1,Date.now()-st);
        if(Math.abs(dx)>32||vel>.28){stepMui(dx<0?1:-1)}
      },{passive:true});
    }

    /* Canvas hiệu ứng nền riêng cho từng mùi hương (Muse: Trái tim · Grace: Bling Bling vàng · Desire: X·O & Nụ hôn) */
    const sCv=document.getElementById('son-fx-canvas');
    if(sCv&&!it){
      const ctx=sCv.getContext('2d');
      let W=0,H=0,vis=false,sRaf=0;
      const resize=()=>{
        const r=cSon.getBoundingClientRect();
        const dpr=dt()?Math.min(devicePixelRatio||1,1.25):Math.min(devicePixelRatio||1,1.75);
        W=r.width;H=r.height;
        sCv.width=Math.max(1,Math.floor(W*dpr));
        sCv.height=Math.max(1,Math.floor(H*dpr));
        ctx.setTransform(dpr,0,0,dpr,0,0);
      };
      addEventListener('resize',()=>{if(vis)resize()});
      const cnt=dt()?16:34;
      const items=Array.from({length:cnt},(_,i)=>({
        x:Math.random(),y:Math.random(),
        vy:.00024+Math.random()*.00038,
        vx:(Math.random()-.5)*.00016,
        sz:10+Math.random()*16,
        rot:(Math.random()-.5)*.55,
        vr:(Math.random()-.5)*.004,
        ph:Math.random()*Math.PI*2,
        sp:.02+Math.random()*.03,
        kind:i%3
      }));
      const drawHeart=(x,y,s,rot,a)=>{
        ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s/20,s/20);
        ctx.beginPath();
        ctx.moveTo(0,6);
        ctx.bezierCurveTo(0,2,-10,-5,-10,-11);
        ctx.bezierCurveTo(-10,-17,-2,-18,0,-11);
        ctx.bezierCurveTo(2,-18,10,-17,10,-11);
        ctx.bezierCurveTo(10,-5,0,2,0,6);
        ctx.closePath();
        ctx.fillStyle=`rgba(255,194,218,${(a*.58).toFixed(2)})`;
        ctx.strokeStyle=`rgba(255,235,244,${(a*.75).toFixed(2)})`;
        ctx.lineWidth=1.1;
        ctx.shadowColor='rgba(255,168,204,.65)';ctx.shadowBlur=12;
        ctx.fill();ctx.stroke();ctx.restore();
      };
      const drawBling=(x,y,s,rot,a)=>{
        ctx.save();ctx.translate(x,y);ctx.rotate(rot);
        ctx.fillStyle=`rgba(255,238,184,${(a*.92).toFixed(2)})`;
        ctx.shadowColor='rgba(255,212,120,.95)';ctx.shadowBlur=16;
        ctx.beginPath();
        for(let i=0;i<8;i++){
          const rr=i%2===0?s:s*.2;
          const ang=(i*Math.PI)/4;
          if(i===0)ctx.moveTo(Math.cos(ang)*rr,Math.sin(ang)*rr);
          else ctx.lineTo(Math.cos(ang)*rr,Math.sin(ang)*rr);
        }
        ctx.closePath();ctx.fill();
        ctx.strokeStyle=`rgba(255,250,230,${(a*.65).toFixed(2)})`;
        ctx.lineWidth=.9;
        ctx.beginPath();
        ctx.moveTo(-s*1.25,0);ctx.lineTo(s*1.25,0);
        ctx.moveTo(0,-s*1.25);ctx.lineTo(0,s*1.25);
        ctx.stroke();
        ctx.restore();
      };
      const drawKiss=(x,y,s,rot,a)=>{
        ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s/18,s/18);
        ctx.fillStyle=`rgba(255,134,158,${(a*.55).toFixed(2)})`;
        ctx.strokeStyle=`rgba(255,212,188,${(a*.7).toFixed(2)})`;
        ctx.lineWidth=.9;
        ctx.shadowColor='rgba(220,56,88,.6)';ctx.shadowBlur=12;
        /* Môi trên đường cung cupid */
        ctx.beginPath();
        ctx.moveTo(-13,0);
        ctx.bezierCurveTo(-8,-8,-2,-7,0,-3);
        ctx.bezierCurveTo(2,-7,8,-8,13,0);
        ctx.bezierCurveTo(6,-1,3,-1,0,0);
        ctx.bezierCurveTo(-3,-1,-6,-1,-13,0);
        ctx.closePath();ctx.fill();ctx.stroke();
        /* Môi dưới căng mềm */
        ctx.beginPath();
        ctx.moveTo(-11,2);
        ctx.bezierCurveTo(-5,10,5,10,11,2);
        ctx.bezierCurveTo(5,4,-5,4,-11,2);
        ctx.closePath();ctx.fill();ctx.stroke();
        ctx.restore();
      };
      const drawXO=(x,y,s,rot,a,ch)=>{
        ctx.save();ctx.translate(x,y);ctx.rotate(rot);
        ctx.font=`italic 600 ${Math.round(s*1.45)}px "Playfair Display", Georgia, serif`;
        ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillStyle=`rgba(250,218,176,${(a*.68).toFixed(2)})`;
        ctx.shadowColor='rgba(243,190,136,.6)';ctx.shadowBlur=10;
        ctx.fillText(ch,0,0);
        ctx.restore();
      };
      const loop=()=>{
        sRaf=0;
        if(!vis||document.hidden)return;
        if(W>0&&H>0){
          ctx.clearRect(0,0,W,H);
          const mode=cSon.getAttribute('data-mui')||'muse';
          for(const p of items){
            p.y-=p.vy; p.x+=p.vx; p.rot+=p.vr; p.ph+=p.sp;
            if(p.y<-.08){p.y=1.08;p.x=Math.random()}
            if(p.x<-.06)p.x=1.06; if(p.x>1.06)p.x=-.06;
            const tw=.32+.68*(.5+.5*Math.sin(p.ph));
            const px=p.x*W, py=p.y*H;
            if(mode==='muse'){
              if(p.kind===2){
                ctx.beginPath();ctx.arc(px,py,p.sz*.18,0,Math.PI*2);
                ctx.fillStyle=`rgba(255,232,240,${(tw*.7).toFixed(2)})`;ctx.fill();
              }else{
                drawHeart(px,py,p.sz*(.85+.25*tw),p.rot,tw);
              }
            }else if(mode==='grace'){
              if(p.kind===2){
                ctx.beginPath();ctx.arc(px,py,p.sz*.16,0,Math.PI*2);
                ctx.fillStyle=`rgba(255,244,208,${(tw*.85).toFixed(2)})`;ctx.fill();
              }else{
                drawBling(px,py,p.sz*(.65+.45*tw),p.rot*.6,tw);
              }
            }else{
              if(p.kind===0)drawKiss(px,py,p.sz*.95,p.rot,tw);
              else drawXO(px,py,p.sz*.85,p.rot,tw,p.kind===1?'X':'O');
            }
          }
        }
        sRaf=requestAnimationFrame(loop);
      };
      const toggleSon=on=>{vis=on;if(on&&!sRaf&&!document.hidden){resize();sRaf=requestAnimationFrame(loop)}else if(!on&&sRaf){cancelAnimationFrame(sRaf);sRaf=0}};
      new IntersectionObserver(es=>toggleSon(es[0].isIntersecting),{rootMargin:'90px 0px'}).observe(cSon);
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&sRaf){cancelAnimationFrame(sRaf);sRaf=0}else if(!document.hidden&&vis&&!sRaf){sRaf=requestAnimationFrame(loop)}});
    }
  }

  /* CONCEPT 02: KEM LÀM HỒNG VÙNG KÍN OBARIA BLOOM — HIỂN THỊ RIÊNG BIỆT TỪNG PHIÊN BẢN */
  const cBloom=document.getElementById('world-bloom');
  if(cBloom){
    const BL={
      thuong:{
        tag:'02 · Kem làm hồng vùng kín Obaria Bloom · Phiên bản Thường hộp xanh',
        badge:'✦ Bloom Thường · Hộp xanh dịu ẩm mỗi ngày',
        title:'Kem làm hồng vùng kín Obaria Bloom — Dịu ẩm và đều màu nhẹ nhàng mỗi ngày',
        lead:'Lựa chọn tập trung trọn vẹn vào nuôi dưỡng vùng da nhạy cảm mềm mịn, sáng đều và hồng hào tự nhiên ngay tại nhà — không xâm lấn, không chứa hydroquinone hay corticoid.',
        feats:[
          {b:'Hiệu ứng bề mặt tức thì',h:'2 lớp sáng mịn bên ngoài',p:'Chất kem mỏng mịn thấm nhanh giúp bề mặt da trông sáng đều ngay khi thoa, khô thoáng và không gây nhờn bết hay dính áo.'},
          {b:'Dịu ẩm chuyên sâu mỗi ngày',h:'Panthenol B5 & YogaBiotics™',p:'Kết hợp mật ong lên men, Panthenol (B5) cùng trọn nền 4 chốt nuôi dưỡng giúp làm mềm dịu làn da nhạy cảm đều đặn từng tuần.'}
        ],
        link:'san-pham/kem-duong-hong-vung-kin-obaria-bloom/index.html',
        cta:'Xem chi tiết Bloom Thường'
      },
      premium:{
        tag:'02 · Kem làm hồng vùng kín Obaria Bloom · Phiên bản Đặc Biệt',
        badge:'★ Bản Đặc Biệt · SensFeel™ & Menthol mát lạnh',
        title:'Kem làm hồng vùng kín Obaria Bloom Premium — Quyến rũ & mát lạnh tức thì',
        lead:'Giữ trọn 100% nền 4 chốt nuôi dưỡng bền bỉ của Obaria Bloom, Bản Đặc Biệt nâng tầm trải nghiệm với phức hợp hương nữ tính <b>SensFeel™ for Her</b> và tinh chất lá bạc hà mát lạnh ngay khi thoa.',
        feats:[
          {b:'Độc quyền Bản Đặc Biệt',h:'SensFeel™ for Her là gì?',p:'Phức hợp cao cấp từ hoa nhài và quả carob do Provital (Tây Ban Nha) phát triển, mang lại sắc hương nữ tính đầy lôi cuốn giúp nàng tự tin tỏa sức hút tự nhiên.'},
          {b:'Trải nghiệm giác quan tức thì',h:'Menthol mát lạnh bạc hà',p:'Tạo cảm giác the mát, thoáng nhẹ và sảng khoái ngay sau khi thoa, chất kem mịn mượt thấm nhanh không nhờn bết, không chứa corticoid hay hydroquinone.'}
        ],
        link:'san-pham/kem-duong-hong-vung-kin-obaria-bloom-premium/index.html',
        cta:'Xem chi tiết Bloom Premium'
      }
    };
    const CHOT={
      '1':{h:'5 chiết xuất thực vật chống oxy hóa',p:'Việt quất đỏ, vỏ quýt Ôn Châu, hắc mai biển, hạt vải và lá xoài giúp bảo vệ bề mặt da trước các tác nhân gây sạm xỉn hằng ngày.'},
      '2':{h:'Alpha-Arbutin giúp khóa công tắc tạo sạm',p:'Hỗ trợ làm đều tông màu vùng da nhạy cảm một cách dịu nhẹ, hướng tới sắc hồng tự nhiên mà không chứa hydroquinone hay corticoid.'},
      '3':{h:'Niacinamide (Vitamin B3) chặn xe chở màu',p:'Hỗ trợ giảm sự phân bố sắc tố lên bề mặt, đồng thời củng cố hàng rào ẩm để làn da luôn mềm mịn và êm dịu.'},
      '4':{h:'YogaBiotics™ và mật ong lên men đẩy băng chuyền',p:'Hỗ trợ làm mới bề mặt da nhẹ nhàng kết hợp Panthenol (B5) dưỡng ẩm sâu, giúp vùng da chăm sóc sáng khỏe bền bỉ mỗi tuần.'}
    };
    const chonBloom=k=>{
      const d=BL[k];if(!d)return;
      cBloom.setAttribute('data-ban',k);
      cBloom.querySelectorAll('.bloom-jar, .bloom-tab').forEach(x=>{
        const on=x.dataset.ban===k;
        x.classList.toggle('dang',on);
        if(x.hasAttribute('aria-selected'))x.setAttribute('aria-selected',String(on));
      });
      const bTag=document.getElementById('bloom-tag');if(bTag)bTag.textContent=d.tag;
      const bEl=document.getElementById('bloom-live-badge');if(bEl)bEl.textContent=d.badge;
      const bTitle=document.getElementById('bloom-title');if(bTitle)bTitle.textContent=d.title;
      const bLead=document.getElementById('bloom-lead');if(bLead)bLead.innerHTML=d.lead;
      const bFeats=document.getElementById('bloom-feats');
      if(bFeats){
        bFeats.innerHTML=d.feats.map(f=>`<div class="bf-card"><span class="bf-badge">${f.b}</span><h4>${f.h}</h4><p>${f.p}</p></div>`).join('');
        bFeats.style.animation='none';void bFeats.offsetWidth;bFeats.style.animation='fadeUpSm .35s ease';
      }
      const cta=document.getElementById('bloom-cta');if(cta){cta.href=d.link;cta.textContent=d.cta}
    };
    cBloom.querySelectorAll('.bloom-jar, .bloom-tab').forEach(btn=>btn.addEventListener('click',()=>chonBloom(btn.dataset.ban)));
    const blSwipe=cBloom.querySelector('.bloom-khung-anh');
    if(blSwipe){
      let bx=0;
      blSwipe.addEventListener('touchstart',e=>{bx=e.touches[0].clientX},{passive:true});
      blSwipe.addEventListener('touchend',e=>{
        const dx=e.changedTouches[0].clientX-bx;
        if(Math.abs(dx)>38){chonBloom(cBloom.getAttribute('data-ban')==='premium'?'thuong':'premium')}
      },{passive:true});
    }
    const chotBox=document.getElementById('chot-detail');
    cBloom.querySelectorAll('.chot-btn').forEach(btn=>btn.addEventListener('click',()=>{
      const d=CHOT[btn.dataset.chot];if(!d||!chotBox)return;
      cBloom.querySelectorAll('.chot-btn').forEach(x=>{const on=x===btn;x.classList.toggle('dang',on);x.setAttribute('aria-selected',String(on))});
      chotBox.innerHTML=`<h4>${d.h}</h4><p>${d.p}</p>`;
      chotBox.style.animation='none';void chotBox.offsetWidth;chotBox.style.animation='';
    }));
  }

  /* CONCEPT 03: BỘ SẢN PHẨM TẨY LÔNG OBARIA — DƯỢC LIỆU THẢO DƯỢC & MUỐI CANXI LÀNH TÍNH (ĐÚNG TÊN CÚC LA MÃ DA THƯỜNG) */
  const cTL=document.getElementById('world-taylong');
  if(cTL){
    const VUNG={
      vungkin:{
        tag:'03 · Bộ sản phẩm tẩy lông Obaria · Dùng cho cả Nam & Nữ',
        ten:'Kem tẩy lông vùng kín Lô Hội Obaria — Sạch gọn trong 5–7 phút',
        mota:'Phiên bản chuyên biệt cho vùng da nhạy cảm của cả nam và nữ. Kem làm mềm sợi lông dày cứng chỉ sau 5–7 phút, giúp bạn gọn gàng tại nhà mà không gây đau rát như wax hay trầy xước như dao cạo.',
        htag:'Trụ cột 02 · Chiết xuất dược liệu vùng kín',
        htitle:'Lô Hội, Cúc La Mã & Rau sam dịu mát',
        hdesc:'Bộ ba thảo dược làm dịu kết hợp Vitamin E, Vitamin B3, Glycerin dưỡng ẩm và Zinc Ricinoleate khử mùi hắc để mở nắp luôn thơm nhẹ, thư thái.',
        p1:'anh/prop-lo-hoi.webp',p2:'anh/prop-cuc-la-ma.webp',
        nen:'anh/concept-tay-long.jpg',
        link:'san-pham/kem-tay-long-lo-hoi/index.html',
        cta:'Xem Kem tẩy lông Lô Hội'
      },
      nach:{
        tag:'03 · Bộ sản phẩm tẩy lông Obaria · Dành riêng vùng nách',
        ten:'Kem tẩy lông Trà Xanh Obaria (Vùng nách)',
        mota:'Công thức chiết xuất lá Trà Xanh dịu nhẹ giúp loại bỏ lông vùng da dưới cánh tay gọn gàng chỉ trong 5–7 phút, để lại bề mặt da thoáng sạch và mịn màng.',
        htag:'Trụ cột 02 · Chiết xuất thảo dược vùng nách',
        htitle:'Lá Trà Xanh tươi thanh mát và dịu da',
        hdesc:'Chiết xuất lá Trà Xanh kết hợp dưỡng ẩm thiên nhiên giúp vùng da dưới cánh tay êm dịu, thoáng nhẹ và hạn chế cảm giác châm chích sau khi làm sạch.',
        p1:'anh/prop-lo-hoi.webp',p2:'anh/prop-hoa-nhai.webp',
        nen:'anh/concept-traxanh.jpg',
        link:'san-pham/kem-tay-long-tra-xanh-obaria/index.html',
        cta:'Xem Kem tẩy lông Trà Xanh'
      },
      dathuong:{
        tag:'03 · Bộ sản phẩm tẩy lông Obaria · Dành cho da thường',
        ten:'Kem tẩy lông Cúc La Mã Obaria (Da thường)',
        mota:'Công thức chiết xuất hoa Cúc La Mã lành tính dành cho da thường, giúp làm sạch lông nhanh gọn trong 5–7 phút để làn da luôn ẩm mượt và mềm mại.',
        htag:'Trụ cột 02 · Chiết xuất thảo dược cho da thường',
        htitle:'Hoa Cúc La Mã lành tính và dưỡng ẩm sâu',
        hdesc:'Chiết xuất hoa Cúc La Mã dịu nhẹ kết hợp hoạt chất giữ ẩm giúp làm dịu bề mặt da ngay trong lúc tẩy, giữ da mịn màng và hạn chế khô ráp.',
        p1:'anh/prop-cuc-la-ma.webp',p2:'anh/prop-lo-hoi.webp',
        nen:'anh/concept-cuclama.jpg',
        link:'san-pham/kem-tay-long-cuc-la-ma-obaria-giup-loai-bo-long-duong-am-va-lam-diu-da/index.html',
        cta:'Xem Kem tẩy lông Cúc La Mã'
      }
    };
    const chonVung=k=>{
      const d=VUNG[k];if(!d)return;
      cTL.setAttribute('data-vung',k);
      cTL.querySelectorAll('.tl-tab, .tl-mini').forEach(x=>x.classList.toggle('dang',x.dataset.vung===k));
      document.getElementById('tl-tag').textContent=d.tag;
      document.getElementById('tl-ten').textContent=d.ten;
      document.getElementById('tl-mota').textContent=d.mota;
      const ht=document.getElementById('tl-herb-tag'),hh=document.getElementById('tl-herb-title'),hd=document.getElementById('tl-herb-desc');
      if(ht)ht.textContent=d.htag;if(hh)hh.textContent=d.htitle;if(hd)hd.textContent=d.hdesc;
      const p1=document.getElementById('tl-prop-1'),p2=document.getElementById('tl-prop-2');
      if(p1)p1.src=d.p1;if(p2)p2.src=d.p2;
      document.getElementById('tl-nen').src=d.nen;
      const cta=document.getElementById('tl-cta');cta.href=d.link;cta.textContent=d.cta;
    };
    cTL.querySelectorAll('.tl-tab, .tl-mini').forEach(btn=>btn.addEventListener('click',()=>chonVung(btn.dataset.vung)));
    const tlSwipe=cTL.querySelector('.tl-anh-nen');
    const TL_ORD=['nach','vungkin','dathuong'];
    if(tlSwipe){
      let tx=0;
      tlSwipe.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
      tlSwipe.addEventListener('touchend',e=>{
        const dx=e.changedTouches[0].clientX-tx;
        if(Math.abs(dx)>38){
          const i=TL_ORD.indexOf(cTL.getAttribute('data-vung')||'vungkin');
          chonVung(TL_ORD[(i+(dx<0?1:-1)+TL_ORD.length)%TL_ORD.length]);
        }
      },{passive:true});
    }
  }

  /* CONCEPT 04: HƠI ẤM 6 VỊ THẢO DƯỢC ĐÔNG Y — CHUYỂN 3 CẶP ẤM · THÔNG · ĐÚNG CHỖ */
  const cMD=document.getElementById('world-miengdan');
  if(cMD){
    const CAP={
      am:[
        {nh:'Giữ lửa · Ấm sâu và bền lâu',ten:'Quế & Gừng khô',nd:'Gừng khô giúp giữ ấm tại chỗ, còn quế đưa hơi ấm lan tỏa dịu sâu để vùng bụng dưới luôn dễ chịu suốt nhiều giờ.'},
        {nh:'Cân bằng nóng và mát',ten:'Bạc hà & Long não',nd:'Hài hòa giữa vị ấm và vị mát giúp miếng dán ấm lên từ từ, thông thoáng và không gây rát hay bí bách cho làn da.'}
      ],
      thong:[
        {nh:'Khai thông · Xua lạnh và gỡ nghẽn',ten:'Ngải cứu & Hương phụ',nd:'Ngải cứu giúp làm ấm, hương phụ hỗ trợ hành khí và giảm ứ trệ — cặp thảo dược kinh điển trong phụ khoa Đông y.'},
        {nh:'Hương dược liệu dịu nhẹ',ten:'Thảo mộc dịu nhẹ, kín đáo',nd:'Thoang thoảng hương quế ấm và bạc hà mát, không nồng gắt như dầu gió nên đi làm ngồi cạnh đồng nghiệp vẫn hoàn toàn tự tin.'}
      ],
      dungcho:[
        {nh:'Dẫn đường · Lưu thông đúng chỗ',ten:'Ích mẫu & Ngưu tất',nd:'Ích mẫu hỗ trợ lưu thông, ngưu tất dẫn hơi ấm xuống đúng vùng bụng dưới và thắt lưng, giúp dịu cảm giác ê ẩm ngày đèn đỏ.'},
        {nh:'Thiết kế tiện lợi mỗi tháng',ten:'Mỏng nhẹ, cắt nhỏ, túi zip',nd:'Dán được cả bụng dưới lẫn thắt lưng khi đau lan ra sau lưng. Mỗi hộp gồm 6 miếng chia làm 3 túi zip tiện mang theo, hạn dùng 3 năm.'}
      ]
    };
    const box=document.getElementById('cap-chi-tiet');
    cMD.querySelectorAll('.cap-tab').forEach(btn=>btn.addEventListener('click',()=>{
      const arr=CAP[btn.dataset.cap];if(!arr||!box)return;
      cMD.querySelectorAll('.cap-tab').forEach(x=>x.classList.toggle('dang',x===btn));
      box.innerHTML=arr.map(v=>`<div class="vi-thuoc"><small>${v.nh}</small><b>${v.ten}</b><p>${v.nd}</p></div>`).join('');
    }));
  }

  /* Lọc sản phẩm theo 4 nhóm trên trang /san-pham/ + cập nhật tiêu đề đúng theo dòng sản phẩm được chọn */
  const luoiSp=document.getElementById('luoi-sp');
  const cacNhom=luoiSp?[...luoiSp.querySelectorAll('.sp-group')]:[];
  const cacThe=luoiSp?[...luoiSp.querySelectorAll('.the')]:[];
  if(cacThe.length){
    const NHOM_INFO={
      'tat-ca':{h:'Danh mục sản phẩm Obaria',p:'Trọn bộ 4 dòng sản phẩm chăm sóc vùng riêng tư theo quy chuẩn dược phẩm: Son nước hoa vùng kín Obaria, Kem làm hồng vùng kín Obaria Bloom, Miếng dán đau bụng kinh Obaria và Bộ sản phẩm tẩy lông Obaria.'},
      'son':{h:'Son nước hoa vùng kín Obaria',p:'Trọn bộ 3 sắc hương không cồn (Combo 3 · Desire · Muse · Grace) thiết kế đầu bi lăn 10ml tinh tế, lưu hương lên đến 48h (tùy vị trí dùng, chất liệu vải và sinh hoạt).'},
      'bloom':{h:'Kem làm hồng vùng kín Obaria Bloom',p:'Gồm Bản Đặc Biệt Bloom Premium (SensFeel™ & Menthol mát lạnh) và Bloom Thường dịu ẩm, khuyên dùng theo lộ trình 3 tháng.'},
      'mieng-dan':{h:'Miếng dán đau bụng kinh Obaria',p:'Cao dán thảo dược phối hợp 6 vị Đông y theo 3 cặp Ấm – Thông – Đúng chỗ, làm ấm bụng êm dịu và hỗ trợ giảm đau bụng trong kỳ kinh nguyệt.'},
      'tay-long':{h:'Bộ sản phẩm tẩy lông Obaria',p:'Kết hợp Muối Canxi lành tính tinh khiết 99% nhập khẩu từ Đức và chiết xuất thảo dược dịu mát: Kem tẩy lông vùng kín Lô Hội, Kem tẩy lông Trà Xanh và Kem tẩy lông Cúc La Mã.'}
    };
    const pTitle=document.getElementById('sp-page-title'),pDesc=document.getElementById('sp-page-desc');
    const locTheo=nhom=>{
      document.querySelectorAll('.loc').forEach(b=>{
        const on=b.dataset.nhom===nhom;
        b.classList.toggle('chon',on);b.setAttribute('aria-selected',String(on));
      });
      if(cacNhom.length){
        cacNhom.forEach(g=>g.classList.toggle('an',nhom!=='tat-ca'&&g.dataset.nhom!==nhom));
      }else{
        cacThe.forEach(t=>t.classList.toggle('an',nhom!=='tat-ca'&&t.dataset.nhom!==nhom));
      }
      const info=NHOM_INFO[nhom];
      if(info){if(pTitle)pTitle.textContent=info.h;if(pDesc)pDesc.textContent=info.p}
    };
    document.querySelectorAll('button.loc').forEach(b=>b.addEventListener('click',()=>locTheo(b.dataset.nhom)));
    const params=new URLSearchParams(location.search);
    const q=params.get('nhom');
    if(q)locTheo(q);
    const sq=params.get('q');
    if(sq){
      const nq=boDau(sq);
      cacThe.forEach(t=>t.classList.toggle('an',!boDau(t.textContent).includes(nq)));
    }
  }

  /* Trang Giỏ hàng */
  const dsGio=document.getElementById('ds-gio-hang');
  if(dsGio){
    const renderGio=()=>{
      const g=docGio();
      const demEl=document.getElementById('tong-mon');
      const tienEl=document.getElementById('tong-tien');
      if(demEl)demEl.textContent=g.reduce((s,x)=>s+(x.sl||1),0);
      const tongTien=g.reduce((s,x)=>s+(+x.gia||0)*(x.sl||1),0);
      if(tienEl)tienEl.textContent=tongTien?fmtVnd(tongTien):'Liên hệ xác nhận';
      if(!g.length){
        dsGio.innerHTML=`<div class="tom-tat" style="text-align:center"><p style="margin-bottom:18px">Giỏ hàng của nàng đang trống.</p><a class="nut chinh" href="${ROOT}san-pham/index.html">khám phá sản phẩm</a></div>`;
        return;
      }
      dsGio.innerHTML=g.map((x,i)=>`
        <div class="dong-gio">
          <div class="hinh"><img src="${ROOT}anh/${x.anh}" alt="${x.ten}"></div>
          <div>
            <a href="${ROOT}san-pham/index.html" class="serif" style="font-size:19px">${x.ten}</a>
            <div style="font-size:12.5px;color:var(--muc-nhat);margin-top:2px">${x.qc}</div>
            <div style="font-size:14px;color:var(--do);font-weight:500;margin-top:4px">${x.gia?fmtVnd(x.gia)+' · Freeship':'Báo giá chính hãng khi xác nhận'}</div>
          </div>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="so-luong"><button data-gi="${i}" data-d="-1">−</button><span>${x.sl}</span><button data-gi="${i}" data-d="1">+</button></div>
            <button data-xoa="${i}" style="font-size:12px;color:var(--muc-nhat);text-decoration:underline">Xoá</button>
          </div>
        </div>`).join('');
    };
    dsGio.addEventListener('click',e=>{
      const g=docGio();
      if(e.target.dataset.gi!==undefined){g[+e.target.dataset.gi].sl=Math.max(1,g[+e.target.dataset.gi].sl+(+e.target.dataset.d));luuGio(g);renderGio()}
      else if(e.target.dataset.xoa!==undefined){g.splice(+e.target.dataset.xoa,1);luuGio(g);renderGio()}
    });
    renderGio();
  }

  /* Trang Thanh toán & Cảm ơn */
  const formDat=document.getElementById('form-dat-hang');
  if(formDat){
    const tomTatEl=document.getElementById('tom-tat-don');
    const tongTtEl=document.getElementById('tong-tien-tt');
    const g=docGio();
    const tongTien=g.reduce((s,x)=>s+(+x.gia||0)*(x.sl||1),0);
    if(tongTtEl)tongTtEl.textContent=tongTien?fmtVnd(tongTien):'Xác nhận qua Hotline';
    if(tomTatEl){
      tomTatEl.innerHTML=g.length
        ? g.map(x=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--vien)"><span>${x.ten} × <b>${x.sl}</b><br><small style="color:var(--muc-nhat)">${x.qc}</small></span><b style="white-space:nowrap;color:var(--do)">${x.gia?fmtVnd(x.gia*(x.sl||1)):'Liên hệ'}</b></div>`).join('')
        : `<p style="color:var(--muc-nhat)">Chưa có sản phẩm trong giỏ. <a href="${ROOT}san-pham/index.html" style="color:var(--do);text-decoration:underline">Chọn sản phẩm ngay</a>.</p>`;
    }
    formDat.addEventListener('submit',e=>{
      e.preventDefault();
      const fd=new FormData(formDat);
      localStorage.setItem('obaria_don_moi',JSON.stringify({
        ma:'OBR-'+Math.floor(100000+Math.random()*900000),
        ten:fd.get('ten'),sdt:fd.get('sdt'),diachi:fd.get('diachi'),
        kindao:fd.get('kindao')==='on',ghichu:fd.get('ghichu')||'',
        items:docGio(),thoiGian:new Date().toLocaleString('vi-VN')
      }));
      luuGio([]);location.href=ROOT+'cam-on/index.html';
    });
  }
  const camOnEl=document.getElementById('chi-tiet-cam-on');
  if(camOnEl){
    try{
      const don=JSON.parse(localStorage.getItem('obaria_don_moi')||'null');
      if(don){
        document.getElementById('ma-don').textContent=don.ma;
        camOnEl.innerHTML=`<p><b>Người nhận:</b> ${don.ten} · ${don.sdt}</p><p><b>Địa chỉ:</b> ${don.diachi}</p><p><b>Đóng gói:</b> ${don.kindao?'Giao hàng kín đáo (hộp che tên sản phẩm)':'Tiêu chuẩn Obaria'}</p>${don.items&&don.items.length?`<div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--vien);text-align:left">${don.items.map(x=>`<div>• ${x.ten} × ${x.sl}</div>`).join('')}</div>`:''}`;
      }
    }catch{}
  }

  /* Hiện dần khi cuộn + Video tự chạy khi hiện >= 60% */
  const ho=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('ro');ho.unobserve(en.target)}}),{rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('.hien').forEach(e=>ho.observe(e));
  const vo=new IntersectionObserver(es=>es.forEach(en=>{const v=en.target;if(en.intersectionRatio>=.6){v.play().catch(()=>{})}else v.pause()}),{threshold:[0,.6]});
  document.querySelectorAll('video').forEach(v=>vo.observe(v));

  /* Đồng hồ đếm ngược nhảy nhịp từng giây */
  const dhH=document.getElementById('dh-gio'),dhM=document.getElementById('dh-phut'),dhS=document.getElementById('dh-giay'),oGiay=document.getElementById('o-giay');
  if(dhH&&dhM&&dhS){
    const capNhatDH=()=>{
      const now=new Date(),end=new Date();end.setHours(23,59,59,999);
      const diff=Math.max(0,Math.floor((end-now)/1000));
      dhH.textContent=String(Math.floor(diff/3600)).padStart(2,'0');
      dhM.textContent=String(Math.floor((diff%3600)/60)).padStart(2,'0');
      dhS.textContent=String(diff%60).padStart(2,'0');
      if(oGiay&&!it){oGiay.classList.add('tick');setTimeout(()=>oGiay.classList.remove('tick'),260)}
    };
    capNhatDH();setInterval(capNhatDH,1000);
  }

  /* Ánh sáng lướt tuần hoàn qua 8 logo báo chí */
  const oBao=[...document.querySelectorAll('.hang-logo-bao .o-logo-bao')];
  if(oBao.length&&!it){
    let bi=0;
    setInterval(()=>{
      oBao.forEach(x=>x.classList.remove('sang'));
      const cur=oBao[bi%oBao.length];cur.classList.add('sang');
      setTimeout(()=>cur.classList.remove('sang'),1150);
      bi++;
    },2200);
  }

  /* Khối Đặt hàng đếm ngược trên trang chủ (giống trang gốc obaria.com + hiện giá gốc, giá ưu đãi & tự tính Combo!) */
  const fNhanh=document.getElementById('form-dat-nhanh');
  if(fNhanh){
    const oCards=[...fNhanh.querySelectorAll('.op-card')];
    const sumBar=document.getElementById('order-summary-bar');
    const capNhatTomTat=()=>{
      const chosen=[];
      const qtyByKey={};
      let total=0, rawGoc=0, rawBan=0, hasConsult=false;
      oCards.forEach(c=>{
        const v=Math.max(0,parseInt(c.querySelector('input').value,10)||0);
        const k=c.dataset.opKey||'';
        qtyByKey[k]=v;
        c.classList.toggle('co-chon',v>0);
        if(v>0){
          total+=v;
          chosen.push(`${c.dataset.opShort||c.dataset.opName} ×${v}`);
          const g=+c.dataset.opGia||0, goc=+c.dataset.opGoc||g;
          if(g>0){rawBan+=g*v; rawGoc+=goc*v}else{hasConsult=true}
        }
      });
      /* Tự động tính ưu đãi Combo chính hãng (Bộ 3 Son 889k, Combo 3 Bloom, Combo 2/3 Miếng dán, Combo 2/3 Lô Hội) */
      let finalBan=rawBan;
      const dQ=qtyByKey.desire||0, mQ=qtyByKey.muse||0, gQ=qtyByKey.grace||0;
      const sonSet=Math.min(dQ,mQ,gQ);
      if(sonSet>0){ finalBan -= sonSet*((369000+349000+319000)-889000); }
      const bpQ=qtyByKey.bloom_prem||0;
      if(bpQ>=3){ finalBan -= Math.floor(bpQ/3)*(649000*3-1834000); }
      const btQ=qtyByKey.bloom_thuong||0;
      if(btQ>=3){ finalBan -= Math.floor(btQ/3)*(549000*3-1535000); }
      const mdQ=qtyByKey.mieng_dan||0;
      if(mdQ>=3){ finalBan -= Math.floor(mdQ/3)*(179000*3-389000); const rem=mdQ%3; if(rem===2)finalBan-=(179000*2-269000); }
      else if(mdQ===2){ finalBan -= (179000*2-269000); }
      const lhQ=qtyByKey.lo_hoi||0;
      if(lhQ>=3){ finalBan -= Math.floor(lhQ/3)*(299000*3-779000); const rem=lhQ%3; if(rem===2)finalBan-=(299000*2-549000); }
      else if(lhQ===2){ finalBan -= (299000*2-549000); }

      const tietKiem=Math.max(0,rawGoc-finalBan);
      if(sumBar){
        if(!total){
          sumBar.innerHTML='Vui lòng chọn ít nhất 1 sản phẩm bên trên để xem giá ưu đãi &amp; đặt hàng nhanh.';
        }else{
          const priceLine=finalBan>0
            ? `<div style="margin-top:6px;display:flex;justify-content:center;align-items:baseline;flex-wrap:wrap;gap:10px">`
              + `<span>Tổng ưu đãi: <b style="color:var(--do);font-family:'Playfair Display',serif;font-size:21px">${fmtVnd(finalBan)}${hasConsult?' + SP báo giá':''}</b></span>`
              + (rawGoc>finalBan?`<s style="color:#9B8488;font-size:13.5px">${fmtVnd(rawGoc)}</s><span style="padding:2px 10px;border-radius:999px;background:rgba(142,25,22,.1);color:var(--do);font-size:12px;font-weight:600">Tiết kiệm ${fmtVnd(tietKiem)} · Freeship</span>`:'<span style="color:var(--do);font-size:12.5px;font-weight:500">· Freeship toàn quốc</span>')
              + `</div>`
            : `<div style="margin-top:5px;color:var(--do);font-weight:500">Tư vấn viên sẽ báo giá ưu đãi chính hãng ngay khi xác nhận · Freeship toàn quốc</div>`;
          sumBar.innerHTML=`<div>Đang chọn: <b>${total} sản phẩm</b> (${chosen.join(', ')})</div>${priceLine}`;
        }
      }
      return {total,chosen,finalBan};
    };
    fNhanh.querySelectorAll('.ocat-tab').forEach(tab=>tab.addEventListener('click',()=>{
      const cat=tab.dataset.ocat;
      fNhanh.querySelectorAll('.ocat-tab').forEach(x=>{const on=x===tab;x.classList.toggle('dang',on);x.setAttribute('aria-selected',String(on))});
      oCards.forEach(c=>c.classList.toggle('an',c.dataset.ocat!==cat));
    }));
    fNhanh.addEventListener('click',e=>{
      const btn=e.target.closest('[data-opd]');if(!btn)return;
      const inp=btn.parentElement.querySelector('input');
      inp.value=String(Math.max(0,Math.min(50,(parseInt(inp.value,10)||0)+(+btn.dataset.opd))));
      capNhatTomTat();
      if(sumBar&&!it){sumBar.classList.remove('pulse-upd');void sumBar.offsetWidth;sumBar.classList.add('pulse-upd');setTimeout(()=>sumBar.classList.remove('pulse-upd'),420)}
    });
    capNhatTomTat();
    fNhanh.addEventListener('submit',e=>{
      e.preventDefault();
      const {total}=capNhatTomTat();
      const b=document.getElementById('bao-tin');
      if(!total){if(b)b.textContent='Nàng hãy chọn ít nhất 1 sản phẩm trước khi bấm đặt hàng nhé!';return}
      const fd=new FormData(fNhanh);
      const items=oCards.map(c=>({ten:c.dataset.opName,sl:parseInt(c.querySelector('input').value,10)||0})).filter(x=>x.sl>0);
      const ma='OBR-'+Math.floor(100000+Math.random()*900000);
      localStorage.setItem('obaria_don_moi',JSON.stringify({
        ma,ten:fd.get('ten'),sdt:fd.get('sdt'),diachi:fd.get('diachi'),
        kindao:true,ghichu:fd.get('ghichu')||'',items,thoiGian:new Date().toLocaleString('vi-VN')
      }));
      location.href=ROOT+'cam-on/index.html';
    });
  }

  /* Hiệu ứng cuộn: thanh tiến trình + header + sản phẩm/thảo mộc bay + Danh mục sản phẩm 4 dòng đủ phiên bản */
  const dau=document.getElementById('dau');
  const thanhCuon=document.getElementById('thanh-cuon');
  const toc=[...document.querySelectorAll('[data-toc]')];
  const hoaEl=document.getElementById('hoa-khung');
  const vongSec=document.getElementById('sp');
  const nenLua=vongSec?vongSec.querySelector('.nen-lua'):null;
  const spGiuaWrap=document.getElementById('sp-giua');
  const spGiua=[...document.querySelectorAll('#sp-giua .vong-group')];
  const vongTabs=vongSec?[...vongSec.querySelectorAll('.vong-tab')]:[];
  const vNotes=[document.getElementById('vn-1'),document.getElementById('vn-2'),document.getElementById('vn-3')];
  const vTen=document.getElementById('vong-ten');
  const vLink=document.getElementById('vong-link');
  const DM_DONG=[
    {
      theme:'son',ten:'Son nước hoa vùng kín Obaria',btn:'Xem Son nước hoa vùng kín Obaria →',link:'san-pham/son-nuoc-hoa-vung-kin/index.html',
      notes:[
        {sm:'Điểm nổi bật 01',h:'Đủ 3 sắc hương tinh tế',p:'Muse trong trẻo hằng ngày, Grace sang trọng đi làm và Desire (Bản Đặc Biệt) ngọt ấm hẹn hò.'},
        {sm:'Điểm nổi bật 02',h:'Đầu bi lăn 10ml không cồn',p:'Nhỏ gọn kín đáo như thỏi son, dịu nhẹ cho da nhạy cảm và dùng tiết kiệm 3–4 tháng.'},
        {sm:'Điểm nổi bật 03',h:'Lưu hương lên đến 48h',p:'Công thức đậm đặc dịu nhẹ không nồng gắt, giữ sắc hương thanh lịch lên đến 48h (tùy vị trí dùng, chất liệu vải và sinh hoạt).'}
      ]
    },
    {
      theme:'bloom',ten:'Kem làm hồng vùng kín Obaria Bloom',btn:'Xem Kem làm hồng vùng kín Obaria Bloom →',link:'san-pham/kem-lam-hong-vung-kin/index.html',
      notes:[
        {sm:'Điểm nổi bật 01',h:'Đủ 2 phiên bản chuyên biệt',p:'Bloom Thường hộp xanh dịu ẩm và Bloom Premium (Bản Đặc Biệt hộp hồng) thêm SensFeel™ & Menthol mát lạnh.'},
        {sm:'Điểm nổi bật 02',h:'Cơ chế 4 chốt bên trong',p:'Kết hợp Alpha-Arbutin, Vitamin B3, 5 chiết xuất thực vật và YogaBiotics™, không chứa corticoid.'},
        {sm:'Điểm nổi bật 03',h:'Trọn lộ trình 3 tháng',p:'Mỗi hũ 50g dùng khoảng 1 tháng, duy trì đều đặn 3 hũ giúp vùng da sáng mịn hồng hào bền bỉ.'}
      ]
    },
    {
      theme:'miengdan',ten:'Miếng dán đau bụng kinh Obaria',btn:'Xem Miếng dán đau bụng kinh Obaria →',link:'san-pham/mieng-dan-dau-bung-kinh/index.html',
      notes:[
        {sm:'Điểm nổi bật 01',h:'6 vị thảo dược Đông y',p:'Phối hợp theo 3 cặp Ấm – Thông – Đúng chỗ từ Quế, Gừng khô, Ngải cứu, Hương phụ, Ích mẫu và Ngưu tất.'},
        {sm:'Điểm nổi bật 02',h:'Hơi ấm dịu êm, không nóng gắt',p:'Cân bằng nóng và mát nhờ bạc hà, long não giúp vùng bụng dưới và thắt lưng ấm lên nhẹ nhàng.'},
        {sm:'Điểm nổi bật 03',h:'Mỏng nhẹ và kín đáo',p:'Mỗi hộp gồm 6 miếng chia trong 3 túi zip tiện mang đi làm, có thể cắt nhỏ theo vùng cần dán.'}
      ]
    },
    {
      theme:'taylong',ten:'Bộ sản phẩm tẩy lông Obaria',btn:'Xem Bộ sản phẩm tẩy lông Obaria →',link:'san-pham/bo-san-pham-tay-long/index.html',
      notes:[
        {sm:'Điểm nổi bật 01',h:'Muối Canxi lành tính 99%',p:'Nhập khẩu trực tiếp từ hãng Bruno Bock (Đức), làm mềm sợi lông dày cứng chỉ sau 5–7 phút.'},
        {sm:'Điểm nổi bật 02',h:'Chiết xuất thảo dược dịu mát',p:'Kết hợp Lô Hội, Trà Xanh và Cúc La Mã giúp làm dịu làn da, không gây đau rát hay mùi nồng hắc.'},
        {sm:'Điểm nổi bật 03',h:'Đủ 3 phiên bản cho từng vùng',p:'Gồm Kem tẩy lông vùng kín Lô Hội (Nam & Nữ), Kem tẩy lông Trà Xanh (nách) và Cúc La Mã (da thường).'}
      ]
    }
  ];
  let curVong=-1, vongClickLock=0, dialDeg=0;
  const vongOrb=document.getElementById('vong-orb');
  const vongDial=document.getElementById('vong-dial');
  const setVongStage=(idx,dir=0,fromScroll=false)=>{
    if(!vongSec)return;
    const norm=(idx%4+4)%4;
    if(norm===curVong)return;
    const prev=curVong;
    curVong=norm;
    const d=DM_DONG[norm];if(!d)return;
    vongSec.setAttribute('data-theme',d.theme);
    /* Xoay vòng la bàn vàng mượt theo chiều xoay (khi cuộn trên máy tính thì góc xoay đi liên tục theo cuộn) */
    if(vongDial&&!fromScroll){
      vongDial.classList.remove('scroll-spin');
      if(dir!==0){dialDeg+=dir*90}
      else if(prev>=0){
        let diff=norm-prev;
        if(diff>2)diff-=4; if(diff<-2)diff+=4;
        dialDeg+=diff*90;
      }else{dialDeg=norm*90}
      vongDial.style.transform=`rotate(${dialDeg}deg)`;
    }
    spGiua.forEach((grp,i)=>{
      const on=i===norm;
      grp.classList.remove('spin-in-l','spin-in-r');
      grp.classList.toggle('dang',on);
      if(on&&prev>=0){
        void grp.offsetWidth;
        grp.classList.add(dir<0||(dir===0&&norm<prev)?'spin-in-r':'spin-in-l');
      }
    });
    vongTabs.forEach((b,i)=>{const on=i===norm;b.classList.toggle('dang',on);b.setAttribute('aria-selected',String(on))});
    if(spGiuaWrap)spGiuaWrap.href=d.link;
    if(vTen)vTen.textContent=d.ten;
    if(vLink){vLink.href=d.link;vLink.textContent=d.btn}
    d.notes.forEach((n,i)=>{
      const el=vNotes[i];if(!el)return;
      el.innerHTML=`<small>${n.sm}</small><h4>${n.h}</h4><p>${n.p}</p>`;
      el.style.animation='none';void el.offsetWidth;el.style.animation='fadeUpSm .38s ease';
    });
  };
  if(vongSec){
    setVongStage(0);
    const spinVong=dir=>{
      vongClickLock=Date.now()+900;
      setVongStage(curVong+dir,dir);
    };
    const vPrev=document.getElementById('vong-prev'), vNext=document.getElementById('vong-next');
    if(vPrev)vPrev.addEventListener('click',()=>spinVong(-1));
    if(vNext)vNext.addEventListener('click',()=>spinVong(1));

    /* Vuốt/Kéo xoay trực tiếp trên Vòng tròn pha lê (cả cảm ứng điện thoại lẫn chuột máy tính!) */
    if(vongOrb){
      let ox=0,oy=0,ot=0,dragging=false,moved=false;
      const startDrag=(x,y)=>{ox=x;oy=y;ot=Date.now();dragging=true;moved=false;if(vongDial)vongDial.classList.add('dragging')};
      const moveDrag=(x,y)=>{
        if(!dragging)return;
        const dx=x-ox, dy=y-oy;
        if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>8){
          moved=true;
          const liveDeg=dialDeg+(dx*.35);
          if(vongDial)vongDial.style.transform=`rotate(${liveDeg.toFixed(1)}deg)`;
          if(spGiuaWrap)spGiuaWrap.style.transform=`translate(-50%,-50%) rotateY(${Math.max(-28,Math.min(28,dx*.18)).toFixed(1)}deg)`;
        }
      };
      const endDrag=x=>{
        if(!dragging)return;
        dragging=false;
        if(vongDial)vongDial.classList.remove('dragging');
        if(spGiuaWrap)spGiuaWrap.style.transform='';
        const dx=x-ox;
        const vel=Math.abs(dx)/Math.max(1,Date.now()-ot);
        if(moved&&(Math.abs(dx)>28||vel>.25)){
          spinVong(dx<0?1:-1);
        }else if(vongDial){
          vongDial.style.transform=`rotate(${dialDeg}deg)`;
        }
      };
      vongOrb.addEventListener('touchstart',e=>{if(e.touches.length===1)startDrag(e.touches[0].clientX,e.touches[0].clientY)},{passive:true});
      vongOrb.addEventListener('touchmove',e=>{if(e.touches.length===1)moveDrag(e.touches[0].clientX,e.touches[0].clientY)},{passive:true});
      vongOrb.addEventListener('touchend',e=>{endDrag(e.changedTouches[0].clientX)},{passive:true});
      vongOrb.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){startDrag(e.clientX,e.clientY)}});
      addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&dragging)moveDrag(e.clientX,e.clientY)});
      addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&dragging)endDrag(e.clientX)});
      /* Chặn click mở link nhầm khi người dùng đang kéo xoay vòng tròn */
      if(spGiuaWrap)spGiuaWrap.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false}});
    }

    vongTabs.forEach(b=>b.addEventListener('click',()=>{
      const idx=+b.dataset.vidx||0;
      vongClickLock=Date.now()+850;
      setVongStage(idx);
      if(!dt()){
        const top=vongSec.getBoundingClientRect().top+scrollY;
        const maxRange=Math.max(1,vongSec.offsetHeight-innerHeight);
        const targetY=top+maxRange*((idx+0.15)/4);
        scrollTo({top:targetY,behavior:'smooth'});
      }
    }));
  }

  let cho=false;
  function ve(){
    cho=false;
    const vh=innerHeight;
    if(thanhCuon){
      const maxS=Math.max(1,document.documentElement.scrollHeight-vh);
      thanhCuon.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/maxS)).toFixed(4)+')';
    }
    if(dau){
      const dangTroi=scrollY>110;
      dau.classList.toggle('troi',dangTroi);
      if(dangTroi){
        const gy=document.getElementById('goi-y-tim');
        if(gy&&!gy.hidden){gy.hidden=true;const itm=document.getElementById('input-tim');if(itm)itm.blur()}
      }
    }
    if(!it)toc.forEach(el=>{
      if(el.classList.contains('nguoi')&&dt()){el.style.transform='';return}
      const r=el.parentElement.getBoundingClientRect();
      if(r.bottom<-240||r.top>vh+240)return;
      const c=(r.top+r.height/2-vh/2)/vh;
      const s=+el.dataset.toc*(dt()?.65:1);
      el.style.transform='translate3d(0,'+(c*s).toFixed(1)+'px,0) rotate('+((+el.dataset.xoay||0)+c*(+el.dataset.quay||0)).toFixed(2)+'deg)';
    });
    if(hoaEl&&!it){
      const r=hoaEl.parentElement.getBoundingClientRect();
      if(r.bottom>-100&&r.top<vh+100){
        const c=(r.top+r.height/2-vh/2)/vh;
        hoaEl.style.transform='translate3d('+(c*(dt()?-14:-34)).toFixed(1)+'px,'+(c*(dt()?-22:-52)).toFixed(1)+'px,0) rotate('+(c*12).toFixed(1)+'deg)';
      }
    }
    if(vongSec&&!dt()){
      const rv=vongSec.getBoundingClientRect();
      const p=Math.min(1,Math.max(0,-rv.top/Math.max(1,rv.height-vh)));
      if(!it&&nenLua)nenLua.style.transform='translate3d(0,'+((p-.5)*-48).toFixed(1)+'px,0) scale('+(1.04+p*.05).toFixed(3)+')';
      if(Date.now()>vongClickLock&&rv.top<=vh*.25&&rv.bottom>=vh*.5){
        if(!it&&vongDial){
          dialDeg=p*270;
          vongDial.classList.add('scroll-spin');
          vongDial.style.transform=`rotate(${dialDeg.toFixed(1)}deg)`;
        }
        const stage=Math.min(3,Math.floor(p*4));
        setVongStage(stage,0,true);
      }else if(vongDial){
        vongDial.classList.remove('scroll-spin');
      }
    }
  }
  addEventListener('scroll',()=>{if(!cho){cho=true;requestAnimationFrame(ve)}},{passive:true});
  addEventListener('resize',ve);ve();

  if(matchMedia('(hover: none), (pointer: coarse)').matches){
    const the=[...document.querySelectorAll('.the')].filter(c=>c.querySelector('.doi'));
    let n=0;
    setInterval(()=>{n++;the.forEach((c,i)=>setTimeout(()=>c.classList.toggle('lat',n%2===1),i*220))},3600);
  }

  /* ===== HỆ THỐNG HIỆU ỨNG ĐỘNG CAO CẤP 60FPS — CHỈ CHẠY KHI VÀO KHUNG HÌNH (SIÊU NHẸ TRÊN 4G MOBILE) ===== */
  if(!it){
    const runLazyCanvas=(cvId,hostEl,makeItems,drawFrame)=>{
      const cv=document.getElementById(cvId);
      if(!cv||!hostEl)return;
      const ctx=cv.getContext('2d');if(!ctx)return;
      let W=0,H=0,vis=false,raf=0,items=null;
      const resize=()=>{
        const r=hostEl.getBoundingClientRect();
        const dpr=dt()?Math.min(devicePixelRatio||1,1.25):Math.min(devicePixelRatio||1,1.75);
        W=r.width;H=r.height;
        cv.width=Math.max(1,Math.floor(W*dpr));
        cv.height=Math.max(1,Math.floor(H*dpr));
        ctx.setTransform(dpr,0,0,dpr,0,0);
      };
      const tick=()=>{
        raf=0;
        if(!vis||document.hidden)return;
        if(W>0&&H>0){
          if(!items)items=makeItems(dt());
          ctx.clearRect(0,0,W,H);
          drawFrame(ctx,W,H,items,hostEl);
        }
        raf=requestAnimationFrame(tick);
      };
      const toggle=on=>{
        vis=on;
        if(on&&!raf&&!document.hidden){resize();raf=requestAnimationFrame(tick)}
        else if(!on&&raf){cancelAnimationFrame(raf);raf=0}
      };
      addEventListener('resize',()=>{if(vis)resize()});
      new IntersectionObserver(es=>toggle(es[0].isIntersecting),{rootMargin:'90px 0px'}).observe(hostEl);
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else if(!document.hidden&&vis&&!raf){raf=requestAnimationFrame(tick)}});
    };

    /* 1. Canvas Bloom: Cánh hoa anh đào bay + sương ngọc trai (Premium) ↔ Lá thảo mộc & giọt ẩm (Thường) */
    runLazyCanvas('bloom-fx-canvas',cBloom,isMb=>Array.from({length:isMb?15:30},(_,i)=>({
      x:Math.random(),y:Math.random(),
      vy:.00032+Math.random()*.00045,vx:(Math.random()-.35)*.00028,
      sz:6+Math.random()*9,rot:Math.random()*Math.PI*2,vr:(Math.random()-.5)*.018,
      ph:Math.random()*Math.PI*2,sp:.025+Math.random()*.03,spark:i%4===0
    })),(ctx,W,H,pts,host)=>{
      const prem=host.getAttribute('data-ban')!=='thuong';
      for(const p of pts){
        p.y+=prem?p.vy:-p.vy*.85; p.x+=p.vx+Math.sin(p.ph)*.00022; p.rot+=p.vr; p.ph+=p.sp;
        if(p.y>1.08){p.y=-.06;p.x=Math.random()}
        if(p.y<-.08){p.y=1.06;p.x=Math.random()}
        if(p.x>1.06)p.x=-.05; if(p.x<-.06)p.x=1.05;
        const px=p.x*W, py=p.y*H, tw=.45+.55*(.5+.5*Math.sin(p.ph));
        if(p.spark){
          ctx.save();ctx.translate(px,py);
          ctx.fillStyle=prem?`rgba(255,214,228,${(tw*.78).toFixed(2)})`:`rgba(166,224,180,${(tw*.7).toFixed(2)})`;
          ctx.beginPath();
          const r=p.sz*.55;
          for(let k=0;k<8;k++){const rr=k%2===0?r:r*.22,a=k*Math.PI/4;k?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}
          ctx.closePath();ctx.fill();ctx.restore();
        }else if(prem){
          /* Cánh hoa anh đào rơi nghiêng mềm mại */
          ctx.save();ctx.translate(px,py);ctx.rotate(p.rot);ctx.scale(1,.62+.38*Math.cos(p.ph));
          ctx.beginPath();
          ctx.moveTo(0,-p.sz);
          ctx.bezierCurveTo(p.sz*.95,-p.sz*.6,p.sz*.85,p.sz*.75,0,p.sz);
          ctx.bezierCurveTo(-p.sz*.85,p.sz*.75,-p.sz*.95,-p.sz*.6,0,-p.sz);
          ctx.fillStyle=`rgba(244,158,184,${(tw*.56).toFixed(2)})`;
          ctx.fill();ctx.restore();
        }else{
          /* Giọt dưỡng ẩm & lá xanh tinh khiết */
          ctx.beginPath();ctx.arc(px,py,p.sz*.48,0,Math.PI*2);
          ctx.fillStyle=`rgba(128,198,144,${(tw*.3).toFixed(2)})`;
          ctx.strokeStyle=`rgba(255,255,255,${(tw*.65).toFixed(2)})`;ctx.lineWidth=1;
          ctx.fill();ctx.stroke();
        }
      }
    });

    /* 2. Canvas Bộ tẩy lông: Bọt gel spa trong suốt có vệt sáng lấp lánh đổi màu theo 3 phiên bản */
    runLazyCanvas('tl-fx-canvas',cTL,isMb=>Array.from({length:isMb?14:26},()=>({
      x:Math.random(),y:Math.random(),
      vy:.00028+Math.random()*.00048,r:5+Math.random()*13,
      ph:Math.random()*Math.PI*2,sp:.018+Math.random()*.026
    })),(ctx,W,H,pts,host)=>{
      const v=host.getAttribute('data-vung')||'vungkin';
      const col=v==='nach'?'232,148,176':v==='dathuong'?'112,178,236':'92,188,124';
      for(const p of pts){
        p.y-=p.vy; p.ph+=p.sp;
        if(p.y<-.08){p.y=1.08;p.x=Math.random()}
        const px=p.x*W+Math.sin(p.ph)*10, py=p.y*H, a=.3+.45*(.5+.5*Math.sin(p.ph));
        ctx.beginPath();ctx.arc(px,py,p.r,0,Math.PI*2);
        ctx.fillStyle=`rgba(${col},${(a*.18).toFixed(2)})`;
        ctx.strokeStyle=`rgba(${col},${(a*.42).toFixed(2)})`;ctx.lineWidth=1.1;
        ctx.fill();ctx.stroke();
        /* Vệt phản chiếu ánh sáng trên giọt gel */
        ctx.beginPath();ctx.arc(px-p.r*.32,py-p.r*.32,p.r*.22,0,Math.PI*2);
        ctx.fillStyle=`rgba(255,255,255,${(a*.8).toFixed(2)})`;ctx.fill();
      }
    });

    /* 3. Canvas Miếng dán đau bụng kinh: Hạt hơi ấm vàng đồng & dải nhiệt thảo dược dịu êm */
    runLazyCanvas('md-fx-canvas',cMD,isMb=>Array.from({length:isMb?16:30},()=>({
      x:Math.random(),y:Math.random(),
      vy:.00026+Math.random()*.00044,r:2.5+Math.random()*6.5,
      ph:Math.random()*Math.PI*2,sp:.02+Math.random()*.03
    })),(ctx,W,H,pts)=>{
      for(const p of pts){
        p.y-=p.vy; p.ph+=p.sp;
        if(p.y<-.06){p.y=1.06;p.x=Math.random()}
        const px=p.x*W+Math.sin(p.ph)*14, py=p.y*H, a=.26+.58*(.5+.5*Math.sin(p.ph));
        const grd=ctx.createRadialGradient(px,py,0,px,py,p.r*2.4);
        grd.addColorStop(0,`rgba(255,232,168,${a.toFixed(2)})`);
        grd.addColorStop(.5,`rgba(222,146,58,${(a*.42).toFixed(2)})`);
        grd.addColorStop(1,'rgba(222,146,58,0)');
        ctx.fillStyle=grd;ctx.beginPath();ctx.arc(px,py,p.r*2.4,0,Math.PI*2);ctx.fill();
      }
    });

    /* 4. Canvas Vòng tròn pha lê (#sp): Hạt ánh sáng & sao 4 cánh tự đổi sắc theo 4 dòng sản phẩm */
    const vongDinh=document.getElementById('vong');
    runLazyCanvas('vong-fx-canvas',vongDinh,isMb=>Array.from({length:isMb?14:26},(_,i)=>({
      x:Math.random(),y:Math.random(),
      vy:.00018+Math.random()*.00028,vx:(Math.random()-.5)*.00014,
      r:i%3===0?5+Math.random()*4:2.5+Math.random()*6,star:i%3===0,
      ph:Math.random()*Math.PI*2,sp:.022+Math.random()*.028
    })),(ctx,W,H,pts)=>{
      const th=vongSec?vongSec.getAttribute('data-theme'):'son';
      const rgb=th==='bloom'?'232,126,162':th==='taylong'?'92,178,118':th==='miengdan'?'224,154,72':'212,158,108';
      for(const p of pts){
        p.y-=p.vy; p.x+=p.vx; p.ph+=p.sp;
        if(p.y<-.06){p.y=1.06;p.x=Math.random()}
        if(p.x<-.05)p.x=1.05; if(p.x>1.05)p.x=-.05;
        const px=p.x*W, py=p.y*H, tw=.3+.7*(.5+.5*Math.sin(p.ph));
        if(p.star){
          ctx.save();ctx.translate(px,py);
          ctx.fillStyle=`rgba(255,253,248,${(tw*.9).toFixed(2)})`;
          ctx.beginPath();
          const r=p.r*(.7+.35*tw);
          for(let k=0;k<8;k++){const rr=k%2===0?r:r*.22,a=k*Math.PI/4;k?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}
          ctx.closePath();ctx.fill();ctx.restore();
        }else{
          ctx.beginPath();ctx.arc(px,py,p.r,0,Math.PI*2);
          ctx.fillStyle=`rgba(${rgb},${(tw*.26).toFixed(2)})`;ctx.fill();
        }
      }
    });

    /* 5. Kinetic Scroll Reveal Choreography cho toàn bộ 47 trang (mượt GPU, không bao giờ kẹt ẩn) */
    const addReveal=(sel,cls,staggerMax)=>{
      const nodes=[...document.querySelectorAll(sel)].filter(el=>!el.classList.contains('hien')&&!el.closest('.hero-slider'));
      nodes.forEach((el,i)=>{
        el.classList.add(cls);
        if(staggerMax){el.style.transitionDelay=((i%staggerMax)*60)+'ms'}
      });
    };
    addReveal('.son-dau,.bloom-nd,.tl-nd,.md-nd,.vong-header,.award-text,.vtv-info,.order-head,.dau-trang-con h1','ob-reveal',0);
    addReveal('.bloom-khung-anh,.tl-anh-nen,.md-khung-anh,.vtv-stage,.award-card,.the-blog .anh-b','ob-curtain',3);
    addReveal('.bf-card,.moc-lt,.tl-pillar,.vi-thuoc,.the,.the-cn,.award-stats > div','ob-reveal',4);
    addReveal('.son-trai,.son-phai','ob-reveal',2);

    const revNodes=[...document.querySelectorAll('.ob-reveal,.ob-left,.ob-right,.ob-curtain')];
    if(revNodes.length){
      const checkVis=()=>{
        for(const el of revNodes){
          if(el.classList.contains('ob-in'))continue;
          const r=el.getBoundingClientRect();
          if(r.top<innerHeight*1.04&&r.bottom>-40){el.classList.add('ob-in')}
        }
      };
      const ro=new IntersectionObserver(es=>{
        es.forEach(en=>{
          if(en.isIntersecting){
            en.target.classList.add('ob-in');
            ro.unobserve(en.target);
          }
        });
      },{threshold:.02,rootMargin:'40px 0px 40px 0px'});
      revNodes.forEach(el=>ro.observe(el));
      checkVis();
      addEventListener('scroll',checkVis,{passive:true});
      addEventListener('resize',checkVis,{passive:true});
    }

    /* 6. Hiệu ứng đếm số mượt mà (Top 10 · 19+ · 99%) khi cuộn tới */
    const cntNodes=[...document.querySelectorAll('[data-count]')];
    if(cntNodes.length){
      const co=new IntersectionObserver(es=>{
        es.forEach(en=>{
          if(!en.isIntersecting)return;
          const el=en.target, target=+el.dataset.count||0;
          co.unobserve(el);
          if(!target)return;
          const t0=performance.now(), dur=900;
          const step=now=>{
            const k=Math.min(1,(now-t0)/dur);
            const eased=1-Math.pow(1-k,3);
            el.textContent=String(Math.max(1,Math.round(target*eased)));
            if(k<1)requestAnimationFrame(step);
            else el.textContent=String(target);
          };
          requestAnimationFrame(step);
        });
      },{threshold:.3});
      cntNodes.forEach(el=>co.observe(el));
    }

    /* 7. Chiều sâu 3 lớp theo chuột cho Hero + 3D Silk-Tilt & Glare cho thẻ (CHỈ Desktop chuột mịn) */
    if(matchMedia('(hover: hover) and (pointer: fine)').matches){
      if(hs){
        let tx=0,ty=0,cx=0,cy=0,hRaf=0;
        const stepHero=()=>{
          cx+=(tx-cx)*.09; cy+=(ty-cy)*.09;
          hs.style.setProperty('--hx',cx.toFixed(1)+'px');
          hs.style.setProperty('--hy',cy.toFixed(1)+'px');
          if(Math.abs(tx-cx)>.08||Math.abs(ty-cy)>.08)hRaf=requestAnimationFrame(stepHero);
          else hRaf=0;
        };
        hs.addEventListener('pointermove',e=>{
          const r=hs.getBoundingClientRect();
          tx=((e.clientX-r.left)/Math.max(1,r.width)-.5)*16;
          ty=((e.clientY-r.top)/Math.max(1,r.height)-.5)*12;
          if(!hRaf)hRaf=requestAnimationFrame(stepHero);
        });
        hs.addEventListener('pointerleave',()=>{tx=0;ty=0;if(!hRaf)hRaf=requestAnimationFrame(stepHero)});
      }
      document.querySelectorAll('.the,.op-card,.award-card,.the-blog,.bai,.moc-lt,.tl-pillar,.bf-card').forEach(card=>{
        card.classList.add('ob-tilt');
        card.addEventListener('pointermove',e=>{
          const r=card.getBoundingClientRect();
          const px=(e.clientX-r.left)/Math.max(1,r.width);
          const py=(e.clientY-r.top)/Math.max(1,r.height);
          card.style.setProperty('--gx',(px*100).toFixed(1)+'%');
          card.style.setProperty('--gy',(py*100).toFixed(1)+'%');
          const rx=((.5-py)*5.5).toFixed(2);
          const ry=((px-.5)*5.5).toFixed(2);
          card.style.transform=`perspective(850px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        });
        card.addEventListener('pointerleave',()=>{card.style.transform=''});
      });
    }

    /* 8. Sao 4 cánh champagne bung nhẹ khi chạm đổi mùi / phiên bản / thêm giỏ (Desktop & Mobile) */
    const spawnSparks=(x,y)=>{
      if(!x&&!y)return;
      for(let i=0;i<6;i++){
        const sp=document.createElement('span');
        sp.className='ob-spark';
        const ang=(Math.PI*2*i/6)+(Math.random()-.5)*.45;
        const dist=22+Math.random()*28;
        const dx=Math.cos(ang)*dist, dy=Math.sin(ang)*dist;
        sp.style.left=(x-6)+'px'; sp.style.top=(y-6)+'px';
        document.body.appendChild(sp);
        if(sp.animate){
          const a=sp.animate([
            {transform:'translate(0,0) scale(.4) rotate(0deg)',opacity:1},
            {transform:`translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(1.1) rotate(90deg)`,opacity:0}
          ],{duration:480+Math.random()*140,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
          a.onfinish=()=>sp.remove();
        }else{setTimeout(()=>sp.remove(),480)}
      }
    };
    document.addEventListener('click',e=>{
      const trg=e.target.closest('.hs-tab,.son-tab,.son-bottle,.stage-arrow,.bloom-jar,.bloom-tab,.tl-mini,.tl-tab,.cap-tab,.vong-tab,.vong-spin-btn,.ocat-tab,.chot-btn,[data-opd],[data-add]');
      if(!trg)return;
      const r=trg.getBoundingClientRect();
      const cx=e.clientX||r.left+r.width/2, cy=e.clientY||r.top+r.height/2;
      spawnSparks(cx,cy);
    });
  }
})();
