(() => {
  const services=[
    {name:'Aesthetic dentistry',mode:'tooth',range:'$350 – $1,200',text:'Explore personalized cosmetic treatments designed around the shape, balance and natural appearance of your smile.'},
    {name:'Orthodontics',mode:'braces',range:'$2,000 – $6,000',text:'Straighten your smile with a personalized orthodontic plan, including clear aligners and conventional braces.'},
    {name:'Implantology',mode:'implant',range:'$1,500 – $4,000',text:'Discuss tooth replacement options using dental implants, with careful planning for a comfortable, natural-looking result.'},
    {name:'Whitening',mode:'white',range:'$200 – $700',text:'Discover professional whitening options tailored to your teeth and your preferred shade.'},
    {name:'Surgical dentistry',mode:'surgery',range:'$300 – $2,500',text:'Meet our surgical team for an assessment and a clear explanation of your treatment options.'}
  ];
  const grid=document.querySelector('#service-grid'),select=document.querySelector('#service-select'),estimate=document.querySelector('#estimate-service');
  const serviceDialog=document.querySelector('#service-dialog');
  services.forEach((s,i)=>{
    const card=document.createElement('button');card.className='service-card';card.type='button';
    card.innerHTML='<canvas class="tooth-canvas" width="290" height="280" aria-hidden="true"></canvas><span class="card-label">'+s.name+' <span class="card-arrow">↗</span></span>';
    const canvas=card.querySelector('canvas');canvas.dataset.mode=s.mode;
    card.addEventListener('click',()=>{
      document.querySelector('#dialog-title').textContent=s.name;
      document.querySelector('#dialog-text').textContent=s.text;
      document.querySelector('#dialog-book').dataset.service=s.name;
      serviceDialog.showModal();
    });
    grid.append(card);window.drawTooth(canvas,-.38+i*.07);
    select.add(new Option(s.name,s.name));estimate.add(new Option(s.name,String(i)));
  });
  document.querySelector('#dialog-book').addEventListener('click',e=>{
    select.value=e.currentTarget.dataset.service;serviceDialog.close();
  });
  const calc=document.querySelector('#calculator');
  document.querySelector('#open-calculator').addEventListener('click',e=>{e.preventDefault();calc.showModal();});
  function updateEstimate(){document.querySelector('#estimate-result').textContent='Illustrative range: '+services[Number(estimate.value)].range+' USD';}
  estimate.addEventListener('change',updateEstimate);updateEstimate();
  document.querySelector('#estimate-book').addEventListener('click',()=>{select.value=services[Number(estimate.value)].name;calc.close();});
  document.querySelectorAll('dialog').forEach(d=>{
    d.querySelector('.dialog-close').addEventListener('click',()=>d.close());
    d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
  });
  const doctors=[
    ['','Orthodontist','Specialist in orthodontic care, combining precision and comfort.',0],
    ['','Aesthetic dentist','Creates aesthetic transformations with veneers and cosmetic care.',1],
    ['','Endodontist','Focused on gentle, precise care and long-term dental health.',2],
    ['','Implant specialist','Plans personalized implant treatments with modern digital tools.',3],
    ['','Orthodontist','Helps patients find a comfortable path to a confident smile.',4],
    ['','Oral surgeon','Provides thoughtful surgical care and clear treatment guidance.',5]
  ];
  function portrait(id,type){
    const female=[1,2,4].includes(type),skin=['#d6a17f','#d4a080','#c99072','#b77d5c','#b88262','#d5a082'][type];
    const hair=['#49382d','#664734','#392b26','#302821','#493226','#24292c'][type];
    const hairLight=['#806451','#987355','#665045','#554439','#795841','#46505a'][type];
    const bg='p'+id;
    return `<svg class="doctor-portrait" viewBox="0 0 240 276" role="img" aria-label="Illustrated specialist portrait">
      <defs>
       <linearGradient id="${bg}bg" x2="1" y2="1"><stop stop-color="#e7f4f8"/><stop offset=".55" stop-color="#c8e1ec"/><stop offset="1" stop-color="#9fc8dc"/></linearGradient>
       <linearGradient id="${bg}skin" x2="1" y2=".4"><stop stop-color="#a96d50"/><stop offset=".28" stop-color="${skin}"/><stop offset=".63" stop-color="#e6b498"/><stop offset="1" stop-color="#ac745b"/></linearGradient>
       <linearGradient id="${bg}hair" x2=".9" y2="1"><stop stop-color="${hairLight}"/><stop offset=".45" stop-color="${hair}"/><stop offset="1" stop-color="#2f2927"/></linearGradient>
       <linearGradient id="${bg}scrub" x2="1" y2="1"><stop stop-color="#9cdef6"/><stop offset=".5" stop-color="#72c3e8"/><stop offset="1" stop-color="#368ebd"/></linearGradient>
      </defs>
      <rect width="240" height="276" fill="url(#${bg}bg)"/>
      <ellipse cx="119" cy="257" rx="105" ry="25" fill="#7ba9be" opacity=".24"/>
      ${female?`<path d="M69 96 Q59 49 96 34 Q137 14 168 50 Q182 69 173 112 L184 177 Q154 197 64 173Z" fill="url(#${bg}hair)"/>`:''}
      <path d="M91 132 L91 164 Q78 171 65 177 L120 217 L176 176 Q149 170 148 161 L148 130Z" fill="url(#${bg}skin)"/>
      <path d="M91 140 Q115 159 147 139 L146 152 Q121 170 92 153Z" fill="#925c46" opacity=".38"/>
      <path d="M0 276 L5 213 Q10 183 67 171 L88 160 L120 195 L151 160 L175 172 Q229 182 235 213 L240 276Z" fill="url(#${bg}scrub)"/>
      <path d="M68 172 L90 164 L120 196 L150 164 L172 172 L126 215Z" fill="#8dd2ef"/>
      <path d="M88 163 L120 195 L151 163 L125 209 L112 215Z" fill="#3c9bc6"/>
      <path d="M91 166 L120 196 L148 166 L120 183Z" fill="#d3a185"/>
      <path d="M13 223 Q33 214 42 224 L36 276 M225 223 Q209 217 200 225 L206 276 M153 225 L190 225 L188 245 Q174 251 154 245Z" fill="none" stroke="#399ac4" stroke-width="1.7" opacity=".7"/>
      <ellipse cx="76" cy="99" rx="9" ry="16" fill="${skin}"/><ellipse cx="163" cy="99" rx="8" ry="15" fill="${skin}"/>
      <path d="M75 77 Q77 43 119 42 Q158 43 164 77 L161 111 Q157 132 142 143 Q122 160 103 145 Q82 132 78 110Z" fill="url(#${bg}skin)"/>
      <path d="M79 87 Q83 75 94 68 Q116 63 129 49 Q143 63 162 74 L164 90 Q173 65 156 47 Q146 31 119 31 Q88 29 75 52 Q65 67 75 90Z" fill="url(#${bg}hair)"/>
      <path d="M79 65 Q92 39 119 40 M86 59 Q104 39 127 39 M130 40 Q150 47 159 66" fill="none" stroke="${hairLight}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>
      <path d="M88 86 Q99 80 109 85 M130 85 Q142 79 152 85" fill="none" stroke="${hair}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M89 94 Q99 88 109 94 Q100 100 89 94 M131 94 Q141 88 151 93 Q141 99 131 94" fill="#f3e4d9"/>
      <ellipse cx="100" cy="94" rx="3.6" ry="4.3" fill="#443c31"/><ellipse cx="140" cy="94" rx="3.6" ry="4.3" fill="#443c31"/>
      <circle cx="101" cy="92.5" r="1" fill="white"/><circle cx="141" cy="92.5" r="1" fill="white"/>
      <path d="M119 94 Q116 104 112 111 Q119 115 126 110" fill="none" stroke="#a66d53" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M101 121 Q119 129 139 120 Q124 143 105 127Z" fill="#a85f50"/>
      <path d="M104 122 Q121 128 136 121 Q123 133 109 127Z" fill="#fff4e7"/>
      <path d="M91 109 Q97 106 103 109 M137 109 Q146 105 153 108" fill="none" stroke="#c17b63" opacity=".7" stroke-width="3" stroke-linecap="round"/>
      ${female?'<circle cx="76" cy="112" r="2.7" fill="#f5dc99"/><circle cx="163" cy="112" r="2.7" fill="#f5dc99"/>':''}
    </svg>`;
  }
  let doctorPage=0;
  function renderDoctors(){
    const track=document.querySelector('#doctor-track');track.innerHTML='';
    for(let j=0;j<3;j++){
      const i=(doctorPage+j)%doctors.length,d=doctors[i],card=document.createElement('article');
      card.className='doctor-card';
      card.innerHTML=portrait('card'+i,i)+'<div class="doctor-info"><p>'+d[2]+'</p><small>'+d[1]+'</small></div>';
      track.append(card);
    }
    document.querySelector('#doctor-count').textContent=String(doctorPage+1).padStart(2,'0')+' / 04';
  }
  document.querySelector('#prev-doctor').onclick=()=>{doctorPage=(doctorPage+3)%4;renderDoctors();};
  document.querySelector('#next-doctor').onclick=()=>{doctorPage=(doctorPage+1)%4;renderDoctors();};
  renderDoctors();
  document.querySelector('#all-specialists').onclick=()=>{
    const list=document.querySelector('#team-list');list.innerHTML='';
    doctors.forEach(d=>{const item=document.createElement('div');item.innerHTML='<strong>'+d[1]+'</strong><small>'+d[2]+'</small>';list.append(item);});
    document.querySelector('#team-dialog').showModal();
  };
  const reviews=[
    ['The whole team made me feel comfortable from my first visit. Every step was explained clearly, and I love my new smile.','Samantha R. · Patient'],
    ['A thoughtful, calm experience. The consultation helped me understand my options and choose a treatment with confidence.','Michael T. · Patient'],
    ['The care was gentle and incredibly personal. I felt listened to throughout my orthodontic treatment.','Amelia K. · Patient']
  ];
  let review=0;
  function renderReview(){document.querySelector('#review-text').textContent=reviews[review][0];document.querySelector('#review-name').textContent=reviews[review][1];}
  document.querySelector('#prev-review').onclick=()=>{review=(review+reviews.length-1)%reviews.length;renderReview();};
  document.querySelector('#next-review').onclick=()=>{review=(review+1)%reviews.length;renderReview();};renderReview();
  const form=document.querySelector('#booking-form'),date=form.elements.date;
  const now=new Date();date.min=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  form.addEventListener('submit',e=>{
    e.preventDefault();const data=Object.fromEntries(new FormData(form));const status=document.querySelector('#form-status');
    try{
      const records=JSON.parse(localStorage.getItem('dental-requests')||'[]');records.push({...data,created:new Date().toISOString()});
      localStorage.setItem('dental-requests',JSON.stringify(records));
      status.textContent='Thank you, '+data.name+'. Your request for '+data.service+' on '+data.date+' has been saved on this device.';form.reset();
    }catch(err){status.textContent='Your browser could not save the request. Please check your browser storage settings.';}
  });
  const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#navigation');
  toggle.onclick=()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));};
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));
})();
