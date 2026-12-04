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
    {ten:'Son nước hoa vùng kín Obaria Muse',mo:'Dạng lăn 10ml · Không cồn · Hương lê & hoa hồng · YogaBiotics™',anh:'cat-muse.webp',slug:'son-nuoc-hoa-vung-kin-obaria-muse',tu:'son nuoc hoa muse hong hang ngay di lam le hoa hong'},
    {ten:'Son nước hoa vùng kín Obaria Grace',mo:'Dạng lăn 10ml · Không cồn · Thanh lịch, hoa cam & hoa nhài',anh:'cat-grace.webp',slug:'son-nuoc-hoa-vung-kin-obaria-grace',tu:'son nuoc hoa grace vang dong gap go hoa cam nhai'},
    {ten:'Son nước hoa vùng kín Obaria Desire',mo:'Dạng lăn 10ml · Không cồn · SensFeel™ for Her · Buổi tối',anh:'cat-desire.webp',slug:'son-nuoc-hoa-vung-kin-obaria-desire',tu:'son nuoc hoa desire do ruou buoi toi hen ho quyen ru sensfeel'},
    {ten:'Combo 3 Son nước hoa Obaria (Muse · Grace · Desire)',mo:'Bộ 3 thỏi 10ml không cồn · Đủ 3 kiểu ngày',anh:'concept-son.jpg',slug:'combo-3-combo-son-nuoc-hoa-vung-kin-obaria',tu:'combo bo 3 son nuoc hoa muse grace desire'},
    {ten:'Kem dưỡng hồng vùng kín Obaria Bloom',mo:'Hũ 50g · Sáng ngay – Hồng bền · Chặn thâm 4 tầng (604/26)',anh:'cat-bloom-single.webp',slug:'kem-duong-hong-vung-kin-obaria-bloom',tu:'kem duong hong bloom hop xanh sang da chan tham 4 tang'},
    {ten:'Kem dưỡng hồng Obaria Bloom Premium',mo:'Hũ 50g · Thêm SensFeel™ & Menthol mát dịu (669/26)',anh:'cat-bloom-prem.webp',slug:'kem-duong-hong-vung-kin-obaria-bloom-premium',tu:'kem duong hong bloom premium hop hong cao cap sensfeel menthol'},
    {ten:'Kem tẩy lông vùng kín Lô Hội Obaria',mo:'Tuýp 50g · Muối Canxi Đức 99% · Cho cả Nam & Nữ',anh:'cat-lohoi.webp',slug:'kem-tay-long-lo-hoi',tu:'kem tay long vung kin lo hoi muoi canxi duc nam nu'},
    {ten:'Kem tẩy lông Trà Xanh Obaria',mo:'Tuýp 50g · Chiết xuất lá Trà Xanh · Vùng nách',anh:'cat-taylong.webp',slug:'kem-tay-long-tra-xanh-obaria',tu:'kem tay long tra xanh vung nach duoi canh tay'},
    {ten:'Kem tẩy lông Cúc La Mã Obaria',mo:'Tuýp 50g · Chiết xuất Cúc La Mã · Tay chân da thường',anh:'cat-cuclama.webp',slug:'kem-tay-long-cuc-la-ma-obaria-giup-loai-bo-long-duong-am-va-lam-diu-da',tu:'kem tay long cuc la ma tay chan da thuong'},
    {ten:'Miếng dán đau bụng kinh 6 vị thảo dược Obaria',mo:'Hộp 6 miếng · 3 cặp Ấm – Thông – Đúng chỗ · TBYT Loại A',anh:'cat-miengdan.webp',slug:'mieng-dan-dau-bung-kinh-thao-duoc-obaria',tu:'mieng dan dau bung kinh ngay dau thao duoc ngai cuu gung que dong y'}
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

  /* CONCEPT 01: PHÒNG HƯƠNG OBARIA (BIẾN HÓA 3 MÙI MUSE · GRACE · DESIRE) */
  const cSon=document.getElementById('world-son');
  if(cSon){
    const MUI={
      muse:{
        mood:'MUSE · ĐI LÀM MỖI NGÀY · DỄ HỢP NHẤT',
        ten:'Obaria Muse — Trong trẻo như sương sớm',
        mota:'Mùi nền nhẹ nhàng, thanh thoát và dễ hợp nhất cho lần đầu trải nghiệm. Chỉ cần 1 đường lăn mảnh trên mặt ngoài quần lót sạch để nàng luôn cảm thấy sạch sẽ, dịu êm.',
        key:'✦ Điểm nhấn: YogaBiotics™ (postbiotic lên men Lactobacillus từ Hàn Quốc) · 0% cồn',
        chai:'anh/cat-muse.webp',
        t1:'Lê tươi, hoa hồng, lá xanh, quả chín, vỏ cam',
        t2:'Hoa hồng, diên vĩ, đào chín, lan Nam Phi',
        t3:'Hổ phách, tuyết tùng, xạ hương, đàn hương',
        link:'san-pham/son-nuoc-hoa-vung-kin-obaria-muse/index.html',
        cta:'xem chi tiết Obaria Muse'
      },
      grace:{
        mood:'GRACE · GẶP GỠ, SỰ KIỆN · THANH LỊCH CÓ GU',
        ten:'Obaria Grace — Thanh lịch và đọng hương sâu',
        mota:'Trưởng thành, chỉn chu và mang dấu ấn riêng — dành cho những buổi gặp gỡ, cafe hay sự kiện khi nàng muốn sự tự tin tinh tế ở cự ly gần.',
        key:'✦ Điểm nhấn: YogaBiotics™ (Hàn Quốc) · Đầu lăn bi kín đáo 10ml · 0% cồn',
        chai:'anh/cat-grace.webp',
        t1:'Hoa cam thanh lịch, dịu nhẹ tự nhiên',
        t2:'Hoa nhài tinh tế, mềm mại nữ tính',
        t3:'Hoắc hương, benzoin, đậu tonka, diên vĩ',
        link:'san-pham/son-nuoc-hoa-vung-kin-obaria-grace/index.html',
        cta:'xem chi tiết Obaria Grace'
      },
      desire:{
        mood:'DESIRE · BUỔI TỐI RIÊNG TƯ · NGỌT SÂU QUYẾN RŨ',
        ten:'Obaria Desire — Ấm áp, quyến rũ buổi tối',
        mota:'Phiên bản đặc biệt với sắc hương ngọt sâu, ấm nồng dành riêng cho những buổi tối hẹn hò và khoảnh khắc gần gũi khó quên.',
        key:'✦ Điểm nhấn: Phức hợp SensFeel™ for Her (hoa nhài & quả carob, Provital Tây Ban Nha)',
        chai:'anh/cat-desire.webp',
        t1:'Quýt chín, cam bergamot, tiêu đen, chút rum ấm',
        t2:'Nhài Sambac, mộc lan, hoa hồng, diên vĩ',
        t3:'Đàn hương, hoắc hương, tonka, xạ hương trắng, hổ phách',
        link:'san-pham/son-nuoc-hoa-vung-kin-obaria-desire/index.html',
        cta:'xem chi tiết Obaria Desire'
      }
    };
    const chaiEl=document.getElementById('son-chai');
    cSon.querySelectorAll('.son-tab').forEach(btn=>btn.addEventListener('click',()=>{
      const k=btn.dataset.mui;
      const d=MUI[k];if(!d)return;
      cSon.setAttribute('data-mui',k);
      cSon.querySelectorAll('.son-tab').forEach(x=>{x.classList.toggle('dang',x===btn);x.setAttribute('aria-selected',String(x===btn))});
      document.getElementById('son-mood').textContent=d.mood;
      document.getElementById('son-ten').textContent=d.ten;
      document.getElementById('son-mota').textContent=d.mota;
      document.getElementById('son-key').textContent=d.key;
      document.getElementById('son-t1').textContent=d.t1;
      document.getElementById('son-t2').textContent=d.t2;
      document.getElementById('son-t3').textContent=d.t3;
      const cta=document.getElementById('son-cta');cta.href=d.link;cta.textContent=d.cta;
      if(chaiEl){chaiEl.classList.add('doi-anh');setTimeout(()=>{chaiEl.src=d.chai;chaiEl.alt=d.ten;chaiEl.classList.remove('doi-anh')},180)}
    }));
  }

  /* CONCEPT 02: LAB DƯỠNG HỒNG OBARIA BLOOM ↔ BLOOM PREMIUM */
  const cBloom=document.getElementById('world-bloom');
  if(cBloom){
    const BL={
      thuong:{
        hu:'anh/cat-bloom-single.webp',
        ten:'Obaria Bloom (Hộp xanh · 50g)',
        so:'Sở Y tế Hưng Yên: 604/26/CBMP-HY · Nhà máy Medzavy GMP',
        note:'<b>Bản Bloom tiêu chuẩn:</b> Trọn bộ nền dưỡng sáng 2 lớp và chặn thâm 4 tầng dịu nhẹ (0% hydroquinone, corticoid, thủy ngân, paraben) — lý tưởng để bắt đầu lộ trình 2–3 tháng.',
        link:'san-pham/kem-duong-hong-vung-kin-obaria-bloom/index.html',
        cta:'xem chi tiết bản Bloom'
      },
      premium:{
        hu:'anh/cat-bloom-prem.webp',
        ten:'Obaria Bloom Premium (Hộp hồng · 50g)',
        so:'Sở Y tế Hưng Yên: 669/26/CBMP-HY · Phiên bản đặc biệt',
        note:'<b>Đặc quyền Bloom Premium:</b> Giữ nguyên trọn nền chặn thâm 4 tầng của Bloom, bổ sung phức hợp hương hoa nhài <b>SensFeel™ for Her (Tây Ban Nha)</b> và <b>Menthol bạc hà mát dịu</b> ngay khi thoa.',
        link:'san-pham/kem-duong-hong-vung-kin-obaria-bloom-premium/index.html',
        cta:'xem chi tiết Bloom Premium'
      }
    };
    cBloom.querySelectorAll('.bloom-btn').forEach(btn=>btn.addEventListener('click',()=>{
      const k=btn.dataset.ban, d=BL[k];if(!d)return;
      cBloom.setAttribute('data-ban',k);
      cBloom.querySelectorAll('.bloom-btn').forEach(x=>x.classList.toggle('dang',x===btn));
      document.getElementById('bloom-hu').src=d.hu;
      document.getElementById('bloom-hu-ten').textContent=d.ten;
      document.getElementById('bloom-so').textContent=d.so;
      document.getElementById('bloom-prem-note').innerHTML=d.note;
      const cta=document.getElementById('bloom-cta');cta.href=d.link;cta.textContent=d.cta;
      const cta2=document.getElementById('bloom-cta-2');
      if(cta2){
        cta2.href=k==='premium'?'san-pham/kem-duong-hong-vung-kin-obaria-bloom/index.html':'san-pham/kem-duong-hong-vung-kin-obaria-bloom-premium/index.html';
        cta2.textContent=k==='premium'?'xem bản Bloom xanh':'xem bản Premium';
      }
    }));
  }

  /* CONCEPT 03: SPA DỊU MÁT CHUẨN ĐỨC — CHUYỂN 3 VÙNG (LÔ HỘI · TRÀ XANH · CÚC LA MÃ) */
  const cTL=document.getElementById('world-taylong');
  if(cTL){
    const VUNG={
      vungkin:{
        tag:'03 · Dành riêng vùng kín · Cho cả Nam & Nữ',
        ten:'Kem tẩy lông vùng kín Lô Hội Obaria',
        mota:'Công thức êm dịu làm riêng cho vùng da nhạy cảm nhất: Muối Canxi Bruno Bock (Đức) tinh khiết 99% kết hợp nước ép lá Lô Hội, Cúc La Mã, Rau Sam và Zinc Ricinoleate khử mùi hắc — 0% paraben.',
        nen:'anh/concept-tay-long.jpg',
        tuyp:'anh/cat-lohoi.webp',
        nhan:'Tuýp Lô Hội · Vùng kín',
        link:'san-pham/kem-tay-long-lo-hoi/index.html',
        cta:'xem kem tẩy lông Lô Hội'
      },
      nach:{
        tag:'03 · Dành riêng vùng da dưới cánh tay',
        ten:'Kem tẩy lông Trà Xanh Obaria (Vùng nách)',
        mota:'Chiết xuất lá Trà Xanh dịu nhẹ giúp loại bỏ lông vùng nách gọn gàng trong 5–7 phút, giữ bề mặt da dưới cánh tay thoáng sạch, mịn màng mà không trầy xước như dao cạo.',
        nen:'anh/concept-traxanh.jpg',
        tuyp:'anh/cat-taylong.webp',
        nhan:'Tuýp Trà Xanh · Vùng nách',
        link:'san-pham/kem-tay-long-tra-xanh-obaria/index.html',
        cta:'xem kem tẩy lông Trà Xanh'
      },
      taychan:{
        tag:'03 · Dành cho da thường vùng tay, chân',
        ten:'Kem tẩy lông Cúc La Mã Obaria (Da thường)',
        mota:'Chiết xuất hoa Cúc La Mã lành tính kết hợp dưỡng ẩm dịu nhẹ, làm sạch lông tay chân nhanh gọn trong 5–7 phút để làn da ẩm mượt và lông mọc lại mềm mại hơn.',
        nen:'anh/concept-cuclama.jpg',
        tuyp:'anh/cat-cuclama.webp',
        nhan:'Tuýp Cúc La Mã · Tay chân',
        link:'san-pham/kem-tay-long-cuc-la-ma-obaria-giup-loai-bo-long-duong-am-va-lam-diu-da/index.html',
        cta:'xem kem tẩy lông Cúc La Mã'
      }
    };
    cTL.querySelectorAll('.tl-tab').forEach(btn=>btn.addEventListener('click',()=>{
      const k=btn.dataset.vung, d=VUNG[k];if(!d)return;
      cTL.setAttribute('data-vung',k);
      cTL.querySelectorAll('.tl-tab').forEach(x=>x.classList.toggle('dang',x===btn));
      document.getElementById('tl-tag').textContent=d.tag;
      document.getElementById('tl-ten').textContent=d.ten;
      document.getElementById('tl-mota').textContent=d.mota;
      document.getElementById('tl-nen').src=d.nen;
      document.getElementById('tl-tuyp').src=d.tuyp;
      document.getElementById('tl-tuyp-nhan').textContent=d.nhan;
      const cta=document.getElementById('tl-cta');cta.href=d.link;cta.textContent=d.cta;
    }));
  }

  /* CONCEPT 04: HƠI ẤM 6 VỊ ĐÔNG Y — CHUYỂN 3 CẶP ẤM · THÔNG · ĐÚNG CHỖ */
  const cMD=document.getElementById('world-miengdan');
  if(cMD){
    const CAP={
      am:[
        {nh:'Vị 01 · Bếp lửa nhỏ',ten:'Quế (Vỏ thân cây quế)',nd:'Sưởi ấm cơ thể tự nhiên với hương thơm ngọt dịu quen thuộc của chén trà ấm — không nồng hắc như dầu gió.'},
        {nh:'Vị 02 · Giữ lửa bền lâu',ten:'Gừng khô (Can khương)',nd:'Ông bà xưa nói gừng tươi thì "đi", gừng khô thì "giữ" — kết hợp cùng quế giúp hơi ấm vừa tập trung vừa bền lâu tại vùng bụng.'}
      ],
      thong:[
        {nh:'Vị 03 · Vị quốc dân ngày dâu',ten:'Ngải cứu (Lá ngải cứu)',nd:'Vị thảo dược thân thuộc từ túi ngải rang muối chườm bụng của bà và mẹ, giúp xua đi cảm giác lạnh bụng khó chịu.'},
        {nh:'Vị 04 · Khai thông, thả lỏng',ten:'Hương phụ (Củ cỏ gấu)',nd:'Cặp đôi kinh điển của phái đẹp trong Đông y, đồng hành cùng ngải cứu giúp vùng bụng dưới và thắt lưng thả lỏng dịu êm.'}
      ],
      dungcho:[
        {nh:'Vị 05 · Thảo dược của phái đẹp',ten:'Ích mẫu (Cây ích mẫu)',nd:'Vị thảo mộc gắn bó với phụ nữ từ bao đời ("có ích cho người mẹ"), hỗ trợ lưu thông nhẹ nhàng trong kỳ kinh nguyệt.'},
        {nh:'Vị 06 · Hoa tiêu dẫn đường',ten:'Ngưu tất (Rễ ngưu tất)',nd:'Đóng vai trò như người "hoa tiêu", dẫn trọn hơi ấm của 5 vị thảo dược còn lại về đúng vùng bụng dưới và thắt lưng.'}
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
