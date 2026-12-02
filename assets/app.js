(function(){
  document.addEventListener('dragstart',e=>e.preventDefault(),true);
  document.querySelectorAll('img,a,video').forEach(e=>e.setAttribute('draggable','false'));
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('da-vao')));
  const it=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dt=()=>innerWidth<768;
  const ROOT=document.documentElement.dataset.root||'';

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

  /* Giỏ hàng lưu localStorage đồng bộ toàn bộ 20 trang */
  const KEY='obaria_gio_hang_v1';
  const docGio=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
  const luuGio=(g,coNay)=>{localStorage.setItem(KEY,JSON.stringify(g));capNhatBadge(!!coNay)};
  const capNhatBadge=(coNay)=>{
    const tong=docGio().reduce((s,x)=>s+(x.sl||1),0);
    document.querySelectorAll('.gio b').forEach(b=>{
      b.textContent=tong;
      if(coNay){b.classList.remove('nay');void b.offsetWidth;b.classList.add('nay')}
    });
  };
  capNhatBadge(false);

  /* Toast thông báo khi thêm vào giỏ */
  let toastEl=document.getElementById('toast-gio');
  if(!toastEl){
    toastEl=document.createElement('div');
    toastEl.id='toast-gio';toastEl.className='toast';
    document.body.appendChild(toastEl);
  }
  let toastTimer;
  const hienToast=ten=>{
    toastEl.innerHTML=`<span>Đã thêm <b>${ten}</b> vào giỏ</span><a href="${ROOT}gio-hang/index.html">Xem giỏ hàng</a>`;
    toastEl.classList.add('hien-ra');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toastEl.classList.remove('hien-ra'),3200);
  };

  window.obariaThemGio=function(item, chuyenTrang){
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

  /* Bộ đếm số lượng trên trang chi tiết */
  const slEl=document.getElementById('sl-sp');
  if(slEl){
    document.querySelectorAll('[data-sl]').forEach(b=>b.addEventListener('click',()=>{
      slEl.textContent=Math.max(1,(+slEl.textContent||1)+(+b.dataset.sl));
    }));
  }

  /* Thư viện ảnh trên trang chi tiết */
  const anhChinh=document.getElementById('anh-chinh');
  if(anhChinh){
    document.querySelectorAll('.anh-phu button').forEach(b=>b.addEventListener('click',()=>{
      document.querySelectorAll('.anh-phu button').forEach(x=>x.classList.remove('dang'));
      b.classList.add('dang');
      anhChinh.src=b.dataset.src;
      anhChinh.classList.toggle('vua',b.dataset.vua==='1');
    }));
  }

  /* Sân khấu tương tác 4 dòng sản phẩm + nguyên liệu bay đổi mượt + tương tác chiều sâu theo con trỏ */
  const skSec=document.getElementById('san-khau-4');
  const skTabs=[...document.querySelectorAll('.sk4-tab')];
  if(skTabs.length&&skSec){
    const skPanels=[...document.querySelectorAll('.sk4-panel')];
    const skProps=[...document.querySelectorAll('.sk4-props')];
    const chonDong=idx=>{
      skTabs.forEach((b,i)=>{b.classList.toggle('dang',i===idx);b.setAttribute('aria-selected',String(i===idx))});
      skPanels.forEach((p,i)=>p.classList.toggle('dang',i===idx));
      skProps.forEach((pr,i)=>pr.classList.toggle('dang',i===idx));
      const dong=skTabs[idx].dataset.dong||'son';
      skSec.setAttribute('data-dong',dong);
    };
    skTabs.forEach((b,i)=>b.addEventListener('click',()=>chonDong(i)));
    if(!it&&!matchMedia('(pointer: coarse)').matches){
      skSec.addEventListener('pointermove',e=>{
        const r=skSec.getBoundingClientRect();
        const nx=((e.clientX-r.left)/r.width-.5)*22;
        const ny=((e.clientY-r.top)/r.height-.5)*16;
        skSec.style.setProperty('--mx',nx.toFixed(1)+'px');
        skSec.style.setProperty('--my',ny.toFixed(1)+'px');
      });
      skSec.addEventListener('pointerleave',()=>{
        skSec.style.setProperty('--mx','0px');
        skSec.style.setProperty('--my','0px');
      });
    }
  }

  /* Lọc sản phẩm (trang chủ & /san-pham/) */
  const cacThe=[...document.querySelectorAll('#luoi-sp .the')];
  if(cacThe.length){
    const locTheo=nhom=>{
      document.querySelectorAll('.loc').forEach(b=>{
        const on=b.dataset.nhom===nhom;
        b.classList.toggle('chon',on);b.setAttribute('aria-selected',String(on));
      });
      cacThe.forEach(t=>t.classList.toggle('an',nhom!=='tat-ca'&&t.dataset.nhom!==nhom));
    };
    document.querySelectorAll('.loc').forEach(b=>b.addEventListener('click',()=>locTheo(b.dataset.nhom)));
    const q=new URLSearchParams(location.search).get('nhom');
    if(q)locTheo(q);
  }

  /* Trang Giỏ hàng */
  const dsGio=document.getElementById('ds-gio-hang');
  if(dsGio){
    const renderGio=()=>{
      const g=docGio();
      const tongSL=g.reduce((s,x)=>s+x.sl,0);
      const demEl=document.getElementById('tong-mon');
      if(demEl)demEl.textContent=tongSL;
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
            <div class="so-luong">
              <button data-gi="${i}" data-d="-1">−</button><span>${x.sl}</span><button data-gi="${i}" data-d="1">+</button>
            </div>
            <button data-xoa="${i}" style="font-size:12px;color:var(--muc-nhat);text-decoration:underline">Xoá</button>
          </div>
        </div>`).join('');
    };
    dsGio.addEventListener('click',e=>{
      const g=docGio();
      if(e.target.dataset.gi!==undefined){
        const i=+e.target.dataset.gi;
        g[i].sl=Math.max(1,g[i].sl+(+e.target.dataset.d));
        luuGio(g,true);renderGio();
      }else if(e.target.dataset.xoa!==undefined){
        g.splice(+e.target.dataset.xoa,1);
        luuGio(g,true);renderGio();
      }
    });
    renderGio();
  }

  /* Trang Thanh toán */
  const formDat=document.getElementById('form-dat-hang');
  if(formDat){
    const tomTatEl=document.getElementById('tom-tat-don');
    const g=docGio();
    if(tomTatEl){
      if(!g.length){
        tomTatEl.innerHTML=`<p style="color:var(--muc-nhat)">Chưa có sản phẩm trong giỏ. <a href="${ROOT}san-pham/index.html" style="color:var(--do);text-decoration:underline">Chọn sản phẩm ngay</a>.</p>`;
      }else{
        tomTatEl.innerHTML=g.map(x=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--vien)"><span>${x.ten} × <b>${x.sl}</b></span><span style="font-size:12px;color:var(--muc-nhat)">${x.qc}</span></div>`).join('');
      }
    }
    formDat.addEventListener('submit',e=>{
      e.preventDefault();
      const fd=new FormData(formDat);
      const don={
        ma:'OBR-'+Math.floor(100000+Math.random()*900000),
        ten:fd.get('ten'),sdt:fd.get('sdt'),diachi:fd.get('diachi'),
        kindao:fd.get('kindao')==='on',ghichu:fd.get('ghichu')||'',
        items:docGio(),thoiGian:new Date().toLocaleString('vi-VN')
      };
      localStorage.setItem('obaria_don_moi',JSON.stringify(don));
      luuGio([]);
      location.href=ROOT+'cam-on/index.html';
    });
  }

  /* Trang Cảm ơn */
  const camOnEl=document.getElementById('chi-tiet-cam-on');
  if(camOnEl){
    try{
      const don=JSON.parse(localStorage.getItem('obaria_don_moi')||'null');
      if(don){
        document.getElementById('ma-don').textContent=don.ma;
        camOnEl.innerHTML=`
          <p><b>Người nhận:</b> ${don.ten} · ${don.sdt}</p>
          <p><b>Địa chỉ:</b> ${don.diachi}</p>
          <p><b>Đóng gói:</b> ${don.kindao?'Giao hàng kín đáo (hộp che tên sản phẩm)':'Tiêu chuẩn Obaria'}</p>
          ${don.items&&don.items.length?`<div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--vien);text-align:left">${don.items.map(x=>`<div>• ${x.ten} × ${x.sl}</div>`).join('')}</div>`:''}
        `;
      }
    }catch{}
  }

  /* Hiện dần khi cuộn */
  const ho=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('ro');ho.unobserve(en.target)}}),{rootMargin:'0px 0px -7% 0px'});
  document.querySelectorAll('.hien').forEach(e=>ho.observe(e));

  /* Video chỉ chạy khi hiện ít nhất 60% */
  const vo=new IntersectionObserver(es=>es.forEach(en=>{const v=en.target;if(en.intersectionRatio>=.6){v.play().catch(()=>{})}else v.pause()}),{threshold:[0,.6]});
  document.querySelectorAll('video').forEach(v=>vo.observe(v));

  /* Góc tư vấn 1 chạm (trang chủ) */
  const ncBtns=document.querySelectorAll('#ds-nc .nc');
  if(ncBtns.length){
    const GOIY={
      'hang-ngay':{anh:ROOT+'anh/decor-muse.jpg',vua:false,tag:'COMBO ĐI LÀM MỖI NGÀY',ten:'Obaria Muse & Kem dưỡng Bloom',mota:'Mùi lê và hoa hồng trong trẻo từ Muse giúp nàng tự tin cả ngày đi làm, kết hợp kem dưỡng hồng Bloom vào buổi tối để làn da luôn ẩm mịn dịu nhẹ.',link:ROOT+'san-pham/son-nuoc-hoa-vung-kin-obaria-muse/index.html'},
      'buoi-toi':{anh:ROOT+'anh/hoa-desire.jpg',vua:false,tag:'PHIÊN BẢN BUỔI TỐI',ten:'Son nước hoa Obaria Desire',mota:'Quýt, nhài Sambac, đàn hương cùng điểm nhấn SensFeel™ for Her mang lại hương thơm ngọt sâu, quyến rũ dành riêng cho buổi tối hẹn hò.',link:ROOT+'san-pham/son-nuoc-hoa-vung-kin-obaria-desire/index.html'},
      'duong-da':{anh:ROOT+'anh/decor-bloom-2.jpg',vua:false,tag:'CHĂM DA SÁNG MỊN TẠI NHÀ',ten:'Kem tẩy lông Lô Hội & Bloom Premium',mota:'Làm sạch lông vùng nhạy cảm dịu nhẹ với chiết xuất Lô Hội, sau đó nuôi dưỡng làn da mềm mượt bền vững cùng Obaria Bloom Premium.',link:ROOT+'san-pham/kem-duong-hong-vung-kin-obaria-bloom-premium/index.html'},
      'den-do':{anh:ROOT+'anh/mieng-dan-tui.jpg',vua:true,tag:'ÊM DỊU NGÀY ĐÈN ĐỎ',ten:'Miếng dán 6 vị thảo dược & Muse',mota:'Miếng dán thảo dược giúp làm ấm bụng dịu nhẹ, kết hợp lăn một lớp mỏng Obaria Muse lên mặt ngoài băng vệ sinh mới để nàng luôn thấy sạch thoáng, an tâm.',link:ROOT+'san-pham/mieng-dan-dau-bung-kinh-thao-duoc-obaria/index.html'}
    };
    ncBtns.forEach(btn=>btn.addEventListener('click',()=>{
      ncBtns.forEach(b=>b.classList.remove('dang'));
      btn.classList.add('dang');
      const d=GOIY[btn.dataset.nc];
      const img=document.getElementById('kq-anh');
      img.src=d.anh;img.classList.toggle('vua',d.vua);
      document.getElementById('kq-tag').textContent=d.tag;
      document.getElementById('kq-ten').textContent=d.ten;
      document.getElementById('kq-mota').textContent=d.mota;
      document.getElementById('kq-link').href=d.link;
    }));
  }

  /* Đồng hồ đếm ngược khung giờ ưu đãi hôm nay (nhảy nhịp mượt từng giây) */
  const dhH=document.getElementById('dh-gio'), dhM=document.getElementById('dh-phut'), dhS=document.getElementById('dh-giay'), oGiay=document.getElementById('o-giay');
  if(dhH&&dhM&&dhS){
    const capNhatDH=()=>{
      const now=new Date(), end=new Date();
      end.setHours(23,59,59,999);
      const diff=Math.max(0,Math.floor((end-now)/1000));
      const h=Math.floor(diff/3600), m=Math.floor((diff%3600)/60), s=diff%60;
      dhH.textContent=String(h).padStart(2,'0');
      dhM.textContent=String(m).padStart(2,'0');
      dhS.textContent=String(s).padStart(2,'0');
      if(oGiay&&!it){oGiay.classList.add('tick');setTimeout(()=>oGiay.classList.remove('tick'),260)}
    };
    capNhatDH();setInterval(capNhatDH,1000);
  }

  /* Ánh sáng lướt tuần hoàn qua 8 ô logo báo chí uy tín */
  const oBao=[...document.querySelectorAll('.hang-logo-bao .o-logo-bao')];
  if(oBao.length&&!it){
    let bi=0;
    setInterval(()=>{
      oBao.forEach(x=>x.classList.remove('sang'));
      const cur=oBao[bi%oBao.length];
      cur.classList.add('sang');
      setTimeout(()=>cur.classList.remove('sang'),1150);
      bi++;
    },2200);
  }

  /* Form nhận tin */
  const ft=document.getElementById('form-tin');
  if(ft)ft.addEventListener('submit',e=>{
    e.preventDefault();
    const b=document.getElementById('bao-tin');
    if(b)b.textContent='Cảm ơn nàng đã đăng ký. Obaria sẽ gửi bản tin kín đáo đến hộp thư của nàng.';
    ft.reset();
  });

  /* Hiệu ứng cuộn: thanh tiến trình + menu + sản phẩm bay + vòng kính 24h */
  const dau=document.getElementById('dau');
  const thanhCuon=document.getElementById('thanh-cuon');
  const toc=[...document.querySelectorAll('[data-toc]')];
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
      if(r.bottom<-200||r.top>vh+200)return;
      const c=(r.top+r.height/2-vh/2)/vh;
      const s=+el.dataset.toc*(dt()?.75:1);
      el.style.transform='translate3d(0,'+(c*s).toFixed(1)+'px,0) rotate('+((+el.dataset.xoay||0)+c*(+el.dataset.quay||0)).toFixed(2)+'deg)';
    });
    if(vong&&vongEl){
      const rv=vong.getBoundingClientRect();
      const p=Math.min(1,Math.max(0,-rv.top/Math.max(1,rv.height-vh)));
      if(!it&&nenLua)nenLua.style.transform='translate3d(0,'+((p-.5)*-56).toFixed(1)+'px,0) scale('+(1.04+p*.05).toFixed(3)+')';
      const stage=Math.min(3,Math.floor(p*4));
      spGiua.forEach((img,i)=>img.classList.toggle('dang',i===stage));
      if(!dt()){
        const w=vongEl.clientWidth, R=w/2, cx=R, cy=R;
        diem.forEach((d,i)=>{
          const a=(goc[i]-p*170)*Math.PI/180;
          const x=cx+R*Math.cos(a), y=cy+R*Math.sin(a);
          const sinA=Math.sin(a);
          const op=sinA>.55?Math.max(0,1-(sinA-.55)/.3):(sinA<-.5?Math.max(0,1-(-.5-sinA)/.25):1);
          d.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
          d.style.opacity=op.toFixed(2);
          d.classList.toggle('nguoc',Math.cos(a)<-.2);
        });
        if(cuoi)cuoi.classList.toggle('dang',p>.72);
      }else{
        const q=Math.min(1,p/.8), k=Math.min(3,Math.round(q*3)), het=p>.84;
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
