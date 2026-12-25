'use strict';
const $ = id => document.getElementById(id);
const fmt = (v, digits=0) => v.toLocaleString('es-ES',{useGrouping:'always', minimumFractionDigits:digits,maximumFractionDigits:digits});
const pct = r => r.n>=20 ? fmt(100*r.fg/r.n,1)+' %' : 'Sin base';
const initial = {area:'total', motivo:'todos', unica:false, excluir:false, indicator:'primaria', component:'fachada', mapmode:'vol'};
const state = {...initial};
const setting = el => el.parentElement.dataset.setting || el.parentElement.id;
const motives=['Compraventa','Alquiler','Ayudas','Voluntario','Otros'];
const years=['Hasta 1979','1980-2006'];
const title = i => (i<4?'C2':'D2')+' · '+(i%4<2?'Unifamiliar':'Piso en bloque');
const statusText = n => !n?'Sin datos':n<20?'Base insuficiente':n<50?'Base reducida':'Base descriptiva';
const badge = n => n<50 ? `<span class="flag">${n?'⚠ ':''}${statusText(n)}</span>` : '';
const count = r => 'n = '+fmt(r.n);
let data, geo;
function get(area=state.area, unica=state.unica){
  if(state.excluir && area==='total') area='resto';
  if(state.excluir && area==='17079') area='vacio';
  return data.cortes[[area,state.motivo,Number(unica)].join('/')];
}
// Solo se exportan resúmenes de la selección actual. Las cifras omitidas quedan en blanco.
function csvTable(kind){
  const heat=kind==='calefaccion', metric=state.indicator, part=state.component;
  const reason=state.motivo==='todos'?'Todos':motives[data.motivos.indexOf(state.motivo)];
  const options=['Motivo','Excluir Girona capital','Solo referencias no repetidas'];
  const filters=[reason,state.excluir?'Sí':'No',state.unica?'Sí':'No'];
  const rating=['Indicador','Letras válidas','F/G','F/G (%)','Cobertura H1'];
  const grades=r=>[labelIndicator(),r.n,r.n>=20?r.fg:null,r.n>=20?100*r.fg/r.n:null,statusText(r.n)];
  if(kind==='municipios'){
    const header=['Municipio',...options,'Inscripciones',...rating];
    const rows=Object.entries(data.municipios).map(([code,name])=>{
      if(state.excluir && code==='17079')return [name,...filters,null,labelIndicator(),null,null,null,'Excluida'];
      const r=get(code);
      return [name,...filters,r.n,...grades(r[metric])];
    });
    return [header,...rows];
  }
  const unit=metric==='primaria'?'kWh/(m²·año)':'kg CO₂/(m²·año)';
  const fields=heat?
    ['Componente','Pares','Spearman','HE1 (W/(m²·K))','Mediana U (W/(m²·K))','Brecha mediana (W/(m²·K))','Pares sobre HE1','Sobre HE1 (%)','Cobertura H2']:
    [...rating,'Mediana ('+unit+')','RIQ ('+unit+')','Base de la mediana'];
  const area=state.area==='total'?'Gironès':data.municipios[state.area];
  const header=['Territorio',...options,'Grupo','Construcción',...fields,'Retirados por referencia'];
  const before=get(state.area,false).grupos;
  const rows=get().grupos.map((group,i)=>{
    const first=[area,...filters,title(i),years[i%2]];
    const key=heat?part:metric, r=group[key];
    const lost=state.unica?before[i][key].n-r.n:null;
    if(heat){
      const stats=r.n>=20?[r.u_mediana,r.brecha_mediana,r.sobre_he1,r.porcentaje_sobre_he1]:[null,null,null,null];
      return [...first,part,r.n,r.n>=50?r.rho:null,reference(part,i),...stats,statusText(r.n),lost];
    }
    const e=metric==='primaria'?group.energia:group.co2;
    return [...first,...grades(r),e.n>=20?e.mediana:null,e.n>=20?e.riq:null,e.n,lost];
  });
  return [header,...rows];
}
function downloadTable(kind){
  const field=value=>{
    if(value==null)return '';
    if(typeof value==='number')return value.toLocaleString('es-ES',{useGrouping:false,maximumFractionDigits:6});
    return '"'+String(value).replaceAll('"','""')+'"';
  };
  const csv=csvTable(kind).map(row=>row.map(field).join(';')).join('\r\n')+'\r\n';
  const file=new Blob([csv],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');
  a.download='girones-2024-2025-'+kind+'-'+(kind==='calefaccion'?state.component:state.indicator)+'.csv';
  a.href=URL.createObjectURL(file);
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function grid(head, rows, caption){
  // En pantallas estrechas los rótulos viajan con cada valor. Las cabeceras
  // originales siguen asociadas a sus celdas en el árbol de accesibilidad.
  const cell=(v,i)=>i?`<td role="cell"><span class="columnLabel" aria-hidden="true">${head[i]}</span><span>${v}</span></td>`:
                       `<th scope="row" role="rowheader">${v}</th>`;
  return `<div class="scroll" tabindex="0" role="region" aria-label="${caption}">
    <table role="table"><caption>${caption}</caption>
      <thead role="rowgroup"><tr role="row">${head.map(h=>`<th role="columnheader" scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody role="rowgroup">${rows.map(row=>`<tr role="row">${row.map(cell).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}
// Elegir una combinación cambia el foco de lectura, no los denominadores.
let trackedGroup=null;
function setupTracking(){
  const options=Array.from({length:8},(_,i)=>
    `<option value="${i}">${title(i)} · ${years[i%2]}</option>`).join('');
  for(const id of ['follow1','follow2']){
    const box=$(id);
    box.innerHTML=`<details>
      <summary>Seguir un grupo en H1 y H2<span></span></summary>
      <div class="followBody">
        <label>Zona, vivienda y periodo
          <select><option value="">Sin destacar</option>${options}</select>
        </label>
        <div class="followValues"></div>
        <div class="followLinks" hidden>
          <a href="#h1">Ver barra de H1</a>
          <a href="#h2">Ver gráfico de H2</a>
        </div>
      </div>
    </details>`;
    box.querySelector('select').onchange=e=>{
      trackedGroup=e.target.value===''?null:Number(e.target.value);
      syncTracking(get(),true);
    };
  }
}
function syncTracking(c,notify=false){
  const i=trackedGroup,selected=i!==null;
  compareComponents(c,i);
  const name=selected?title(i)+' · '+years[i%2]:'';
  const targets=[...document.querySelectorAll('#h1 .cohort')];
  const plots=[...document.querySelectorAll('#h2 article')];
  const choice=selected?c.grupos[i]:null;
  const metric=choice?.[state.indicator],pairs=choice?.[state.component];
  for(const [j,els] of [targets,plots].entries()){
    els.forEach((element,k)=>{
      const active=selected&&i===k;
      element.classList.toggle('tracked',active);
      if(active){
        element.id='focusGroup'+(j+1);
        element.tabIndex=-1;
        if(j===0)element.setAttribute('role','group');
        element.setAttribute('aria-label',name+(j===0?', F/G de '+labelIndicator():', '+state.component));
      }else if(element.id==='focusGroup'+(j+1)){
        for(const attr of ['id','role','aria-label','tabindex'])element.removeAttribute(attr);
      }
    });
  }
  for(const box of document.querySelectorAll('.follow')){
    box.querySelector('select').value=selected?String(i):'';
    box.querySelector('summary span').textContent=selected?' · '+name:'';
    const detail=box.querySelector('.followValues');
    const links=box.querySelector('.followLinks');
    links.hidden=!selected;
    if(!selected){
      detail.textContent='Elige una combinación para localizarla en las dos vistas. Los demás grupos siguen visibles como referencia.';
      continue;
    }
    const stat=pairs.rho==null?(pairs.n<50?'sin base para calcular ρ':'sin variación'):'ρ = '+fmt(pairs.rho,3);
    detail.innerHTML=`<b>${selectionName()}</b>
      <div>F/G de ${labelIndicator()} · ${ratio(metric)} ${metric.n>=20?badge(metric.n):''}</div>
      <div>${state.component==='fachada'?'Fachada':'Ventanas'} · ${fmt(pairs.n)} pares · ${stat}</div>`;
    const [bar,plot]=links.querySelectorAll('a');
    bar.href='#focusGroup1';
    plot.href='#focusGroup2';
    bar.textContent=metric.n<20?'Ver aviso de H1':'Ver barra de H1';
    plot.textContent=pairs.n<20?'Ver aviso de H2':'Ver gráfico de H2';
  }
  if(notify){
    const stat=selected?(pairs.rho==null?(pairs.n<50?'sin base para calcular ρ':'sin variación'):'ρ = '+fmt(pairs.rho,3)):'';
    const message=selected?
      `${name}, ${selectionName()}. F/G de ${labelIndicator()}, ${ratio(metric)}. ${state.component==='fachada'?'Fachada':'Ventanas'}, ${fmt(pairs.n)} pares, ${stat}.`:
      'Sin grupo destacado.';
    if($('live').textContent!==message)$('live').textContent=message;
  }
}
function setup(){
  setupTracking();
  const options=Object.entries(data.municipios).sort((a,b)=>a[1].localeCompare(b[1],'ca'));
  ['controls','filters1','filters2'].forEach((id,i)=>{
    $(id).className='filters';
    $(id).innerHTML=`<label>Municipio<select data-filter="area"><option value="total">Todo el Gironès</option>${options.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label>
    <label>Motivo de inscripción<select data-filter="motivo"><option value="todos">Todos</option>${data.motivos.map((k,j)=>`<option value="${k}">${motives[j]}</option>`).join('')}</select></label>
    <label class="check"><input type="checkbox" data-filter="excluir">Excluir Girona capital</label>
    <label class="check"><input type="checkbox" data-filter="unica">Solo referencias catastrales no repetidas</label>
    <button class="link reset">Restablecer todo</button>`;
    $(id).querySelector('.reset').onclick=reset;
  });
  document.querySelectorAll('[data-filter]').forEach(el=>el.onchange=()=>{
    state[el.dataset.filter]=el.type==='checkbox'?el.checked:el.value;
    if(state.excluir && state.area==='17079') state.area='total';
    render();
  });
  document.querySelectorAll('.switch button').forEach(el=>el.onclick=()=>{
    state[setting(el)]=el.dataset.v;render();
  });
  document.querySelectorAll('.activeFilters button').forEach(el=>el.onclick=()=>{
    const section=el.closest('section');
    clearFilters();
    section.querySelector('.switch [aria-pressed=true]').focus();
  });
  $('regional').onclick=()=>{state.area='total';render()};
  $('filters1').querySelector('[data-filter=motivo]').id='motivoH1';
  $('filters1').querySelector('[data-filter=unica]').id='referenciasH1';
  const steps=$('seleccion').parentElement;
  document.querySelector('a[href="#seleccion"]').onclick=()=>{steps.open=true};
  if(location.hash==='#seleccion')steps.open=true;
  addEventListener('hashchange',()=>{if(location.hash==='#seleccion')steps.open=true});
  buildMap();
  render(false);
  document.querySelectorAll('[data-csv]').forEach(button=>{
    button.onclick=()=>downloadTable(button.dataset.csv);
    button.disabled=false;
  });
}
function clearFilters(){
  for(const key of ['area','motivo','unica','excluir'])state[key]=initial[key];
  render();
}
function reset(){
  trackedGroup=null;
  Object.assign(state,initial);
  render();
}
function contextBars(){
  const filters=[];
  if(state.area!=='total')filters.push(data.municipios[state.area]);
  if(state.motivo!=='todos')filters.push(motives[data.motivos.indexOf(state.motivo)]);
  if(state.excluir)filters.push('Sin Girona capital');
  if(state.unica)filters.push('Referencias no repetidas');
  for(const bar of document.querySelectorAll('.activeFilters')){
    bar.hidden=!filters.length;
    bar.querySelector('span').textContent=filters.length?'Filtros · '+filters.join(' · '):'';
  }
  $('regional').disabled=state.area==='total';
  $('regional').textContent=state.excluir?'Ver comarca sin Girona':'Ver comarca';
  $('mapIndicator').hidden=state.mapmode!=='fg';
}
function selectionName(){
  const place=state.area==='total'?(state.excluir?'Gironès sin Girona':'Gironès'):data.municipios[state.area];
  return [place, state.motivo!=='todos' && motives[data.motivos.indexOf(state.motivo)],
    state.unica && 'Referencias no repetidas'].filter(Boolean).join(' · ');
}
let previousState;
function announce(c){
  const changed=key=>state[key]!==previousState[key];
  const filterChanged=['area','motivo','unica','excluir'].some(changed);
  const parts=[];
  if(filterChanged){
    parts.push(selectionName(),fmt(c.n)+' certificados');
    if(state.excluir && state.area!=='total' && changed('excluir'))parts.push('Girona excluida del mapa');
  }
  if(changed('mapmode'))parts.push(state.mapmode==='fg'?'Mapa de F/G':'Mapa de certificados');
  if(state.mapmode==='fg'&&(filterChanged||changed('mapmode')||changed('indicator'))){
    parts.push('F/G de '+labelIndicator()+', '+ratio(c[state.indicator]));
  }
  if(filterChanged || changed('indicator'))parts.push('H1, '+$('h1n').textContent);
  if(filterChanged || changed('component'))parts.push('H2, '+$('h2n').textContent);
  if(state.excluir && (filterChanged || changed('indicator'))){
    const [a,b]=c.grupos.slice(6).map(g=>g[state.indicator].n);
    parts.push(`Pisos D2, hasta 1979, ${a}, ${statusText(a)}. De 1980 a 2006, ${b}, ${statusText(b)}`);
  }
  const message=parts.join('. ')+'.';
  if(parts.length && $('live').textContent!==message)$('live').textContent=message;
}
function render(notify=true){
  document.querySelectorAll('[data-filter]').forEach(el=>{
    const v=state[el.dataset.filter];
    if(el.type==='checkbox') el.checked=v; else el.value=v;
    if(el.dataset.filter==='area') el.querySelector('[value="17079"]').disabled=state.excluir;
  });
  document.querySelectorAll('.switch button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.v===state[setting(el)]));
  contextBars();
  const c=get(), name=state.area==='total'?(state.excluir?'Gironès sin Girona':'Gironès'):data.municipios[state.area];
  drawMap(c,name);
  h1(c);h2(c);syncTracking(c);
  if(notify && previousState)announce(c);
  previousState={...state};
}
// El azul indica volumen. Los tonos cálidos distinguen la proporción de F y G.
const volumes=['#d5edf6','#8acddd','#309eb9','#146188','#102f57'];
const rates=['#fff1c8','#fbd088','#f58b52','#cf4438','#82183c'];
const marks={};
function buildMap(){
  const all=geo.features.flatMap(f=>f.geometry.coordinates.flat(Infinity));
  const xs=all.filter((_,i)=>!(i%2)),ys=all.filter((_,i)=>i%2);
  const x0=Math.min(...xs), y0=Math.max(...ys), w=(Math.max(...xs)-x0)*.744,h=y0-Math.min(...ys);
  const scale=Math.min(540/w,410/h);
  const project=([x,y])=>[(590-w*scale)/2+(x-x0)*scale*.744,(440-h*scale)/2+(y0-y)*scale];
  let paths='',labels='';
  for(const f of geo.features){
    const k=f.properties.codigo, g=f.geometry;
    const rings=(g.type==='Polygon'?g.coordinates:g.coordinates.flat()).map(r=>r.map(project));
    const d=rings.map(r=>'M'+r.map(([x,y])=>x.toFixed(2)+' '+y.toFixed(2)).join('L')+'Z').join('');
    paths+=`<path id="m${k}" d="${d}" fill-rule="evenodd" role="button" tabindex="0" data-code="${k}"/>`;
    // Buscar un punto interior de la pieza principal lejos de sus bordes.
    const ring=rings.sort((a,b)=>b.length-a.length)[0];
    const xx=ring.map(p=>p[0]), yy=ring.map(p=>p[1]);
    let best=-1, center=ring[0];
    for(let x=Math.min(...xx);x<Math.max(...xx);x+=2)for(let y=Math.min(...yy);y<Math.max(...yy);y+=2){
      let inside=false, dist=Infinity;
      for(let j=1;j<ring.length;j++){
        const [a,b]=ring[j-1],[u,v]=ring[j], dx=u-a,dy=v-b;
        if((b>y)!==(v>y)&&x<a+(y-b)*dx/dy) inside=!inside;
        const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
        dist=Math.min(dist,(x-a-t*dx)**2+(y-b-t*dy)**2);
      }
      if(inside && dist>best){best=dist;center=[x,y]}
    }
    const [x,y]=center;
    marks[k]=center;
    labels+=`<g aria-hidden="true" transform="translate(${x} ${y})"><path class="warn" id="w${k}" d="M0 -9L9 7H-9Z" fill="#ffca55" stroke="#142f43" stroke-width="1.5"/><text id="a${k}" text-anchor="middle" y="5" font-size="13" font-weight="800"></text></g>`;
  }
  $('map').innerHTML=`<defs><pattern id="rayas" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#f3f5f6"/><path d="M0 7L7 0" stroke="#6e7f8c" stroke-width="1.4"/></pattern></defs>
  <g stroke="#486978" stroke-width="1.1">${paths}</g>
  <g id="selection" class="labels" aria-hidden="true" fill="none" stroke-linejoin="round">
    <path stroke="white" stroke-width="7"/><path stroke="#8b2700" stroke-width="4"/>
  </g>
  <g class="labels"><g id="names"></g><g id="dots"></g>${labels}</g><g transform="translate(546 50)" aria-hidden="true"><text y="-15" text-anchor="middle" font-weight="700">N</text><path d="M0 -8L-7 16L0 11L7 16Z" fill="#133650"/></g>`;
  // Los nombres también se pueden pulsar en municipios pequeños como Salt.
  $('names').addEventListener('click',event=>{
    const label=event.target.closest('[data-town]');
    if(!label)return;
    const area=$('m'+label.dataset.town);
    if(area.getAttribute('aria-disabled')==='true')return;
    area.onclick();
    $('tip').hidden=true;
  });
  for(const p of $('map').querySelectorAll('[data-code]')){
    const k=p.dataset.code;
    const show=()=>{
      $('tip').textContent=p.getAttribute('aria-label');
      $('tip').hidden=false;
    };
    p.onpointerenter=p.onfocus=show;
    p.onpointerleave=p.onblur=()=>{$('tip').hidden=true};
    p.onclick=()=>{if(k==='17079'&&state.excluir)return;state.area=k===state.area?'total':k;render();show()};
    p.onkeydown=e=>{
      if(['Enter',' '].includes(e.key)){e.preventDefault();p.onclick()}
    };
  }
}
const mainLabels=['17079','17155','17089','17044','17020'];
function labelSelection(k){
  if(k==='total'||mainLabels.includes(k))return;
  // Reservar los laterales del lienzo. Los topónimos largos ocupan dos líneas.
  const [x,y]=marks[k],right=x>=345;
  const posX=right?509:81;
  const posY=right?(y<140?96:y<215?199:232):(y<170?Math.min(y,122):Math.max(y,254));
  const words=data.municipios[k].split(' ');
  let lines=[data.municipios[k]];
  if(lines[0].length>12 && words.length>1){
    const choices=words.slice(1).map((w,j)=>[words.slice(0,j+1).join(' '),words.slice(j+1).join(' ')]);
    const longest=parts=>Math.max(...parts.map(p=>p.length));
    lines=choices.sort((a,b)=>longest(a)-longest(b))[0];
  }
  const height=lines.length*20+10;
  $('names').insertAdjacentHTML('beforeend',`<g id="selectedName" aria-hidden="true">
    <path d="M${x} ${y}L${posX} ${posY}" stroke="#8b2700" stroke-width="2"/>
    <rect x="${posX-68}" y="${posY-height/2}" width="136" height="${height}" rx="5" fill="#122f45"/>
    <text text-anchor="middle">${lines.map((s,j)=>`<tspan x="${posX}" y="${posY+6+j*20-(lines.length-1)*10}">${s}</tspan>`).join(' ')}</text>
  </g>`);
}
function drawMap(c,name){
  $('tip').hidden=true;
  const rate=state.mapmode==='fg', levels=[0,0,0,0], rows=[], dots=[];
  const colors=rate?rates:volumes;
  $('map').closest('.mapgrid').dataset.metric=state.mapmode;
  const bins=rate?[15,30,45,60]:[100,200,500,1000];
  const legend=rate?['<15 %','15 a <30','30 a <45','45 a <60','≥60 %']:['20-99','100-199','200-499','500-999','≥1.000'];
  for(const [k,nombre] of Object.entries(data.municipios)){
    const r=get(k), v=r[state.indicator], n=rate?v.n:r.n, excluded=k==='17079'&&state.excluir;
    const p=$('m'+k), value=rate?100*v.fg/n:n;
    if(!excluded)levels[!n?3:n<20?0:n<50?1:2]++;
    if(n>=50){
      const size=[2.5,4,5.5,7,8.5][bins.filter(t=>value>=t).length];
      dots.push(`<circle cx="${marks[k][0]}" cy="${marks[k][1]}" r="${size}" fill="#122f45" stroke="white" stroke-width="1.5"/>`);
    }
    p.setAttribute('fill',excluded||!n?'#d8dcdd':n<20?'url(#rayas)':colors[bins.filter(t=>value>=t).length]);
    p.setAttribute('aria-pressed',state.area===k);
    p.setAttribute('aria-disabled',excluded);
    p.setAttribute('tabindex',excluded?'-1':'0');
    p.setAttribute('aria-label',nombre+' · '+(excluded?'Excluida':(rate?'F/G '+labelIndicator()+' '+ratio(v)+' · ':'')+fmt(n)+' certificados · '+statusText(n)));
    $('w'+k).style.display=n>=20&&n<50?'':'none';
    $('a'+k).textContent=n>=20&&n<50?'!':'';
    rows.push([nombre,excluded?'Excluida':fmt(r.n),excluded?'No procede':fmt(v.n),excluded?'No procede':ratio(v),excluded?'Excluida':statusText(n)]);
  }
  const selected=state.area==='total'?'':$('m'+state.area).getAttribute('d');
  for(const path of $('selection').children)path.setAttribute('d',selected);
  $('dots').innerHTML=dots.join('');
  $('names').innerHTML=mainLabels.map((k,i)=>{
    const [x,y]=marks[k],delta=[100,-98,87,45,-84][i];
    return `<path d="M${x} ${y}l${delta} ${i===0?-22:0}" stroke="#17334c" stroke-width="1.25"/><text data-town="${k}" class="${state.excluir&&k==='17079'?'inactive':'town'}" x="${x+delta+(delta<0?-4:4)}" y="${y+(i===0?-17:5)}" text-anchor="${delta<0?'end':'start'}">${data.municipios[k]}</text>`;
  }).join('');
  labelSelection(state.area);
  $('names').querySelector('[data-town="'+state.area+'"]')?.classList.add('chosen');
  $('legend').innerHTML=`<b>${rate?'F/G de '+labelIndicator()+' · H1':'Certificados inscritos'}</b><div class="key">${legend.map((l,i)=>`<span><i class="sw" style="background:${colors[i]}"><em style="width:${4+2*i}px;height:${4+2*i}px"></em></i>${l}</span>`).join('')}</div>
  <div class="fine">${rate?'El porcentaje se calcula sobre los certificados comparables con letra válida. ':'En el primer intervalo, el triángulo indica 20-49 certificados y el círculo, 50-99. '}A partir de 50 casos el círculo crece con el intervalo.<br><span class="hatch"></span> Menos de 20 (${levels[0]}) · ⚠ 20-49 (${levels[1]}) · 50 o más (${levels[2]}) · Gris liso, sin datos (${levels[3]})${state.excluir?' o capital excluida':''}.</div>`;
  $('municipios').innerHTML=grid(['Municipio','Inscripciones','Letras válidas de H1','F/G · '+labelIndicator(),'Base del mapa'],rows,'Cobertura por municipio con los filtros activos');
  const sums=['fachada','ventanas'].map(k=>c.grupos.reduce((a,g)=>a+g[k].n,0));
  const result=c[state.indicator];
  $('mapSummary').textContent=name+' · '+(rate?'F/G '+ratio(result):fmt(c.n)+' certificados');
  if(rate){
    const base=state.excluir?'Gironès sin Girona':'Gironès';
    const region=get('total')[state.indicator];
    const rateRow=(label,r,cls='')=>`<div class="rateRow ${cls}">
      <div><b>${label}</b><span>${ratio(r)}</span></div>
      ${r.n>=20?`<div class="percentTrack" aria-hidden="true"><i style="width:${100*r.fg/r.n}%"></i></div>${badge(r.n)}`:''}</div>`;
    // Las cifras de la comarca usan los mismos filtros y contienen al municipio.
    const comparison=state.area==='total'?
      [0,1].map(j=>{
        const parts=c.grupos.filter((_,i)=>i%2===j).map(g=>g[state.indicator]);
        const n=parts.reduce((sum,p)=>sum+p.n,0);
        // Un numerador oculto por base insuficiente no es un cero.
        if(n>=20&&parts.some(p=>p.n>0&&p.fg==null)){
          return `<div class="rateRow"><div><b>${years[j]}</b><span>n = ${fmt(n)}</span></div>
            <small>Sin porcentaje por periodo. Falta el desglose de algún grupo con menos de 20 casos.</small></div>`;
        }
        return rateRow(years[j],{n,fg:parts.reduce((sum,p)=>sum+(p.fg??0),0)});
      }).join(''):
      rateRow(name,result)+rateRow(base,region,'regionalRate');
    $('card').innerHTML=`<h3>${name}</h3>
      <div class="number">${result.n>=20?pct(result):'n = '+fmt(result.n)}</div>
      <div class="metricTitle">F/G de ${labelIndicator()} ${badge(result.n)}</div>
      <p class="fraction">${result.n>=20?`<b>${fmt(result.fg)} de ${fmt(result.n)}</b> certificados comparables con letra válida`:'Con menos de 20 certificados no se muestra el porcentaje.'}</p>
      <h4>${state.area==='total'?'Según el año de construcción':'Municipio y comarca'}</h4>
      ${comparison}
      <p class="fine baseNote">De ${fmt(c.n)} inscripciones, ${fmt(result.n)} cumplen la selección de H1. ${state.area==='total'?'Total F/G · '+ratio(result):'La comarca incluye al municipio.'}</p>
      <a href="#letras">Comparar por antigüedad ↓</a>`;
    return;
  }
  $('card').innerHTML=`<h3>${name}</h3><div class="number">${fmt(c.n)}</div><div class="metricTitle">certificados inscritos ${badge(c.n)}</div>
  <h4>Motivo de inscripción</h4>${motives.map((m,i)=>`<div class="motive"><span>${m}</span><div><i style="width:${100*c.motivos[i]/(c.n||1)}%"></i></div><b>${fmt(c.motivos[i])}</b></div>`).join('')}
  <h4>Cobertura de las comparaciones</h4><p>H1 · ${fmt(c[state.indicator].n)} con letra válida ${badge(c[state.indicator].n)}<br>F/G de ${labelIndicator()} · ${ratio(c[state.indicator])}</p>
  <p>H2 · ${fmt(sums[0])} pares de fachada y ${fmt(sums[1])} de ventanas.</p><a href="#letras">Comparar por antigüedad ↓</a>`;
}
const labelIndicator=()=>state.indicator==='primaria'?'energía primaria':'emisiones de CO₂';
const ratio=r=>r.n>=20?`${pct(r)} (${fmt(r.fg)}/${fmt(r.n)})`:`${statusText(r.n)} (n = ${r.n})`;
const gapLabel=diff=>(diff>0?'+':'')+fmt(diff,1)+' pp';
function describeGaps(gaps){
  const sentences=[];
  for(const [zone,i] of [['C2',0],['D2',2]]){
    const house=gaps[i],flat=gaps[i+1];
    if(house==null && flat==null)continue;
    if(house==null || flat==null){
      const only=house!=null?`las unifamiliares (${gapLabel(house)})`:`los pisos (${gapLabel(flat)})`;
      const missing=house!=null?'En pisos':'En unifamiliares';
      sentences.push(`En ${zone} solo ${only} permiten comparar los dos periodos. ${missing} falta base suficiente.`);
      continue;
    }
    const a=gapLabel(house),b=gapLabel(flat);
    if(Math.min(house,flat)<0 || a===b){
      sentences.push(`En ${zone}, la diferencia es de ${b} en pisos y de ${a} en unifamiliares.`);
    }else{
      const terms=[`pisos (${b})`,`unifamiliares (${a})`];
      if(house>flat)terms.reverse();
      sentences.push(`En ${zone} la brecha es mayor en <strong>${terms[0]}</strong> que en ${terms[1]}.`);
    }
  }
  return sentences.length?`<p class="gapSummary">${sentences.join(' ')}</p>`:'';
}
function compareEnergyC2(groups){
  // El porcentaje de letras y la mediana tienen sus propias bases válidas.
  const matches=[];
  for(const i of [0,1]){
    const house=groups[i],flat=groups[i+2];
    const a=house.primaria,b=flat.primaria;
    if(Math.min(a.n,b.n,house.energia.n,flat.energia.n)<20)continue;
    if(b.fg*a.n>a.fg*b.n && flat.energia.mediana<house.energia.mediana){
      matches.push({i,house,flat,a,b});
    }
  }
  if(!matches.length)return '';
  const {i,house,flat,a,b}=matches[0];
  return `<p class="energyPattern">En C2 (${years[i].toLowerCase()}), el porcentaje de F y G es mayor en pisos que en unifamiliares
    (<span>${pct(b)}</span> frente a <span>${pct(a)}</span>), aunque su mediana de energía primaria es menor
    (${fmt(flat.energia.mediana,2)} frente a <span>${fmt(house.energia.mediana,2)} kWh/(m²·año)</span>).${matches.length===2?' Ocurre también en 1980-2006.':''}
    La mediana indica el valor central. El límite para entrar en F o G depende del tipo de vivienda.
    <a href="#contrasteC2">Cómo comprobé las letras de C2</a></p>`;
}
function sensitivityH1(c,gaps){
  const cuts=data.cortes;
  const gap=(cut,i)=>{
    const a=cut.grupos[i].primaria,b=cut.grupos[i+1].primaria;
    return gapLabel(100*(a.fg/a.n-b.fg/b.n));
  };
  const base=cuts['total/todos/0'], rental=cuts['total/alquiler/0'];
  if(c===base)return 'En <a href="#motivoH1">Motivo de inscripción</a>, elige «Alquiler» y después quita las referencias repetidas. ¿Qué pasa con la diferencia en las unifamiliares de C2?';
  if(c===cuts['total/todos/1'])return `En los pisos de C2, la brecha pasa de ${gap(base,2)} a ${gapLabel(gaps[1])} al retirar las referencias repetidas. Los cuatro grupos mantienen el mismo signo.`;
  if(c===rental)return `En las unifamiliares de C2, la brecha pasa de ${gap(base,0)} con todos los motivos a ${gapLabel(gaps[0])} por alquiler. Prueba ahora a marcar <a href="#referenciasH1">Solo referencias catastrales no repetidas</a>.`;
  if(c===cuts['total/alquiler/1'])return `En las unifamiliares de C2 inscritas por alquiler, la brecha pasa de ${gap(rental,0)} a ${gapLabel(gaps[0])} al retirar las referencias repetidas. Solo quedan ${fmt(c.grupos[1].primaria.n)} certificados de 1980-2006. La diferencia es pequeña y la base, reducida.`;
  return '';
}
function h1(c){
  const before=get(state.area,false), key=state.indicator, rows=[], gs=c.grupos;
  const energy=key==='primaria',unit=energy?'kWh/(m²·año)':'kg CO₂/(m²·año)';
  const variable=energy?'energía primaria no renovable':'emisiones de CO₂';
  $('indicatorNote').textContent=`Cada barra muestra el porcentaje de F y G entre las letras válidas de la A a la G. La brecha se calcula antes de redondear los porcentajes. La mediana y el rango intercuartílico (RIQ) corresponden a ${variable}, en ${unit}.`;
  $('h1n').textContent=fmt(c[key].n)+' certificados · '+labelIndicator();
  const gaps=[];
  let charts='', larger=0, comparable=0;
  for(let i=0;i<8;i+=2){
    const a=gs[i][key], b=gs[i+1][key];
    const valid=Math.min(a.n,b.n)>=20;
    const diff=valid?100*(a.fg/a.n-b.fg/b.n):null;
    gaps.push(diff);
    if(valid){comparable++;if(diff>0)larger++}
    charts+=`<article class="compare ${i===6?'capital':''}"><div class="toolbar"><h3>${title(i)}</h3><b>${valid?gapLabel(diff):'Sin comparación'}</b></div>
    <div class="axis"><span>0 %</span><span>50 %</span><span>100 %</span></div>`;
    for(const j of [i,i+1]){
      const r=gs[j][key], e=energy?gs[j].energia:gs[j].co2, lost=before.grupos[j][key].n-r.n;
      const stats=e.n<20?'':`Mediana ${fmt(e.mediana,2)} · RIQ ${fmt(e.riq,2)} · <span class="sample">${count(e)}</span>`;
      charts+=`<div class="cohort ${!r.n?'empty':r.n<20?'low':r.n<50?'limited':''}"><div class="toolbar"><b>${years[j%2]}</b><span>${ratio(r)}</span></div>
      <div class="track" aria-hidden="true">${r.n>=20?`<i style="width:${100*r.fg/r.n}%"></i>`:''}</div>
      <div class="fine">${r.n>=20?badge(r.n):''} ${stats}${state.unica?`<br>${fmt(lost)} de ${fmt(before.grupos[j][key].n)} retirados por referencia`:''}</div></div>`;
      rows.push([title(j)+' · '+years[j%2],ratio(r),statusText(r.n),stats||'Sin base',state.unica?fmt(lost):'Sin filtro']);
    }
    charts+='</article>';
  }
  $('h1').innerHTML=charts;
  const [a,b]=gs.slice(6).map(g=>g[key]);
  $('alerta').className=state.excluir?'alert active':'alert';
  $('alerta').innerHTML=`<div><strong>98,0 %</strong> del grupo inicial</div><div>De los 2.432 certificados de pisos en D2, 2.384 corresponden a Girona capital. Si quitamos solo la capital, quedan 17 del primer periodo y 31 del segundo.
  ${state.excluir?`<p id="currentD2"><b>⚠ Pisos D2 · ${selectionName()}</b><br>Hasta 1979 · ${count(a)} · ${statusText(a.n)}. 1980-2006 · ${count(b)} · ${statusText(b.n)}.</p>`:''}</div>`;
  const headline=!comparable?'Faltan certificados para comparar los dos periodos':
    !larger?'En ningún grupo comparable es mayor el porcentaje de F y G en las viviendas antiguas':
    comparable===1?'El único grupo comparable tiene mayor porcentaje de F y G en las viviendas antiguas':
    larger===comparable?`En los ${comparable} grupos${comparable<4?' comparables':''}, las viviendas antiguas tienen mayor proporción de F y G`:
    `Las viviendas antiguas tienen mayor proporción de F y G en ${larger} de los ${comparable} grupos comparables`;
  const summary=describeGaps(gaps),pattern=energy?compareEnergyC2(gs):'';
  const sensitivity=energy?sensitivityH1(c,gaps):'';
  $('read1').innerHTML=`<h3>${headline}</h3>
    ${summary||pattern?`<div class="gapReading">${sensitivity?`<div>${summary}<p class="filterReading">${sensitivity}</p></div>`:summary}${pattern}</div>`:''}
    <p class="fine">${comparable<4?'Para comparar hacen falta al menos 20 certificados de cada periodo. ':''}El peso de cada municipio cambia de una zona a otra. Con esta comparación no podemos separar el efecto del clima.</p>`;
  $('t1').innerHTML=grid(['Grupo','F/G','Cobertura',(energy?'Energía primaria':'Emisiones')+' · '+unit,'Retirados por referencia'],rows,'H1 · '+labelIndicator());
}
const palette=['#a2dce7','#56b7cf','#1487ab','#135587','#132f59'];
const reference=(component,i)=>(component==='fachada'?[.49,.41]:[2.1,1.8])[i<4?0:1];
const signed=v=>(v>0?'+':'')+fmt(v,2);
function compareComponents(c,tracked){
  // En la vista comarcal de ventanas, el ejemplo de partida es el del vídeo.
  const i=tracked??(state.component==='ventanas' && c===data.cortes['total/todos/0']?6:null);
  const box=$('componentPair'),group=c.grupos[i];
  if(!group || group.fachada.rho==null || group.ventanas.rho==null){
    box.replaceChildren();
    box.hidden=true;
    return;
  }
  const row=(key,name)=>{
    const r=group[key];
    return `<tr><th scope="row">${name}</th><td>${fmt(r.n)}</td><td>${fmt(r.rho,3)}</td><td>${signed(r.brecha_mediana)}</td></tr>`;
  };
  box.innerHTML=`<div><h3 id="pairTitle">${title(i)} · ${years[i%2]}</h3>
    <p>La correlación (ρ) describe la relación con la demanda. La brecha compara la transmitancia con la referencia HE1 del Código Técnico para cada componente.</p></div>
    <table aria-labelledby="pairTitle"><thead><tr><th scope="col">Componente</th><th scope="col">Pares</th>
      <th scope="col" aria-label="Correlación de Spearman">ρ</th><th scope="col">Brecha mediana <span>W/(m²·K)</span></th></tr></thead>
      <tbody>${row('fachada','Fachada')}${row('ventanas','Ventanas')}</tbody></table>`;
  box.hidden=false;
}
function interval([a,b,n],ref,total){
  const lo=a/4, hi=(a+1)/4;
  // Una celda que cruza la línea puede contener pares a ambos lados.
  const side=hi<=ref?'Por debajo de':lo>ref?'Por encima de':'Incluye la referencia';
  return {u:fmt(lo,2)+' a <'+fmt(hi,2),heat:b*20+' a <'+(b+1)*20,
          side:side+' HE1 ('+fmt(ref,2)+')',pairs:fmt(n)+' de '+fmt(total)+' pares',
          share:fmt(100*n/total,2)+' %'};
}
function inspector(article,i,r,key){
  const button=article.querySelector('.inspectToggle');
  if(!button)return;
  const panel=article.querySelector('.inspector'),output=panel.querySelector('.cellData');
  const svg=article.querySelector('svg'),cells=svg.querySelectorAll('.bin');
  const name=title(i)+' · '+years[i%2],ref=reference(key,i);
  let current=0,pinned=false;
  const setLabel=expanded=>{
    const action=expanded?'Cerrar detalle':'Explorar celdas';
    button.setAttribute('aria-expanded',String(expanded));
    button.textContent=action;
    button.setAttribute('aria-label',action+' de '+key+' · '+name);
  };
  const show=(index,lock)=>{
    cells[current].classList.remove('inspected');
    current=(index+cells.length)%cells.length;
    const target=cells[current];
    target.classList.add('inspected');
    const v=interval(r.celdas[current],ref,r.n);
    pinned=lock;
    panel.hidden=false;
    panel.classList.toggle('preview',!lock);
    panel.querySelector('.steps').hidden=!lock;
    setLabel(lock);
    output.innerHTML=`<b>${name} · ${key}</b>
      <span>U · ${v.u} W/(m²·K)</span>
      <span>Demanda · ${v.heat} kWh/(m²·año)</span>
      <strong>${v.pairs} · ${v.share}</strong>
      <span>${v.side}</span>`;
    panel.querySelector('.position').textContent=`${current+1} / ${cells.length}`;
    if(!lock){
      // Anclar la vista previa fuera de la cuadrícula para poder pasar
      // directamente a cualquier otra celda sin que el panel la cubra.
      const rect=svg.getBoundingClientRect(),bar=$('active2').getBoundingClientRect();
      const upper=rect.top-panel.offsetHeight-5,lower=button.getBoundingClientRect().bottom+5;
      const topLimit=bar.top<=0 && bar.bottom>0?bar.bottom:0;
      const edge=upper>=topLimit?upper:lower+panel.offsetHeight<=innerHeight?lower:rect.bottom+4;
      panel.style.top=(edge-article.getBoundingClientRect().top-2)+'px';
    }else{
      panel.style.removeProperty('top');
      const box=panel.getBoundingClientRect();
      if(box.bottom>innerHeight || box.top<0)panel.scrollIntoView({block:'nearest'});
    }
  };
  const close=()=>{
    pinned=false;
    panel.hidden=true;
    cells[current].classList.remove('inspected');
    setLabel(false);
  };
  svg.onpointerover=e=>{
    const hit=e.target.closest('.bin');
    if(hit&&!pinned&&e.pointerType!=='touch'&&(panel.hidden || Number(hit.dataset.index)!==current)){
      show(Number(hit.dataset.index),false);
    }
  };
  article.onpointerleave=()=>{if(!pinned)close()};
  button.onfocus=button.onpointerenter=()=>{if(!pinned&&!panel.hidden)close()};
  svg.onclick=e=>{
    const hit=e.target.closest('.bin');
    if(hit){button.focus({preventScroll:true});show(Number(hit.dataset.index),true)}
  };
  button.onclick=()=>pinned?close():show(current,true);
  panel.querySelector('.previous').onclick=()=>show(current-1,true);
  panel.querySelector('.next').onclick=()=>show(current+1,true);
  article.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    // El puntero puede mostrar una vista previa sin activar el teclado.
    if(!pinned && (e.key!=='Escape' || panel.hidden))return;
    const dest={ArrowLeft:current-1,ArrowDown:current-1,ArrowRight:current+1,ArrowUp:current+1,
                Home:0,End:cells.length-1};
    if(e.key==='Escape'){
      e.preventDefault();close();button.focus({preventScroll:true});
    }else if(Object.hasOwn(dest,e.key)){
      e.preventDefault();show(dest[e.key],true);
    }
  };
}
// Una vista previa abierta con el puntero también se puede descartar sin moverlo.
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  $('tip').hidden=true;
  document.querySelectorAll('.inspector.preview:not([hidden])').forEach(el=>{
    el.closest('article').onpointerleave();
  });
});
function compareZones(groups,key,initialCut=false){
  // Mantener constantes el componente, la tipología y la cohorte al comparar zonas.
  const pairs=[];
  for(let i=0;i<4;i++){
    const c2=groups[i][key],d2=groups[i+4][key];
    if(c2.rho!=null && d2.rho!=null)pairs.push({i,c2,d2});
  }
  if(!pairs.length)return '<p>Ningún grupo del mismo tipo de vivienda y periodo tiene una correlación calculable en las dos zonas.</p>';
  const cell=r=>`<td>${fmt(r.rho,3)} <span>(${fmt(r.n)})</span></td>`;
  const rows=pairs.map(({i,c2,d2})=>`<tr><th scope="row">${i<2?'Unifamiliares':'Pisos'} <span>${years[i%2].toLowerCase()}</span></th>${cell(c2)}${cell(d2)}</tr>`).join('');
  const flats=pairs.filter(p=>p.i>=2);
  let reading='';
  if(flats.length===2){
    const directions=flats.map(({c2,d2})=>Math.sign(d2.rho-c2.rho));
    if(directions[0]*directions[1]===-1){
      const higher=directions.map(d=>d>0?'D2':'C2');
      reading=`<p>En los pisos construidos hasta 1979, ρ es mayor en ${higher[0]}. En los de 1980-2006 es mayor en ${higher[1]}.</p>`;
    }
  }
  if(key==='fachada' && groups===data.cortes['total/alquiler/0'].grupos){
    const all=data.cortes['total/todos/0'].grupos;
    const previous=i=>`${fmt(all[i].fachada.rho,3)} (${fmt(all[i].fachada.n)} pares)`;
    reading=`<p><strong>Pisos hasta 1979.</strong> Con todos los motivos, ρ era de ${previous(2)} en C2 y de ${previous(6)} en D2. Al filtrar por alquiler, la asociación es algo mayor en C2.</p>
      <p class="fine">En las unifamiliares de D2 solo quedan ${groups[4].fachada.n} y ${groups[5].fachada.n} pares. Ningún periodo alcanza los 50 necesarios para calcular ρ.</p>`;
  }
  return `<div class="zoneReading">
    <table class="zoneTable"><caption>${key==='fachada'?'Fachada':'Ventanas'} · Correlación de Spearman (pares válidos)</caption>
    <thead><tr><th scope="col">Vivienda y periodo</th><th scope="col">C2</th><th scope="col">D2</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <div>${reading}
      ${initialCut?'<p>En los pisos de D2, la correlación es mayor para fachadas que para ventanas en ambos periodos. En las unifamiliares de C2 ocurre lo contrario.</p>':''}
      <p class="fine">Solo aparecen los grupos con datos suficientes para calcular ρ en ambas zonas. Las diferencias no demuestran que el clima sea la causa.</p>
    </div></div>`;
}
function h2(c){
  const key=state.component;
  const total=c.grupos.reduce((s,g)=>s+g[key].n,0);
  $('h2n').textContent=fmt(total)+' pares de '+key;
  $('legend2').innerHTML='<b>Pares por celda · las celdas más grandes y oscuras reúnen más pares</b><div class="key">'+['1','2-4','5-9','10-19','20 o más'].map((l,i)=>`<span><i style="width:${9+i*2}px;height:${9+i*2}px;background:${palette[i]}"></i>${l}</span>`).join('')+'</div><div class="fine">El mismo recuento puede representar porcentajes distintos. Fíjate en el total de pares de cada grupo.</div>';
  const rows=[], rs=[], cells=[];
  const unfiltered=state.unica?get(state.area,false).grupos:null;
  let overflow=0;
  $('h2').innerHTML=c.grupos.map((g,i)=>{
    const r=g[key],ref=reference(key,i);
    const name=title(i)+' · '+years[i%2];
    const rho=r.rho==null?(r.n<50?'ρ sin base suficiente':'ρ sin variación'):'ρ = '+fmt(r.rho,3);
    if(r.rho!=null)rs.push({name,v:r.rho,n:r.n});
    const med=r.n>=20?fmt(r.u_mediana,2):'Sin base',gap=r.n>=20?signed(r.brecha_mediana):'Sin base';
    const above=r.n>=20?fmt(r.porcentaje_sobre_he1,1)+' %':'Sin base';
    const fraction=r.n>=20?`(${fmt(r.sobre_he1)}/${fmt(r.n)})`:'';
    rows.push([name,fmt(r.n),rho,fmt(ref,2),med,gap,above+' '+fraction,statusText(r.n)]);
    if(unfiltered)rows.at(-1).push(fmt(unfiltered[i][key].n-r.n));
    const x=38+ref*40;
    const extra=r.celdas.some(([a])=>a>=24);
    const field=r.celdas.map(([a,b,n],j)=>{
      const v=interval([a,b,n],ref,r.n);
      cells.push([name,v.u,v.heat,v.pairs,v.share,v.side]);
      const band=[2,5,10,20].filter(t=>n>=t).length, inset=(4-band)*.55;
      if(a>=24)overflow+=n;
      const left=a<24?38+a*10:290;
      return `<g class="bin" data-index="${j}" transform="translate(${left} ${209-b*9})">
        <rect class="hit" width="10" height="9" fill="transparent"/>
        <rect class="cell" stroke="#255263" stroke-width=".6" x="${inset}" y="${inset}" width="${9.7-2*inset}" height="${8.7-2*inset}" fill="${palette[band]}"/>
      </g>`;
    }).join('');
    return `<article><h3>${title(i)}</h3><b>${years[i%2]}</b><div class="toolbar"><span>${count(r)}</span><b class="rho">${rho}</b></div>${badge(r.n)}
    ${r.n<20?`<div class="blank ${r.n?'hatch':''}">${statusText(r.n)} · ${count(r)}</div>`:
    `<svg viewBox="-24 0 334 270" role="img" aria-label="${name}. ${count(r)}. ${rho}. Transmitancia en W/(m²·K) y demanda de calefacción en kWh/(m²·año). Referencia HE1 ${fmt(ref,2)}. Consulta el detalle con Explorar celdas o en la tabla.">
    <g class="plotLabels" text-anchor="middle" fill="currentColor">
      <text transform="translate(-3 129) rotate(-90)">Demanda (kWh/(m²·año))</text>
      <text x="158" y="262">Transmitancia (W/(m²·K))</text>
    </g>
    <rect pointer-events="none" x="38" y="38" width="240" height="180" fill="#f3f7f9"/>
    ${[0,100,200,300,400].map(v=>`<path d="M38 ${218-v*.45}h240" stroke="#c7d6de"/><text x="33" y="${222-v*.45}" text-anchor="end">${v}</text>`).join('')}
    ${[0,1,2,3,4,5,6].map(v=>`<text x="${38+40*v}" y="238" text-anchor="middle">${v}</text>`).join('')}
    ${extra?`<g class="overflow"><rect x="288" y="38" width="14" height="180" fill="#fff0ce" stroke="#995300" stroke-dasharray="3 3"/><text x="295" y="23" text-anchor="middle" fill="#813400" font-weight="700">≥6</text></g>`:''}
    ${field}<path d="M${x} 29V218" stroke="white" stroke-width="4" pointer-events="none"/><path d="M${x} 29V218" stroke="#a13212" stroke-dasharray="5 3" stroke-width="2.5" pointer-events="none"/>
    <text x="${x-5}" y="22" fill="#902700" font-weight="700">HE1 · ${fmt(ref,2)}</text></svg>
    <div class="metrics" aria-describedby="he1Note">
      <div>Mediana U <b>${med}</b> · Brecha <b>${gap}</b></div>
      <div><b>${above}</b> sobre HE1 ${fraction}</div>
    </div>
    <button class="inspectToggle" aria-expanded="false" aria-controls="detail${i}" aria-describedby="inspectHelp" aria-label="Explorar celdas de ${key} · ${name}">Explorar celdas</button>
    <div class="inspector" id="detail${i}" hidden>
      <div class="cellData" aria-live="polite" aria-atomic="true"></div>
      <div class="steps"><button class="previous" aria-label="Celda anterior">←</button><span class="position"></span><button class="next" aria-label="Celda siguiente">→</button></div>
    </div>`}</article>`;
  }).join('');
  $('overflowNote').hidden=overflow===0;
  $('overflowNote').textContent=overflow?`La columna separada ≥6 recoge ${fmt(overflow)} de ${fmt(total)} pares en el intervalo de 6 a menos de 6,25 W/(m²·K). Ese intervalo forma parte de los cálculos.`:'';
  $('inspectHelp').hidden=!cells.length;
  $('h2').querySelectorAll('article').forEach((el,i)=>inspector(el,i,c.grupos[i][key],key));
  rs.sort((a,b)=>a.v-b.v);
  const describe=o=>`${fmt(o.v,3)} en ${o.name} (n = ${fmt(o.n)})`;
  const positives=rs.filter(o=>o.v>0).length;
  const heading=!rs.length?'Ningún grupo permite estimar la correlación':
    rs.length===1?'Solo un grupo permite estimar la correlación':
    !positives?'Ninguna de las correlaciones disponibles es positiva':
    positives===rs.length?`Asociación positiva en los ${rs.length} grupos evaluables`:
    `Asociación positiva en ${positives} de ${rs.length} grupos evaluables`;
  $('read2').innerHTML=`<h3>${heading}</h3>
    <p>${rs.length>1?`Para ${key}, ρ va de ${describe(rs[0])} a ${describe(rs.at(-1))}.`:rs.length?'Para '+key+', ρ es '+describe(rs[0])+'.':'Prueba a ampliar el territorio o a retirar filtros.'}</p>
    ${rs.length?compareZones(c.grupos,key,c===data.cortes['total/todos/0']):''}`;
  $('t2').innerHTML=grid(['Grupo','Pares','Spearman','HE1','Mediana U','Brecha mediana','U > HE1','Cobertura',...(unfiltered?['Pares retirados por referencia']:[])],rows,
    'H2 · '+key+' · U, HE1 y brecha en W/(m²·K). Comparación descriptiva, sin evaluar el cumplimiento normativo.')+
    (cells.length?`<details><summary>Intervalos de U y demanda con observaciones</summary><p>Se incluye el límite inferior y se excluye el superior. Las celdas vacías representan cero pares en los grupos dibujados. Si el intervalo incluye HE1, la celda por sí sola no indica cuántos pares quedan a cada lado.</p></details>`:'');
  // Evitar construir cientos de filas en cada cambio de filtro si la tabla está cerrada.
  const details=$('t2').querySelector('details');
  if(details)details.ontoggle=()=>{
    if(details.open&&!details.querySelector('table')){
      details.insertAdjacentHTML('beforeend',grid(['Grupo','U · W/(m²·K)','Demanda · kWh/(m²·año)','Pares / base','% del grupo','Posición del intervalo'],cells,'Recuentos por intervalo · '+key));
    }
  };
}
Promise.all(['registro.json','girones_municipios.geojson'].map(async file=>{
  // La copia de revisión sin servidor incluye los mismos agregados en el HTML.
  const embedded=$(file);
  if(embedded?.type==='application/json')return JSON.parse(embedded.textContent);
  const response=await fetch('data/'+file);
  if(!response.ok) throw Error(file);
  return response.json();
})).then(values=>{[data,geo]=values;setup()}).catch(err=>{
  $('error').textContent='No se han podido leer los datos. Abre la página mediante el servidor local indicado en el README o vuelve a cargarla.';
  console.error(err);
});
