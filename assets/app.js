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

  /* Menu điện thoại */
  const ngan=document.getElementById('ngan-menu');
  const moBtn=document.getElementById('mo-menu');
  const dongBtn=document.getElementById('dong-menu');
  if(ngan&&moBtn){
    moBtn.addEventListener('click',()=>{ngan.classList.add('mo-ra');ngan.setAttribute('aria-hidden','false')});
    const dong=()=>{ngan.classList.remove('mo-ra');ngan.setAttribute('aria-hidden','true')};
    if(dongBtn)dongBtn.addEventListener('click',dong);
    ngan.addEventListener('click',e=>{if(e.target===ngan||e.target.tagName==='A')dong()});
  }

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

  window.obariaThemGio=function(item,chuyenTrang){
    const g=docGio();
    const f=g.find(x=>x.slug===item.slug);
    if(f)f.sl+=(item.sl||1);else g.push({slug:item.slug,ten:item.ten,qc:item.qc,anh:item.anh,sl:item.sl||1});
    luuGio(g,true);
    if(chuyenTrang){location.href=ROOT+'thanh-toan/index.html'}else{hienToast(item.ten)}
  };

  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-add]');
    if(!b)return;
    e.preventDefault();
    const slEl=document.getElementById('sl-sp');
    const sl=slEl?Math.max(1,+slEl.textContent||1):1;
    window.obariaThemGio({slug:b.dataset.slug,ten:b.dataset.ten,qc:b.dataset.qc||'',anh:b.dataset.anh||'',sl},b.dataset.buy==='1');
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

  /* Tương tác chiều sâu theo con trỏ chuột trên 4 thẻ Thế giới sản phẩm */
  if(!it&&!matchMedia('(pointer: coarse)').matches){
    document.querySelectorAll('.world-card').forEach(card=>{
      card.addEventListener('pointermove',e=>{
        const r=card.getBoundingClientRect();
        card.style.setProperty('--mx',(((e.clientX-r.left)/r.width-.5)*22).toFixed(1)+'px');
        card.style.setProperty('--my',(((e.clientY-r.top)/r.height-.5)*18).toFixed(1)+'px');
      });
      card.addEventListener('pointerleave',()=>{
        card.style.setProperty('--mx','0px');card.style.setProperty('--my','0px');
      });
    });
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
    const q=new URLSearchParams(location.search).get('nhom');
    if(q)locTheo(q);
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
      if(demEl)demEl.textContent=g.reduce((s,x)=>s+x.sl,0);
      if(!g.length){
        dsGio.innerHTML=`<div class="tom-tat" style="text-align:center"><p style="margin-bottom:18px">Giỏ hàng của nàng đang trống.</p><a class="nut chinh" href="${ROOT}san-pham/index.html">khám phá sản phẩm</a></div>`;
        return;
      }
      dsGio.innerHTML=g.map((x,i)=>`
        <div class="dong-gio">
          <div class="hinh"><img src="${ROOT}anh/${x.anh}" alt="${x.ten}"></div>
          <div>
            <a href="${ROOT}san-pham/${x.slug}/index.html" class="serif" style="font-size:19px">${x.ten}</a>
            <div style="font-size:12.5px;color:var(--muc-nhat);margin-top:2px">${x.qc}</div>
            <div style="font-size:12px;color:var(--do);margin-top:4px">Giá bán sẽ được nhân viên Obaria xác nhận khi gọi chốt đơn</div>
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
    const g=docGio();
    if(tomTatEl){
      tomTatEl.innerHTML=g.length
        ? g.map(x=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--vien)"><span>${x.ten} × <b>${x.sl}</b></span><span style="font-size:12px;color:var(--muc-nhat)">${x.qc}</span></div>`).join('')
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
    if(dau)dau.classList.toggle('troi',scrollY>40);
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
