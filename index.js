/* ---------------- starfield hero canvas ---------------- */
    (function(){
      const canvas = document.getElementById('sky');
      const ctx = canvas.getContext('2d');
      let stars = [];
      function size(){
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
        const count = Math.floor((canvas.width*canvas.height)/9000);
        stars = Array.from({length:count}, ()=>({
          x: Math.random()*canvas.width,
          y: Math.random()*canvas.height,
          r: Math.random()*1.6+0.4,
          tw: Math.random()*Math.PI*2,
          speed: Math.random()*0.015+0.005
        }));
      }
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function draw(){
        ctx.clearRect(0,0,canvas.width,canvas.height);
        stars.forEach(s=>{
          s.tw += s.speed;
          const a = 0.35 + Math.sin(s.tw)*0.35;
          ctx.beginPath();
          ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
          ctx.fillStyle = `rgba(242,236,222,${Math.max(0.15,a)})`;
          ctx.fill();
        });
        // faint connecting lines between near stars for constellation feel
        ctx.strokeStyle='rgba(143,160,255,0.10)';
        for(let i=0;i<stars.length;i+=1){
          for(let j=i+1;j<Math.min(i+6,stars.length);j++){
            const a=stars[i], b=stars[j];
            const d=Math.hypot(a.x-b.x,a.y-b.y);
            if(d<90){
              ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
            }
          }
        }
        if(!prefersReduced) requestAnimationFrame(draw);
      }
      size();
      draw();
      window.addEventListener('resize', size);
    })();

    /* ---------------- data layer ---------------- */
    let people = [];

    const PALETTE = ['#E8674B','#F2A65A','#8FA0FF','#7FD8A6','#C792EA','#5FB0E0'];
    function colorFor(i){ return PALETTE[i % PALETTE.length]; }

    function initials(name){
      return name.split(' ').filter(Boolean).slice(0,2).map(n=>n[0].toUpperCase()).join('');
    }

    function splitList(str){
      if(!str) return [];
      return str.split(/[,;/]+/).map(s=>s.trim()).filter(Boolean);
    }

    // flexible header matcher
    function pick(row, candidates){
      const keys = Object.keys(row);
      for(const c of candidates){
        const k = keys.find(k=>k.toLowerCase().trim().includes(c));
        if(k) return row[k];
      }
      return '';
    }

    function normalizeRows(rows){
      return rows.map((row,idx)=>{
        const name = pick(row,['name']) || `Participant ${idx+1}`;
        const age = parseInt(pick(row,['age'])) || (22 + Math.floor(Math.random()*12));
        const gender = (pick(row,['gender']) || 'unspecified').toLowerCase().trim();
        const interestedIn = (pick(row,['interested in','looking for','preference']) || 'anyone').toLowerCase().trim();
        const location = pick(row,['location','city']) || 'Unknown';
        const interests = splitList(pick(row,['interests','hobbies']));
        const goal = (pick(row,['relationship goal','goal','looking for a']) || 'open to anything').toLowerCase().trim();
        const bio = pick(row,['bio','about','describe']) || '';
        return {id:'p'+idx, name, age, gender, interestedIn, location, interests, goal, bio};
      }).filter(p=>p.name);
    }

    const DEMO_CSV_ROWS = [
      {Name:'Amara Chen', Age:'27', Gender:'Female', 'Interested In':'Men', Location:'Austin', Interests:'ceramics, trail running, jazz, sourdough', 'Relationship Goal':'serious', Bio:'Potter by weekend, product manager by weekday.'},
      {Name:'Daniel Osei', Age:'29', Gender:'Male', 'Interested In':'Women', Location:'Austin', Interests:'trail running, vinyl records, jazz, chess', 'Relationship Goal':'serious', Bio:'Looking for someone to out-hike me.'},
      {Name:'Priya Nair', Age:'24', Gender:'Female', 'Interested In':'Men', Location:'Denver', Interests:'rock climbing, photography, thrifting', 'Relationship Goal':'casual', Bio:'Chronically outdoors.'},
      {Name:'Marcus Webb', Age:'31', Gender:'Male', 'Interested In':'Women', Location:'Denver', Interests:'rock climbing, espresso, photography', 'Relationship Goal':'casual', Bio:'Will talk about cameras for hours.'},
      {Name:'Sofia Reyes', Age:'26', Gender:'Female', 'Interested In':'Women', Location:'Austin', Interests:'jazz, painting, sourdough, cycling', 'Relationship Goal':'serious', Bio:'Painter who bakes too much bread.'},
      {Name:'Leah Park', Age:'28', Gender:'Female', 'Interested In':'Women', Location:'Austin', Interests:'cycling, jazz, ceramics, hiking', 'Relationship Goal':'serious', Bio:'Cyclist, occasional potter.'},
      {Name:'Tomas Berg', Age:'34', Gender:'Male', 'Interested In':'Women', Location:'Seattle', Interests:'chess, vinyl records, sailing', 'Relationship Goal':'open to anything', Bio:'Slow mornings, long sails.'},
      {Name:'Naomi Clarke', Age:'30', Gender:'Female', 'Interested In':'Men', Location:'Seattle', Interests:'sailing, vinyl records, board games', 'Relationship Goal':'open to anything', Bio:'Board game night host.'},
      {Name:'Ravi Malhotra', Age:'25', Gender:'Male', 'Interested In':'Women', Location:'Denver', Interests:'photography, thrifting, espresso, climbing', 'Relationship Goal':'casual', Bio:'Thrift store regular.'},
      {Name:'Elena Vasquez', Age:'23', Gender:'Female', 'Interested In':'Men', Location:'Denver', Interests:'thrifting, climbing, painting', 'Relationship Goal':'casual', Bio:'Painting things I find at thrift stores.'},
      {Name:'Jordan Kim', Age:'33', Gender:'Non-binary', 'Interested In':'Anyone', Location:'Austin', Interests:'jazz, sourdough, chess, ceramics', 'Relationship Goal':'serious', Bio:'Chess club captain, bread enthusiast.'},
      {Name:'Felix Adeyemi', Age:'29', Gender:'Male', 'Interested In':'Anyone', Location:'Seattle', Interests:'sailing, board games, espresso', 'Relationship Goal':'open to anything', Bio:'New to Seattle, looking to explore.'}
    ];

    function loadPeople(rows, sourceLabel){
      people = normalizeRows(rows);
      renderPeople();
      document.getElementById('matchesWrap').innerHTML='';
      document.getElementById('matchesEmpty').style.display = people.length ? 'none':'block';
      document.getElementById('statPeople').textContent = people.length;
      document.getElementById('statPairs').textContent = '0';
      document.getElementById('statTop').textContent = '—';
      const status = document.getElementById('syncStatus');
      status.className='status-line status-ok';
      status.textContent = `✓ Loaded ${people.length} participants ${sourceLabel}`;
    }

    function renderPeople(){
      const grid = document.getElementById('peopleGrid');
      const empty = document.getElementById('peopleEmpty');
      grid.innerHTML='';
      empty.style.display = people.length ? 'none':'block';
      people.forEach((p,i)=>{
        const el = document.createElement('div');
        el.className='card-person';
        el.innerHTML = `
          <div class="avatar" style="background:${colorFor(i)}33; color:${colorFor(i)}; border:1px solid ${colorFor(i)}66;">${initials(p.name)}</div>
          <h4>${p.name}</h4>
          <div class="meta">${p.age} · ${p.gender} · ${p.location}</div>
          <div class="tags">${p.interests.slice(0,4).map(t=>`<span class="tag">${t}</span>`).join('')}</div>
        `;
        grid.appendChild(el);
      });
    }

    /* ---------------- compatibility engine ---------------- */
    function genderMatches(personA, personB){
      const pref = personA.interestedIn;
      if(!pref || pref.includes('any')) return true;
      return pref.includes(personB.gender) || (pref.includes('men') && personB.gender.includes('male') && !personB.gender.includes('female')) || (pref.includes('women') && personB.gender.includes('female'));
    }

    function mutualPreference(a,b){
      return genderMatches(a,b) && genderMatches(b,a);
    }

    function interestScore(a,b){
      const shared = a.interests.filter(i=>b.interests.includes(i));
      const union = new Set([...a.interests, ...b.interests]);
      if(union.size===0) return {score:0, shared:[]};
      // weight rarer shared interests higher by giving diminishing returns to large lists, simple Jaccard scaled
      const score = shared.length / Math.sqrt(a.interests.length * b.interests.length || 1);
      return {score:Math.min(1,score), shared};
    }

    function goalScore(a,b){
      if(a.goal===b.goal) return 1;
      const flexible = a.goal.includes('open') || b.goal.includes('open');
      if(flexible) return 0.6;
      return 0.15;
    }

    function ageScore(a,b){
      const gap = Math.abs(a.age-b.age);
      return Math.exp(-(gap*gap)/(2*7*7)); // smooth decay, ~7yr soft window
    }

    function locationScore(a,b){
      return a.location.toLowerCase()===b.location.toLowerCase() ? 1 : 0.25;
    }

    const WEIGHTS = {interest:0.35, goal:0.25, age:0.20, location:0.20};

    function compatibility(a,b){
      const {score:iScore, shared} = interestScore(a,b);
      const gScore = goalScore(a,b);
      const aScore = ageScore(a,b);
      const lScore = locationScore(a,b);
      const total = (iScore*WEIGHTS.interest + gScore*WEIGHTS.goal + aScore*WEIGHTS.age + lScore*WEIGHTS.location) * 100;
      return {
        total: Math.round(total),
        breakdown:[
          {label:'Shared interests', value:iScore, weight:WEIGHTS.interest},
          {label:'Goal alignment', value:gScore, weight:WEIGHTS.goal},
          {label:'Age proximity', value:aScore, weight:WEIGHTS.age},
          {label:'Locality', value:lScore, weight:WEIGHTS.location},
        ],
        shared
      };
    }

    function reasoningText(a,b,result){
      const {shared} = result;
      const parts = [];
      if(shared.length){
        parts.push(`${a.name.split(' ')[0]} and ${b.name.split(' ')[0]} both list ${shared.slice(0,3).join(', ')}${shared.length>3?', among others':''} — a real overlap to start a conversation from.`);
      } else {
        parts.push(`${a.name.split(' ')[0]} and ${b.name.split(' ')[0]} don't share a listed interest, so the spark here would come from elsewhere.`);
      }
      if(a.goal===b.goal){
        parts.push(`Both are looking for something ${a.goal}, so expectations should line up from the first conversation.`);
      } else if(a.goal.includes('open')||b.goal.includes('open')){
        parts.push(`One of them is open to anything, which gives a mismatch in stated goals room to resolve itself.`);
      } else {
        parts.push(`Their stated goals differ — ${a.goal} versus ${b.goal} — worth raising early rather than assuming.`);
      }
      const gap = Math.abs(a.age-b.age);
      parts.push(gap<=3 ? `A ${gap}-year age gap barely registers.` : `A ${gap}-year age gap is wide enough to be worth noting, though far from disqualifying.`);
      parts.push(a.location.toLowerCase()===b.location.toLowerCase() ? `Both are based in ${a.location}, so meeting in person is straightforward.` : `They're in different cities (${a.location} vs ${b.location}), so this leans toward a long-distance start.`);
      return parts.join(' ');
    }

    function scorePillClass(score){
      if(score>=70) return '';
      if(score>=45) return 'mid';
      return 'low';
    }

    /* ---------------- matchmaking run ---------------- */
    function runMatchmaking(){
      if(people.length<2){ return; }
      const wrap = document.getElementById('matchesWrap');
      wrap.innerHTML='';
      let pairCount=0, topScore=0;

      people.forEach((person,i)=>{
        const candidates = people
          .filter(other=>other.id!==person.id)
          .filter(other=>mutualPreference(person,other))
          .map(other=>{
            const result = compatibility(person,other);
            pairCount++;
            topScore = Math.max(topScore, result.total);
            return {other, result};
          })
          .sort((a,b)=>b.result.total-a.result.total)
          .slice(0,3);

        const details = document.createElement('details');
        details.className='person-block';
        if(i===0) details.open = true;
        const matchRowsHtml = candidates.length ? candidates.map((c,rank)=>`
          <div class="match-row" data-a="${person.id}" data-b="${c.other.id}">
            <span class="rank">#${rank+1}</span>
            <div>
              <div class="match-name">${c.other.name}</div>
              <div class="match-sub">${c.other.location} · ${c.other.age} · ${c.result.shared.length} shared interest${c.result.shared.length===1?'':'s'}</div>
            </div>
            <span class="score-pill ${scorePillClass(c.result.total)}">${c.result.total}%</span>
            <span style="color:var(--ink-dim); font-size:18px;">›</span>
          </div>
        `).join('') : `<div class="match-sub" style="padding:14px 16px;">No compatible candidates based on stated preference.</div>`;

        details.innerHTML = `
          <summary>
            <div class="summary-left">
              <div class="avatar" style="background:${colorFor(i)}33; color:${colorFor(i)}; border:1px solid ${colorFor(i)}66; width:40px; height:40px; font-size:14px;">${initials(person.name)}</div>
              <div>
                <h3>${person.name}</h3>
                <div class="match-sub">${person.location} · top match: ${candidates[0]? candidates[0].other.name+' ('+candidates[0].result.total+'%)' : '—'}</div>
              </div>
            </div>
            <svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </summary>
          <div class="match-list">${matchRowsHtml}</div>
        `;
        wrap.appendChild(details);
      });

      document.querySelectorAll('.match-row').forEach(row=>{
        row.addEventListener('click', ()=>{
          const a = people.find(p=>p.id===row.dataset.a);
          const b = people.find(p=>p.id===row.dataset.b);
          openModal(a,b);
        });
      });

      document.getElementById('matchesEmpty').style.display='none';
      document.getElementById('statPairs').textContent = pairCount;
      document.getElementById('statTop').textContent = topScore+'%';
    }

    /* ---------------- modal + constellation visual ---------------- */
    function openModal(a,b){
      const result = compatibility(a,b);
      const overlay = document.getElementById('modalOverlay');
      const body = document.getElementById('modalBody');
      body.innerHTML = `
        <div class="eyebrow">Compatibility report</div>
        <div class="pair-heads">
          <div class="avatar" style="background:${colorFor(0)}33; color:${colorFor(0)};">${initials(a.name)}</div>
          <div class="vs">${result.total}% match</div>
          <div class="avatar" style="background:${colorFor(1)}33; color:${colorFor(1)};">${initials(b.name)}</div>
        </div>
        <div style="text-align:center; font-family:var(--serif); font-size:20px;">${a.name} &amp; ${b.name}</div>
        <canvas class="constellation-canvas" id="constellationCanvas"></canvas>
        <div class="breakdown">
          ${result.breakdown.map(row=>`
            <div class="b-row">
              <div class="b-top"><span>${row.label}</span><span>${Math.round(row.value*100)}%</span></div>
              <div class="b-track"><div class="b-fill" style="width:${Math.round(row.value*100)}%"></div></div>
            </div>
          `).join('')}
        </div>
        <div class="reasoning-box">
          <div class="eyebrow">Reasoning</div>
          ${reasoningText(a,b,result)}
        </div>
      `;
      overlay.classList.add('open');
      drawConstellation(a,b,result.shared);
    }

    function drawConstellation(a,b,shared){
      const canvas = document.getElementById('constellationCanvas');
      const ctx = canvas.getContext('2d');
      const dpr = window.devicePixelRatio||1;
      const w = canvas.clientWidth, h = 170;
      canvas.width = w*dpr; canvas.height = h*dpr;
      ctx.scale(dpr,dpr);

      const leftX = 60, rightX = w-60, midY = h/2;
      const stars = shared.slice(0,5).map((label,i,arr)=>{
        const t = arr.length===1 ? 0.5 : i/(arr.length-1);
        return {
          x: leftX + (rightX-leftX)*t,
          y: midY + Math.sin(t*Math.PI)*-40,
          label
        };
      });

      function frame(){
        ctx.clearRect(0,0,w,h);
        ctx.strokeStyle = 'rgba(143,160,255,0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(leftX,midY);
        stars.forEach(s=>ctx.lineTo(s.x,s.y));
        ctx.lineTo(rightX,midY);
        ctx.stroke();

        // endpoints
        [ [leftX,midY,'#E8674B'], [rightX,midY,'#8FA0FF'] ].forEach(([x,y,c])=>{
          ctx.beginPath(); ctx.arc(x,y,7,0,Math.PI*2); ctx.fillStyle=c; ctx.fill();
          ctx.beginPath(); ctx.arc(x,y,11,0,Math.PI*2); ctx.strokeStyle=c+'55'; ctx.stroke();
        });

        stars.forEach(s=>{
          ctx.beginPath(); ctx.arc(s.x,s.y,4,0,Math.PI*2); ctx.fillStyle='#F2A65A'; ctx.fill();
          ctx.font='11px JetBrains Mono, monospace';
          ctx.fillStyle='#A8AAC8';
          ctx.textAlign='center';
          ctx.fillText(s.label, s.x, s.y-12);
        });

        if(stars.length===0){
          ctx.font='13px Inter, sans-serif';
          ctx.fillStyle='#A8AAC8';
          ctx.textAlign='center';
          ctx.fillText('No shared interests to chart', w/2, midY-10);
        }
      }
      frame();
    }

    document.getElementById('modalClose').addEventListener('click', ()=>{
      document.getElementById('modalOverlay').classList.remove('open');
    });
    document.getElementById('modalOverlay').addEventListener('click', (e)=>{
      if(e.target.id==='modalOverlay') e.currentTarget.classList.remove('open');
    });

    /* ---------------- wiring ---------------- */
    document.getElementById('demoBtn').addEventListener('click', ()=>loadPeople(DEMO_CSV_ROWS, '(demo set)'));
    document.getElementById('demoBtn2').addEventListener('click', ()=>loadPeople(DEMO_CSV_ROWS, '(demo set)'));

    document.getElementById('syncBtn').addEventListener('click', ()=>{
      const url = document.getElementById('csvUrl').value.trim();
      const status = document.getElementById('syncStatus');
      if(!url){
        status.className='status-line status-bad';
        status.textContent = '✕ Paste a published CSV link first, or load demo data.';
        return;
      }
      status.className='status-line';
      status.textContent = 'Fetching…';
      Papa.parse(url, {
        download:true,
        header:true,
        skipEmptyLines:true,
        complete:(res)=>{
          if(!res.data || !res.data.length){
            status.className='status-line status-bad';
            status.textContent = '✕ No rows found at that link.';
            return;
          }
          loadPeople(res.data, 'from your form');
        },
        error:()=>{
          status.className='status-line status-bad';
          status.textContent = '✕ Could not fetch that link. Confirm it is published as CSV and publicly viewable.';
        }
      });
    });

    document.getElementById('runBtn').addEventListener('click', runMatchmaking);