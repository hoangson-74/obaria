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
        const dpr=Math.min(devicePixelRatio||1,2);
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
      const count=dt()?22:42;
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
        ctx.shadowBlur=10;
        ctx.beginPath();
        for(let i=0;i<8;i++){
          const rr=i%2===0?rad:rad*.24;
          const a=(i*Math.PI)/4;
          if(i===0)ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);
          else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
        }
        ctx.closePath();ctx.fill();ctx.restore();
      };
      let vis=true;
      new IntersectionObserver(es=>{vis=es[0].isIntersecting},{threshold:0}).observe(cv.parentElement);
      const tick=()=>{
        if(vis&&W>0&&H>0){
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
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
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
    moBtn.addEventListener('click',()=>{ngan.classList.add('mo-ra');ngan.setAttribute('aria-hidden','false')});
    const dong=()=>{ngan.classList.remove('mo-ra');ngan.setAttribute('aria-hidden','true')};
    if(dongBtn)dongBtn.addEventListener('click',dong);
    ngan.addEventListener('click',e=>{if(e.target===ngan||e.target.tagName==='A')dong()});
  }

  const DANH_MUC_TIM=[
    {ten:'Son nước hoa vùng kín Obaria Muse 10ml',mo:'Trong trẻo hằng ngày · Không cồn · YogaBiotics™',anh:'cat-muse.webp',slug:'son-nuoc-hoa-vung-kin-obaria-muse',tu:'son nuoc hoa muse hong hang ngay di lam le hoa hong'},
    {ten:'Son nước hoa vùng kín Obaria Grace 10ml',mo:'Thanh lịch đi làm · Hoa cam, hoa nhài, quả óc chó',anh:'cat-grace.webp',slug:'son-nuoc-hoa-vung-kin-obaria-grace',tu:'son nuoc hoa grace vang dong di lam gap khach hoa cam nhai'},
    {ten:'Son nước hoa vùng kín Obaria Desire 10ml',mo:'Phiên bản đặc biệt hẹn hò · SensFeel™ for Her',anh:'cat-desire.webp',slug:'son-nuoc-hoa-vung-kin-obaria-desire',tu:'son nuoc hoa desire do ruou buoi toi hen ho cap doi sensfeel'},
    {ten:'Bộ 3 đủ mood Son nước hoa Obaria (3 × 10ml)',mo:'Trọn bộ Muse · Grace · Desire · Đổi hương mỗi dịp',anh:'concept-son.jpg',slug:'combo-3-combo-son-nuoc-hoa-vung-kin-obaria',tu:'combo bo 3 du mood son nuoc hoa muse grace desire'},
    {ten:'Kem dưỡng hồng vùng kín Obaria Bloom 50g',mo:'Hộp xanh · Dịu ẩm mỗi ngày · 4 chốt chăm sóc',anh:'cat-bloom-single.webp',slug:'kem-duong-hong-vung-kin-obaria-bloom',tu:'kem duong hong bloom hop xanh sang da 4 chot'},
    {ten:'Kem dưỡng hồng Obaria Bloom Premium 50g',mo:'Hộp hồng · Thêm hương hoa nhài SensFeel™ & Menthol',anh:'cat-bloom-prem.webp',slug:'kem-duong-hong-vung-kin-obaria-bloom-premium',tu:'kem duong hong bloom premium hop hong cao cap sensfeel menthol'},
    {ten:'Kem tẩy lông vùng kín Lô Hội Obaria 50g',mo:'Bộ sản phẩm tẩy lông · Cho Nam & Nữ · Sạch gọn 5–7 phút',anh:'cat-lohoi.webp',slug:'kem-tay-long-lo-hoi',tu:'bo san pham tay long kem tay long vung kin lo hoi muoi canxi nam nu'},
    {ten:'Kem tẩy lông Trà Xanh Obaria 50g',mo:'Bộ sản phẩm tẩy lông · Chiết xuất lá Trà Xanh · Vùng nách',anh:'cat-taylong.webp',slug:'kem-tay-long-tra-xanh-obaria',tu:'bo san pham tay long kem tay long tra xanh vung nach duoi canh tay'},
    {ten:'Kem tẩy lông Cúc La Mã Obaria 50g',mo:'Bộ sản phẩm tẩy lông · Chiết xuất Cúc La Mã · Tay chân',anh:'cat-cuclama.webp',slug:'kem-tay-long-cuc-la-ma-obaria-giup-loai-bo-long-duong-am-va-lam-diu-da',tu:'bo san pham tay long kem tay long cuc la ma tay chan da thuong'},
    {ten:'Miếng dán đau bụng kinh 6 vị thảo dược Obaria',mo:'Hộp 6 miếng (3 túi zip) · 3 cặp Ấm – Thông – Đúng chỗ',anh:'cat-miengdan.webp',slug:'mieng-dan-dau-bung-kinh-thao-duoc-obaria',tu:'mieng dan dau bung kinh ngay dau thao duoc ngai cuu gung que dong y'}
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
  if(anhChinh){
    document.querySelectorAll('.anh-phu button').forEach(b=>b.addEventListener('click',()=>{
      document.querySelectorAll('.anh-phu button').forEach(x=>x.classList.remove('dang'));
      b.classList.add('dang');
      anhChinh.src=b.dataset.src;
      anhChinh.classList.toggle('vua',b.dataset.vua==='1');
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

  /* CONCEPT 01: PHÒNG HƯƠNG OBARIA — HIỆN ĐỦ 3 CHAI MUSE · GRACE · DESIRE & XOAY MƯỢT VÀO TÂM */
  const cSon=document.getElementById('world-son');
  if(cSon){
    const MUI={
      muse:{
        mood:'MUSE · NHẸ NHÀNG · TRONG TRẺO HẰNG NGÀY',
        ten:'Obaria Muse — Nhẹ nhàng, trong trẻo mỗi ngày',
        mota:'Phù hợp nhất khi dùng hằng ngày: thơm nhẹ nhàng, không quá nồng, không phô trương. Đứng cách một mét không ai biết — chỉ vừa đủ để nàng thấy mình sạch thoáng, chỉn chu và tự tin hơn.',
        key:'✦ YogaBiotics™ (Hàn Quốc) · Trong trẻo, tinh khôi, tự tin suốt ngày dài',
        t1:'Lê, hoa hồng, lá xanh, trái cây chín mọng, vỏ cam',
        t2:'Hoa hồng, diên vĩ, đào, hoa nhài, lan Nam Phi',
        t3:'Hổ phách, gỗ tuyết tùng, xạ hương, gỗ đàn hương',
        link:'san-pham/son-nuoc-hoa-vung-kin-obaria-muse/index.html',
        cta:'Xem chi tiết Obaria Muse'
      },
      grace:{
        mood:'GRACE · THANH LỊCH · ĐI LÀM GẶP KHÁCH',
        ten:'Obaria Grace — Thanh lịch, trưởng thành, sang trọng',
        mota:'Phù hợp nhất khi đi làm, gặp khách hàng hay đi tiệc cần sự chỉn chu. Hương hoa cam tinh khiết hòa cùng hoa nhài, quả óc chó dịu dàng — sang trọng và kín đáo ở cự ly gần.',
        key:'✦ YogaBiotics™ (Hàn Quốc) · Thanh lịch, trưởng thành, sang trọng đầy khí chất',
        t1:'Hoa cam (sạch sẽ, tinh khiết)',
        t2:'Hoa nhài, quả óc chó (mềm mại, ngọt dịu)',
        t3:'Hoắc hương, đậu tonka, diên vĩ, benzoin (dịu dàng, chỉn chu)',
        link:'san-pham/son-nuoc-hoa-vung-kin-obaria-grace/index.html',
        cta:'Xem chi tiết Obaria Grace'
      },
      desire:{
        mood:'DESIRE · NGỌT ẤM · QUYẾN RŨ HẸN HÒ',
        ten:'Obaria Desire — Một đêm, ba tầng cảm xúc',
        mota:'Phiên bản đặc biệt dành riêng cho những buổi hẹn hò và khoảnh khắc riêng tư của hai người. Hương ngọt ấm, sâu lắng, chỉ tỏa ra khi ở cự ly thật gần — nồng nàn mà vẫn dịu nhẹ cho làn da.',
        key:'✦ SensFeel™ for Her (Tây Ban Nha) · Ngọt ấm, sâu lắng, quyến rũ ở cự ly gần',
        t1:'Quýt, cam bergamot, tiêu đen, rum (Khi ánh mắt chạm nhau)',
        t2:'Nhài Sambac, mộc lan, hoa hồng, diên vĩ (Khi khoảng cách không còn)',
        t3:'Gỗ đàn hương, hoắc hương, đậu tonka, xạ hương trắng, hổ phách, benzoin',
        link:'san-pham/son-nuoc-hoa-vung-kin-obaria-desire/index.html',
        cta:'Xem chi tiết Obaria Desire'
      }
    };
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
    };
    cSon.querySelectorAll('.son-tab, .son-bottle').forEach(btn=>btn.addEventListener('click',()=>chonMui(btn.dataset.mui)));
  }

  /* CONCEPT 02: KEM DƯỠNG HỒNG OBARIA BLOOM — 2 ẢNH NGƯỜI MẪU RIÊNG + 4 CHỐT TƯƠNG TÁC */
  const cBloom=document.getElementById('world-bloom');
  if(cBloom){
    const BL={
      thuong:{
        badge:'✦ Bloom Thường · Dịu ẩm tự nhiên',
        ten:'Obaria Bloom Thường (50g)',
        so:'Hộp xanh · Dịu ẩm, sáng mịn và hồng dịu dàng mỗi ngày',
        note:'<b>Bản thường — Đẹp dịu dàng mỗi ngày:</b> Ưu tiên dưỡng ẩm, làm mềm và chăm da trọn bộ 4 chốt mỗi ngày tại nhà, kín đáo — không ai cần biết.',
        link:'san-pham/kem-duong-hong-vung-kin-obaria-bloom/index.html',
        cta:'Xem chi tiết Bloom Thường'
      },
      premium:{
        badge:'✦ Bloom Premium · SensFeel™ & Menthol mát lạnh',
        ten:'Obaria Bloom Premium (50g)',
        so:'Hộp hồng · Thêm hương hoa nhài SensFeel™ & Menthol mát lạnh',
        note:'<b>Bản đặc biệt — Không chỉ dưỡng hồng, mà còn là trải nghiệm quyến rũ:</b> Giữ trọn nền 4 chốt của Bloom, bổ sung <b>SensFeel™ for Her (Tây Ban Nha)</b> sắc hương nữ tính và <b>Menthol</b> mát lạnh tức thì.',
        link:'san-pham/kem-duong-hong-vung-kin-obaria-bloom-premium/index.html',
        cta:'Xem chi tiết Bloom Premium'
      }
    };
    const CHOT={
      '1':{h:'5 chiết xuất thực vật chống oxy hóa',p:'Việt quất đỏ, vỏ quýt Ôn Châu, hắc mai biển, hạt vải và lá xoài góp phần bảo vệ bề mặt da khỏi tác nhân gây sạm xỉn mỗi ngày.'},
      '2':{h:'Alpha-Arbutin · Khóa công tắc tạo sạm',p:'Hỗ trợ làm đều tông màu da vùng bikini một cách dịu nhẹ, hướng tới vẻ hồng hào tự nhiên mà không chứa hydroquinone hay corticoid.'},
      '3':{h:'Niacinamide (Vitamin B3) · Chặn xe chở màu',p:'Hỗ trợ giảm sự phân bố sắc tố lên bề mặt, đồng thời củng cố hàng rào ẩm để làn da nhạy cảm luôn mịn màng, êm dịu.'},
      '4':{h:'YogaBiotics™ & Mật ong lên men · Đẩy băng chuyền',p:'Hỗ trợ làm mới bề mặt da dịu nhẹ kết hợp Panthenol (B5) dưỡng ẩm sâu, giúp vùng da chăm sóc sáng khỏe bền bỉ sau mỗi tuần.'}
    };
    cBloom.querySelectorAll('.bloom-jar').forEach(btn=>btn.addEventListener('click',()=>{
      const k=btn.dataset.ban, d=BL[k];if(!d)return;
      cBloom.setAttribute('data-ban',k);
      cBloom.querySelectorAll('.bloom-jar').forEach(x=>{const on=x.dataset.ban===k;x.classList.toggle('dang',on);x.setAttribute('aria-selected',String(on))});
      const bEl=document.getElementById('bloom-live-badge');if(bEl)bEl.textContent=d.badge;
      document.getElementById('bloom-hu-ten').textContent=d.ten;
      document.getElementById('bloom-so').textContent=d.so;
      document.getElementById('bloom-prem-note').innerHTML=d.note;
      const cta=document.getElementById('bloom-cta');cta.href=d.link;cta.textContent=d.cta;
      const cta2=document.getElementById('bloom-cta-2');
      if(cta2){
        cta2.href=k==='premium'?'san-pham/kem-duong-hong-vung-kin-obaria-bloom/index.html':'san-pham/kem-duong-hong-vung-kin-obaria-bloom-premium/index.html';
        cta2.textContent=k==='premium'?'Xem chi tiết Bloom Thường':'Xem chi tiết Bloom Premium';
      }
    }));
    const chotBox=document.getElementById('chot-detail');
    cBloom.querySelectorAll('.chot-btn').forEach(btn=>btn.addEventListener('click',()=>{
      const d=CHOT[btn.dataset.chot];if(!d||!chotBox)return;
      cBloom.querySelectorAll('.chot-btn').forEach(x=>{const on=x===btn;x.classList.toggle('dang',on);x.setAttribute('aria-selected',String(on))});
      chotBox.innerHTML=`<h4>${d.h}</h4><p>${d.p}</p>`;
      chotBox.style.animation='none';void chotBox.offsetWidth;chotBox.style.animation='';
    }));
  }

  /* CONCEPT 03: BỘ SẢN PHẨM TẨY LÔNG OBARIA — HIỆN ĐỦ 3 TUÝP LÔ HỘI · TRÀ XANH · CÚC LA MÃ */
  const cTL=document.getElementById('world-taylong');
  if(cTL){
    const VUNG={
      vungkin:{
        tag:'03 · Bộ sản phẩm tẩy lông Obaria · Êm ái · Dịu mát · Cho Nam & Nữ',
        ten:'Bộ sản phẩm tẩy lông — Sạch thoáng vùng riêng (Nam & Nữ)',
        mota:'Đầy đủ các phiên bản riêng cho từng vùng da cùng định hướng chu trình dưỡng dịu sau tẩy. Phiên bản Lô Hội vùng kín giúp nam giới gọn gàng chỉn chu, nữ giới mịn màng tự tin — kết hợp bộ ba Dịu – Mát – Mềm và Zinc Ricinoleate khử mùi hắc để mở nắp thơm nhẹ.',
        nen:'anh/concept-tay-long.jpg',
        link:'san-pham/kem-tay-long-lo-hoi/index.html',
        cta:'Xem chi tiết Lô Hội Vùng kín'
      },
      nach:{
        tag:'03 · Bộ sản phẩm tẩy lông · Dành riêng vùng da dưới cánh tay',
        ten:'Kem tẩy lông Trà Xanh Obaria (Vùng nách)',
        mota:'Chiết xuất lá Trà Xanh dịu nhẹ giúp loại bỏ lông vùng nách gọn gàng trong 5–7 phút, giữ bề mặt da dưới cánh tay thoáng sạch, mịn màng mà không trầy xước như dao cạo.',
        nen:'anh/concept-traxanh.jpg',
        link:'san-pham/kem-tay-long-tra-xanh-obaria/index.html',
        cta:'Xem chi tiết Trà Xanh Vùng nách'
      },
      taychan:{
        tag:'03 · Bộ sản phẩm tẩy lông · Dành cho da thường vùng tay, chân',
        ten:'Kem tẩy lông Cúc La Mã Obaria (Da thường)',
        mota:'Chiết xuất hoa Cúc La Mã lành tính kết hợp dưỡng ẩm dịu nhẹ, làm sạch lông tay chân nhanh gọn trong 5–7 phút để làn da ẩm mượt và lông mọc lại mềm mại hơn.',
        nen:'anh/concept-cuclama.jpg',
        link:'san-pham/kem-tay-long-cuc-la-ma-obaria-giup-loai-bo-long-duong-am-va-lam-diu-da/index.html',
        cta:'Xem chi tiết Cúc La Mã Tay chân'
      }
    };
    const chonVung=k=>{
      const d=VUNG[k];if(!d)return;
      cTL.setAttribute('data-vung',k);
      cTL.querySelectorAll('.tl-tab, .tl-mini').forEach(x=>x.classList.toggle('dang',x.dataset.vung===k));
      document.getElementById('tl-tag').textContent=d.tag;
      document.getElementById('tl-ten').textContent=d.ten;
      document.getElementById('tl-mota').textContent=d.mota;
      document.getElementById('tl-nen').src=d.nen;
      const cta=document.getElementById('tl-cta');cta.href=d.link;cta.textContent=d.cta;
    };
    cTL.querySelectorAll('.tl-tab, .tl-mini').forEach(btn=>btn.addEventListener('click',()=>chonVung(btn.dataset.vung)));
  }

  /* CONCEPT 04: HƠI ẤM 6 VỊ ĐÔNG Y — CHUYỂN 3 CẶP ẤM · THÔNG · ĐÚNG CHỖ */
  const cMD=document.getElementById('world-miengdan');
  if(cMD){
    const CAP={
      am:[
        {nh:'Giữ lửa · Giữ ấm, ấm bền',ten:'Quế & Gừng khô',nd:'Gừng khô giữ ấm tại chỗ, quế đưa hơi ấm đi sâu và lan ra — hơi ấm vừa tập trung vừa bền lâu suốt buổi.'},
        {nh:'Cân bằng nóng – mát',ten:'Bạc hà & Long não',nd:'Không phải miếng giữ nhiệt bột sắt nóng gắt: vị nóng có vị mát cân lại, ấm êm từ từ, thông thoáng, không bí.'}
      ],
      thong:[
        {nh:'Khai thông · Xua lạnh, gỡ nghẽn',ten:'Ngải cứu & Hương phụ',nd:'Ngải cứu giúp làm ấm, hương phụ giúp hành khí, giảm ứ trệ — cặp thảo dược kinh điển trong phụ khoa Đông y (bài Ngải phụ noãn cung hoàn).'},
        {nh:'Thơm nhẹ mùi dược liệu',ten:'Ngửi gần mới thấy',nd:'Thoang thoảng quế ấm và bạc hà mát, xa hơn 1 mét không lan mùi như dầu gió — đi làm ngồi cạnh đồng nghiệp vẫn tự tin.'}
      ],
      dungcho:[
        {nh:'Dẫn đường · Lưu thông, đúng chỗ',ten:'Ích mẫu & Ngưu tất',nd:'Ích mẫu lo lưu thông, ngưu tất dẫn xuống đúng vùng bụng dưới và thắt lưng, giúp dịu cảm giác ê ẩm thắt lưng ngày đèn đỏ.'},
        {nh:'Thiết kế tiện mang theo',ten:'Mỏng nhẹ · Cắt nhỏ · Túi zip',nd:'Dán bụng dưới (dưới rốn) & thắt lưng (ngang eo). Hộp 6 miếng chia 3 túi zip 2 miếng tiện mang theo, hạn dùng 3 năm.'}
      ]
    };
    const box=document.getElementById('cap-chi-tiet');
    cMD.querySelectorAll('.cap-tab').forEach(btn=>btn.addEventListener('click',()=>{
      const arr=CAP[btn.dataset.cap];if(!arr||!box)return;
      cMD.querySelectorAll('.cap-tab').forEach(x=>x.classList.toggle('dang',x===btn));
      box.innerHTML=arr.map(v=>`<div class="vi-thuoc"><small>${v.nh}</small><b>${v.ten}</b><p>${v.nd}</p></div>`).join('');
    }));
  }

  /* Lọc sản phẩm + Nút trượt ngang dải Boutique */
  const luoiSp=document.getElementById('luoi-sp');
  const cacThe=luoiSp?[...luoiSp.querySelectorAll('.the')]:[];
  if(cacThe.length){
    const locTheo=nhom=>{
      document.querySelectorAll('.loc').forEach(b=>{
        const on=b.dataset.nhom===nhom;
        b.classList.toggle('chon',on);b.setAttribute('aria-selected',String(on));
      });
      cacThe.forEach(t=>t.classList.toggle('an',nhom!=='tat-ca'&&t.dataset.nhom!==nhom));
      if(luoiSp.classList.contains('rail-sp'))luoiSp.scrollTo({left:0,behavior:'smooth'});
    };
    document.querySelectorAll('.loc').forEach(b=>b.addEventListener('click',()=>locTheo(b.dataset.nhom)));
    const params=new URLSearchParams(location.search);
    const q=params.get('nhom');
    if(q)locTheo(q);
    const sq=params.get('q');
    if(sq){
      const nq=boDau(sq);
      cacThe.forEach(t=>t.classList.toggle('an',!boDau(t.textContent).includes(nq)));
    }
    const btnTruoc=document.getElementById('rail-truoc'), btnSau=document.getElementById('rail-sau');
    if(btnTruoc&&btnSau){
      btnTruoc.addEventListener('click',()=>luoiSp.scrollBy({left:-330,behavior:'smooth'}));
      btnSau.addEventListener('click',()=>luoiSp.scrollBy({left:330,behavior:'smooth'}));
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

  /* Form nhận tin */
  const ft=document.getElementById('form-tin');
  if(ft)ft.addEventListener('submit',e=>{
    e.preventDefault();
    const b=document.getElementById('bao-tin');
    if(b)b.textContent='Cảm ơn nàng đã đăng ký. Obaria sẽ gửi thông tin ưu đãi kín đáo đến nàng.';
    ft.reset();
  });

  /* Hiệu ứng cuộn: thanh tiến trình + header + sản phẩm/thảo mộc bay + hoa câu chuyện + vòng kính 24h */
  const dau=document.getElementById('dau');
  const thanhCuon=document.getElementById('thanh-cuon');
  const toc=[...document.querySelectorAll('[data-toc]')];
  const hoaEl=document.getElementById('hoa-khung');
  const vong=document.getElementById('vong');
  const vongEl=vong?vong.querySelector('.vong'):null;
  const nenLua=vong?vong.querySelector('.nen-lua'):null;
  const diem=vong?[...vong.querySelectorAll('.diem')]:[];
  const spGiua=[...document.querySelectorAll('#sp-giua img')];
  const goc=[200,330,20,120];
  const quy=vong?vong.querySelector('.quy'):null;
  const quyI=quy?[...quy.children]:[];
  const cuoi=vong?vong.querySelector('.vong-cuoi'):null;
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
    if(vong&&vongEl){
      const rv=vong.getBoundingClientRect();
      const p=Math.min(1,Math.max(0,-rv.top/Math.max(1,rv.height-vh)));
      if(!it&&nenLua)nenLua.style.transform='translate3d(0,'+((p-.5)*-56).toFixed(1)+'px,0) scale('+(1.04+p*.05).toFixed(3)+')';
      const stage=Math.min(3,Math.floor(p*4));
      spGiua.forEach((img,i)=>img.classList.toggle('dang',i===stage));
      if(!dt()){
        const w=vongEl.clientWidth,R=w/2,cx=R,cy=R;
        diem.forEach((d,i)=>{
          const a=(goc[i]-p*170)*Math.PI/180;
          const x=cx+R*Math.cos(a),y=cy+R*Math.sin(a);
          const sinA=Math.sin(a);
          const op=sinA>.55?Math.max(0,1-(sinA-.55)/.3):(sinA<-.5?Math.max(0,1-(-.5-sinA)/.25):1);
          d.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
          d.style.opacity=op.toFixed(2);
          d.classList.toggle('nguoc',Math.cos(a)<-.2);
        });
        if(cuoi)cuoi.classList.toggle('dang',p>.72);
      }else{
        const q=Math.min(1,p/.8),k=Math.min(3,Math.round(q*3)),het=p>.84;
        diem.forEach((d,i)=>{d.style.transform='';d.style.opacity='';d.classList.toggle('dang',!het&&i===k)});
        quyI.forEach((d,i)=>d.classList.toggle('dang',!het&&i===k));
        if(cuoi)cuoi.classList.toggle('dang',het);
        if(quy)quy.style.transform='rotate('+(-q*270).toFixed(1)+'deg)';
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
})();
