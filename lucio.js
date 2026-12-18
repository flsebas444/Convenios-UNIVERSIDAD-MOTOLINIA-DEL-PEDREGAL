/* LUCIO AI — UMP. Consulta local, no modifica convenios ni formularios. */
(() => {
  'use strict';
  const init = () => {
    if (document.getElementById('lucio-ai')) return;
    const main = document.querySelector('.contenido-principal');
    if (!main) return;
    const PHOTO = './img/Lucio/Lucio%20Bot.png';
    const KEY = 'ump-lucio-config-v1';
    const defaults = {enabled:true, context:true, animation:true, alerts:true, demos:false};
    let cfg = {...defaults};
    try { cfg = {...cfg,...JSON.parse(localStorage.getItem(KEY)||'{}')}; } catch (_) {}
    const save = () => {try {localStorage.setItem(KEY,JSON.stringify(cfg));}catch(_){}};
    const el = (tag, cls, text) => {const node=document.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;};
    const btn = (label, action, cls='lu-btn') => {const b=el('button',cls,label);b.type='button';b.addEventListener('click',action);return b;};
    const photo = () => {const i=el('img');i.src=PHOTO;i.alt='Lucio, mascota de la UMP';i.addEventListener('error',()=>{i.hidden=true;});return i;};
    const norm = s => String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    const records = () => typeof convenios!=='undefined' && Array.isArray(convenios) ? convenios.filter(c=>cfg.demos||!c.demostracion||c.registroLocal===true) : [];
    const ready = () => typeof datosCargados==='undefined' || datosCargados;
    const state = c => typeof obtenerEstado==='function'?obtenerEstado(c):'sin-vigencia';
    const stateName = c => ({vigente:'Vigente','por-vencer':'Por vencer',vencido:'Vencido',pendiente:'Pendiente',indefinido:'Indefinido','sin-vigencia':'Sin vigencia'})[state(c)]||state(c);
    const cat = c => typeof nombreCategoria==='function'?nombreCategoria(c.categoria):c.categoria;
    const place = c => typeof nombreUbicacion==='function'?nombreUbicacion(c.ubicacion||c.alcaldia):c.ubicacion||c.alcaldia;
    const end = c => typeof fechaVencimiento==='function'?fechaVencimiento(c):c.fechaFin||'Sin fecha';
    const due = () => records().filter(c=>['vencido','por-vencer'].includes(state(c))).sort((a,b)=>String(a.fechaFin||'').localeCompare(String(b.fechaFin||'')));
    const section = () => document.querySelector('.seccion.activo:not([hidden])');
    const go = id => {if(typeof cambiarSeccion==='function'&&document.getElementById(id)){cambiarSeccion(id);close();}};
    const inspect = id => {if(typeof abrirDetalle==='function'){abrirDetalle(id);close();}};
    const root=el('aside');root.id='lucio-ai';root.setAttribute('aria-label','Asistente Lucio AI');
    const panel=el('div','lu-panel');panel.id='lucio-panel';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Lucio AI');
    const launch=btn('',()=>{if(!cfg.enabled){cfg.enabled=true;save();apply();}panel.hidden?open():close();},'lu-launch');
    launch.setAttribute('aria-label','Abrir Lucio AI');launch.setAttribute('aria-controls',panel.id);launch.setAttribute('aria-expanded','false');
    const badge=el('span','lu-badge');badge.hidden=true;launch.append(photo(),badge,el('span','lu-restore','Activar Lucio'));
    const head=el('header','lu-head'), identity=el('div','lu-copy');identity.append(el('strong','','LUCIO AI'),el('small','','Asistente de Vinculación Institucional'));head.append(photo(),identity,btn('×',()=>close(),'lu-icon'));head.lastChild.setAttribute('aria-label','Cerrar asistente');
    const tabs=el('nav','lu-tabs'), body=el('div','lu-body');
    const home=el('div'), settings=el('div','lu-settings');settings.hidden=true;
    const intro=el('div','lu-intro'), actions=el('div','lu-actions'), form=el('form','lu-form'), input=el('input'), result=el('div','lu-results');
    input.type='search';input.placeholder='Ej. SEP, convenios vencidos…';input.setAttribute('aria-label','Consultar convenios');input.maxLength=180;
    const send=el('button','lu-btn lu-primary','Buscar');send.type='submit';form.append(input,send);form.addEventListener('submit',e=>{e.preventDefault();query(input.value);});
    result.setAttribute('role','status');result.setAttribute('aria-live','polite');
    home.append(intro,actions,form,result);
    const tHome=btn('Asistente',()=>tab(false)),tSettings=btn('Configuración',()=>tab(true));tabs.append(tHome,tSettings);
    body.append(home,settings);panel.append(head,tabs,body,el('div','lu-note','Consulta local · No modifica registros · Humanamente Motolinía'));
    root.append(panel,launch);document.body.append(root);
    const context=el('aside');context.id='lucio-contexto';const copy=el('div','lu-copy'), cTitle=el('strong','','Lucio AI'), cText=el('p');
    copy.append(cTitle,cText);context.append(photo(),copy,btn('Consultar a Lucio',open));main.insertBefore(context,main.firstChild);
    const messages={
      inicio:'¡Bienvenido! Consulta tus pendientes y encuentra los convenios que necesitan seguimiento.',
      dashboard:'Explora las categorías de convenios. Puedo buscar instituciones, beneficios y vigencias.',
      ubicacion:'Selecciona una ubicación o pregúntame por una alcaldía.',
      'ubicaciones-general':'Busca instituciones por alcaldía o entidad federativa.',
      'ubicaciones-resultados':'Consulta los convenios de esta ubicación o busca una institución.',
      convenios:'Consulta una ficha o encuentra convenios por nombre, categoría y ubicación.',
      registro:'Captura tu convenio a tu ritmo. Puedo revisar los campos obligatorios visibles, sin escribir ni cambiar tus datos.',
      'ficha-prepa':'Revisa los datos de la preparatoria, actividades y documentación.',
      consulta:'Busca por institución, categoría, alcaldía o estatus.',
      reportes:'Consulta el panorama de vigencias y abre las herramientas de reportes del portal.',
      catalogos:'Encuentra instituciones y las categorías de convenio que tienen registradas.',
      documentos:'Localiza expedientes y detecta convenios sin PDF registrado.',
      contacto:'Consulta los contactos institucionales disponibles en las fichas.',
      'beneficios-tipos':'Explora los beneficios de la comunidad UMP.',
      'beneficios-listado':'Busca establecimientos y consulta sus beneficios registrados.'
    };
    function message(){const id=section()?.id;return messages[id]||(id?.startsWith('detalle-')?'Consulta la ficha institucional y sus documentos.':'Puedo ayudarte a consultar los convenios institucionales.');}
    function refresh(){const n=due().length;badge.textContent=n>99?'99+':n;badge.hidden=!cfg.enabled||!cfg.alerts||!ready()||!n;const msg=message();cText.textContent=msg+(cfg.alerts&&ready()&&n?' Hay '+n+' convenio(s) vencidos o por vencer.':'');intro.textContent=msg;context.hidden=!cfg.enabled||!cfg.context;context.classList.toggle('lu-animated',cfg.animation);root.classList.toggle('lu-still',!cfg.animation);}
    function apply(){settings.querySelectorAll('input').forEach((check,i)=>check.checked=!!cfg[pref[i][0]]);root.classList.toggle('lu-off',!cfg.enabled);if(!cfg.enabled)close();refresh();}
    function open(){if(!cfg.enabled)return;panel.hidden=false;launch.setAttribute('aria-expanded','true');launch.setAttribute('aria-label','Cerrar Lucio AI');refresh();tab(false);}
    function close(){panel.hidden=true;launch.setAttribute('aria-expanded','false');launch.setAttribute('aria-label',cfg.enabled?'Abrir Lucio AI':'Activar Lucio AI');}
    function tab(which){home.hidden=which;settings.hidden=!which;tHome.setAttribute('aria-pressed',String(!which));tSettings.setAttribute('aria-pressed',String(which));}
    const pref=[['enabled','Mostrar a Lucio (deja un acceso para reactivarlo)'],['context','Mostrar orientación en cada sección'],['animation','Animaciones de la mascota'],['alerts','Avisos de vencimiento'],['demos','Incluir también ejemplos ficticios']];
    for(const [k,label] of pref){const l=el('label'), check=el('input');check.type='checkbox';check.checked=!!cfg[k];check.addEventListener('change',()=>{cfg[k]=check.checked;save();apply();result.replaceChildren();});l.append(check,document.createTextNode(label));settings.append(l);}
    function tell(text){result.replaceChildren(el('p','',text));}
    function contact(c){const x=c.contacto||{}, sub=c.gubernamental||c.empresarial||c.academico||c.intercambio||{};const people=[x,sub.responsable,sub.seguimiento,c.prepa?.director,c.prepa?.orientador].filter(Boolean);return [...new Set(people.map(p=>[p.nombre,p.correo,p.telefono].filter(Boolean).join(' · ')).filter(Boolean))].join(' / ');}
    function list(title,items,mode=''){if(!ready()){tell('El catálogo aún se está cargando. Intenta nuevamente.');return;}tell(title+': '+items.length+' registro(s).');for(const c of items.slice(0,12)){const card=el('article','lu-result');card.append(el('strong','',c.institucion||'Institución'),el('small','',[cat(c),place(c),stateName(c),'Vence: '+end(c),c.demostracion?'Demostración':''].filter(Boolean).join(' · ')));if(mode==='contact')card.append(el('p','',contact(c)||'Sin contacto registrado.'));if(mode==='audit')card.append(el('p','','Sin registrar: '+missing(c).join(', ')));card.append(btn('Consultar ficha',()=>inspect(c.id)));result.append(card);}if(items.length>12)result.append(el('small','','Se muestran los primeros 12. Especifica tu búsqueda para acotarla.'));root.dataset.motion='success';setTimeout(()=>delete root.dataset.motion,650);}
    function missing(c){const a=[];if(!c.logo)a.push('logo');if(!(c.documentos||[]).length)a.push('PDF');if(!contact(c))a.push('contacto');if(!c.fechaFin&&!c.vigenciaIndefinida)a.push('vencimiento');return a;}
    function summary(){if(!ready())return tell('El catálogo aún se está cargando.');const r=records(), counts={};for(const c of r)counts[stateName(c)]=(counts[stateName(c)]||0)+1;tell('Total: '+r.length+' convenios. '+Object.entries(counts).map(([s,n])=>s+': '+n).join(' · ')+'. Incluye registros locales de prueba, identificados como demostración.');result.append(btn('Abrir reportes',()=>go('reportes')));}
    function review(){const s=section();if(!s||!['registro','ficha-prepa'].includes(s.id))return tell('Abre una ficha de registro para revisar sus campos visibles.');const forms=[...s.querySelectorAll('form')];const fields=forms.flatMap(f=>[...f.elements]).filter(x=>x.required&&!x.disabled&&x.getClientRects().length&&x.willValidate);const pending=fields.filter(x=>!x.validity.valid).map(x=>x.labels?.[0]?.textContent.trim()||x.getAttribute('aria-label')||x.name);tell(pending.length?'Campos obligatorios visibles por revisar: '+[...new Set(pending)].join(', ')+'.':fields.length?'No detecté campos obligatorios visibles pendientes. Revisa también PDF, logo y datos opcionales.':'Primero selecciona una categoría o abre una ficha editable.');}
    function query(raw){const q=norm(raw);if(!q)return tell('Escribe una institución, categoría, alcaldía o estatus.');if(!ready())return tell('El catálogo aún se está cargando.');const r=records();if(/^(resumen|estadisticas|reporte|reportes)$/.test(q))return summary();if(/^(ayuda|que puedes hacer)$/.test(q))return tell('Busca por institución, categoría, ubicación o estatus. Usa los accesos rápidos para revisar documentos, contactos y reportes.');if(/^(revisar registro|revisar ficha)$/.test(q))return review();let mode=/\b(contactos?|correo|telefono)\b/.test(q)?'contact':/\b(auditoria|incompletos?|sin pdf|sin logo)\b/.test(q)?'audit':'';let filter=/por vencer|proximos? a vencer/.test(q)?'por-vencer':/\bvencidos?\b/.test(q)?'vencido':/\bvigentes?\b/.test(q)?'vigente':/\bpendientes?\b/.test(q)?'pendiente':'';const tokens=q.replace(/por vencer|proximos? a vencer|sin pdf|sin logo/g,' ').split(/\s+/).filter(w=>!['buscar','busca','consultar','consulta','convenio','convenios','institucion','instituciones','de','del','en','la','el','los','las','con','vencido','vencidos','vigente','vigentes','pendiente','pendientes','contacto','contactos','correo','telefono','auditoria','incompleto','incompletos'].includes(w));let hits=r.filter(c=>{const h=norm([c.institucion,c.siglas,cat(c),place(c),c.titulo,c.descripcion].join(' '));return tokens.every(w=>h.includes(w))&&(!filter||(filter==='vigente'?['vigente','por-vencer','indefinido'].includes(state(c)):state(c)===filter))&&(!mode||mode!=='audit'||missing(c).length)&&(!q.includes('sin pdf')||!(c.documentos||[]).length)&&(!q.includes('sin logo')||!c.logo);});list('Resultados',hits,mode);}
    for(const [label,fn] of [['Vencimientos',()=>list('Vencidos o por vencer',due())],['Resumen ejecutivo',summary],['Expedientes incompletos',()=>list('Expedientes por revisar',records().filter(c=>missing(c).length),'audit')],['Contactos',()=>{input.focus();tell('Escribe, por ejemplo: contacto SEP o contacto UPN.');}],['Revisar registro',review],['Abrir reportes',()=>go('reportes')]])actions.append(btn(label,fn));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();launch.focus();}});
    // Solo observa la navegación del portal; no reemplaza sus funciones.
    const observer=new MutationObserver(refresh);for(const s of document.querySelectorAll('.seccion'))observer.observe(s,{attributes:true,attributeFilter:['class','hidden']});
    setInterval(refresh,15000);apply();tab(false);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();