import './workspace/models.test.mjs';
import test from 'node:test';
import { admins,origins,initialRule,initialRoster,members,mayReadChat,planRoster,roleOf,branchHits,
  changeOffice,selectedPeople,isCurrent,initialSubscriptions,routeChange,recheckChannels,mergedRights,
  pageDefault,applyMarked,hasColumnAccess,pageSources } from './workspace/membership.ts';
import assert from 'node:assert/strict';
import { grants, visibleRange, initialSession, updateTicket } from './previewLogic.ts';
import {checkTeams, grantsForMember, compareRoster, saveDraft, publishDraft, recordAttempt} from './workScenarios.ts';
import { sources } from './evidence.js';
import { experience, skillItems, relatedWork, publication } from './content.js';
import { startingChapters, chapterFor, chapters, chaptersFor, firstChapter, relatedChapters } from './chapters.js';
import { matchLayout, pageRights, missingActions, groupActions, channels, onMoveIn, applyStatusReply, resolveDraft } from './scenarios.js';
import translations from './english.js';
import { hashFor, readRoute } from './navigation.js';

test('The paper links to the publisher and retains both bylines and the full title', () => {
  assert.equal(publication.year, 2026);
  assert.equal(publication.url, 'https://resources.today/05INOR126.html');
  assert.equal(publication.pdf, 'https://resources.today/PDF/05INOR126.pdf');
  assert.match(publication.topic, /5G/);
  assert.match(translations[publication.topic], /5G/);
  assert.match(publication.authors, /Родыгин.*Шульженко/);
  assert.match(translations[publication.authors], /Rodygin.*Shulzhenko/);
  assert.match(publication.title, /системного анализа.*трафика.*нестационарных нагрузок/);
  assert.match(translations[publication.title], /systems analysis.*traffic.*non-stationary loads/);
});

test('The same three MTS modules are attributed to independent work in both languages', () => {
  const solo = experience.filter(job => job.solo);
  assert.deepEqual(solo.map(job => job.id).sort(), ['access', 'messenger', 'notifications']);
  for (const job of solo) {
    for (const copy of [job.compact, job.detail]) {
      assert.match(copy, /самостоятельно/i);
      assert.match(translations[copy], /independently|on my own/i);
    }
    const descriptions = [
      ...job.contributions.map(item => item.text),
      ...chapters[job.id].flatMap(chapter => [...chapter.body, chapter.note]),
    ];
    for (const line of descriptions.filter(Boolean)) {
      assert.ok(translations[line], line);
      assert.doesNotMatch(line, /реализовала команда|команда реализовала|моя часть работы/i);
      assert.doesNotMatch(translations[line], /the team implemented|my part was/i);
    }
  }
});

test('Leaving the duty group revokes its chat, while another group still grants access to the page', () => {
  const before=initialRoster();
  const {next}=planRoster(before,initialRule);
  assert.deepEqual(pageSources(before,3),[true,true,false]);
  assert.equal(mayReadChat(before,3),true);
  assert.deepEqual(pageSources(next,3),[false,true,false]);
  assert.equal(mayReadChat(next,3),false);
  assert.deepEqual(pageSources(next,2),[true,true,true]);
  assert.deepEqual(pageSources(next,4),[false,false,false]);
  assert.deepEqual(pageSources(next,9),[false,false,false]);
  assert.equal(mayReadChat(next,9),false);
});

test('A selected project survives a reload in either view without changing existing detail URLs', () => {
  for (const {id} of chapters.projects) for (const code of [false,true]) {
    const page={section:'about',topic:1,project:id,code};
    const base=code?'#about/1/code':'#about/1';
    const hash=hashFor(page);
    assert.equal(hash,base+'/'+id);
    assert.equal(readRoute({},hash).project,id);
    assert.equal(readRoute({},hash).code,code);
    const detail=hashFor({...page,detail:id});
    assert.equal(detail,base+'/detail/'+id);
    assert.equal(readRoute({},detail).detail,id);
  }
  assert.equal(hashFor(readRoute({},'#about/1/missing')), '#about/1');
  assert.equal(hashFor(readRoute({},'#about/1/code/missing')), '#about/1/code');
});

test('Draft suggestions never replace a user edit made after the request', () => {
  const draft='At 15:30', reply='15:30 works for me.';
  assert.deepEqual(resolveDraft(draft,draft,reply),{input:reply,preview:''});
  for (const edited of [draft+' 👋', '', '14:00']) {
    assert.deepEqual(resolveDraft(draft,edited,reply),{input:edited,preview:reply});
  }
});

test('Every project has a distinct use and technical issue in both languages', () => {
  const projects=chapters.projects;
  assert.equal(new Set(projects.map(p=>p.id)).size,7);
  for (const key of ['purpose','summary','challenge','title','note']) {
    assert.equal(new Set(projects.map(p=>p[key])).size,projects.length);
  }
  for (const p of projects) {
    assert.notEqual(p.purpose,p.title);
    for (const text of [p.purpose,p.summary,p.challenge,p.implementation,p.title,...p.body,p.note,p.action]) {
      assert.ok(text && translations[text],p.id+' · '+text);
      assert.doesNotMatch(translations[text],/[а-яё]/i);
    }
    if (p.id==='edge-switch') {
      assert.equal(p.repo,undefined);
      assert.equal(sources[p.id],undefined);
    } else {
      assert.ok(sources[p.id]?.length >= 2,p.id);
      assert.ok(sources[p.id].some(link=>link.url.includes('#L')),p.id);
    }
  }
});

test('Project sites stay separate from source links and share their study entries', () => {
  const sites = {
    mayak:'https://cj-isus.github.io/mayak-android/app/',
    prompter:'https://cj-isus.github.io/ayugram-sufler/',
    audiosynchronizer:'https://cj-isus.github.io/audio_sync/',
    avitolog:'https://cj-isus.github.io/avitolog/',
  };
  for (const {id,site,repo,school} of chapters.projects) {
    assert.equal(site,sites[id],id);
    if (!site) continue;
    assert.notEqual(site,repo);
    if (school) assert.equal(chapterFor({section:'education',detail:id}).site,site);
  }
  assert.equal(translations['Сайт проекта'],'Project site');
});

test('Experience summaries lead to the corresponding technical explanations', () => {
  const jobs = experience.filter(job => job.contributions);
  assert.equal(jobs.length, 5);
  for (const job of jobs) {
    assert.ok(job.name && job.intro && job.compact);
    assert.equal(job.contributions.length, 3);
    assert.doesNotMatch(job.name, /[?]/);
    const links = new Set();
    for (const {chapter,shot,title,text} of job.contributions) {
      assert.ok(title && text);
      if (!chapter) continue;
      assert.ok(!links.has(chapter), chapter);
      links.add(chapter);
      assert.ok(firstChapter(job.id,shot), job.id);
      const entry = chapterFor({section:'work',work:job.id,detail:chapter});
      assert.ok(entry?.body.length, chapter);
      assert.doesNotMatch(entry.title, /[?]/);
    }
  }
});

test('Publication checks the shared revision even after explicit confirmation', () => {
  assert.deepEqual(publishDraft(12,12,null), {version:13, conflict:false});
  const held = publishDraft(13,12,null);
  assert.deepEqual(held, {version:13, conflict:true});
  const changedAgain = publishDraft(14,12,held.version);
  assert.deepEqual(changedAgain, {version:14, conflict:true});
  assert.deepEqual(publishDraft(14,12,changedAgain.version), {version:15, conflict:false});
});

test('Direct and group grants remain independent at each level', () => {
  for (const direct of [true,false]) for (const editors of [true,false])
    for (const coordinators of [true,false]) for (const admin of [true,false]) {
      const grants = {direct, editors, coordinators, admin};
      const current = pageRights(grants);
      assert.equal(current.view, Object.values(grants).some(Boolean));
      assert.equal(current.requests, editors || admin);
      assert.equal(current.budget, admin);
      assert.equal(current.structure, admin);
      assert.equal(current.invite, coordinators || admin);
      assert.equal(current.suspend, admin);
      assert.equal(current.archive, false);
      assert.equal(current.remove, false);
      assert.ok(Object.values(pageRights({...grants,suspended:true})).every(x => x === false));
      assert.deepEqual(pageRights({...grants,suspended:false}), current);
    }
});

test('Delegating the administrator role needs all seven actions, regardless of deletion', () => {
  assert.equal(groupActions.length, 8);
  for (let mask = 0; mask < 256; mask++) {
    const enabled = groupActions.map((_,i) => Boolean(mask & (1 << i)));
    const missing = missingActions(enabled);
    assert.equal(missing.length === 0, (mask & 127) === 127);
    assert.ok(!missing.includes('Удалять группу'));
  }
});

test('Overlapping subscriptions coalesce by channel', () => {
  assert.deepEqual(channels(false,false), {sources:0,inbox:0,email:0,browser:0});
  assert.deepEqual(channels(true,false), {sources:1,inbox:1,email:1,browser:0});
  assert.deepEqual(channels(false,true), {sources:1,inbox:1,email:1,browser:1});
  assert.deepEqual(channels(true,true), {sources:2,inbox:1,email:1,browser:1});
});

test('The cheaper monthly offer can require more cash on move-in', () => {
  assert.equal(onMoveIn(52000,100,0), 104000);
  assert.equal(onMoveIn(52000,100,50), 130000);
  assert.equal(onMoveIn(52000,100,100), 156000);
  assert.equal(onMoveIn(60000,100,0), 120000);
  assert.equal(125000 - onMoveIn(48000,100,0), 29000);
});

test('A status reply only applies if no later event arrived', () => {
  const reply = {value:'stopped', revision:0};
  assert.equal(applyStatusReply({value:'loading',revision:0}, reply).value, 'stopped');
  const event = {value:'running', revision:1};
  assert.equal(applyStatusReply(event, reply), event);
});

test('Related chapters resolve, with only a fictional roster for confidential automation', () => {
  const ids = Object.values(chapters).flat().map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const [source, [work,shot,detail]] of Object.entries(relatedChapters)) {
    assert.ok(ids.includes(source));
    assert.ok(firstChapter(work,shot));
    assert.equal(chapterFor({ section:'work',work,detail })?.id,detail);
  }
  for (const {id,tools,confidential} of experience) {
    if (id==='automation') {
      assert.equal(confidential,true);
      assert.equal(firstChapter(id,0),'batch');
      assert.deepEqual(chapters[id].map(c=>c.id),['batch']);
      assert.match(chapters[id][0].note,/вымышлены/);
    } else if (confidential) {
      assert.equal(chapters[id],undefined);
      assert.equal(firstChapter(id,0),undefined);
    }
    for (const label of tools ?? []) assert.ok(skillItems.some(x => x.name === label));
  }
  assert.equal(chapterFor({section:'about', topic:0, detail:'avitolog'}),undefined);
  assert.equal(chapterFor({section:'work', work:'access', detail:'crm'}),undefined);
  assert.equal(chapterFor({section:'education', detail:'validator'}).label,'Python');
});


test('Old video links now open the same case as an interactive workflow', () => {
  for (const [work, steps] of Object.entries(startingChapters)) {
    for (let i=0;i<steps.length;i++) {
      const url = '#work/'+work+'/'+(i+1);
      const route = readRoute(startingChapters,url+'/video');
      assert.equal(hashFor(route),url);
      assert.ok(chapterFor({...route,detail:firstChapter(work,i)}));
      for (const {id} of chapters[work]){
        const deep=url+'/detail/'+id;
        assert.equal(hashFor(readRoute(startingChapters,deep)),deep);
      }
    }
  }
});

test('Two OR branches match one employee only once, while AND narrows the selection', () => {
  const people=selectedPeople(initialRule);
  assert.deepEqual(people.map(person=>person.id),[2,4,5,6]);
  assert.equal(people.flatMap(person=>branchHits(person,initialRule)).length,5);
  assert.deepEqual(selectedPeople({...initialRule,join:'all'}).map(x=>x.id),[6]);
  const moved=changeOffice(initialRule,'south');
  assert.equal(moved.department,'');
  assert.equal(moved.unit,initialRule.unit);
  assert.deepEqual(selectedPeople(moved).map(x=>x.id),[7]);
});

test('Review is a draft. The last update decides membership, administrator status and chat access', () => {
  const roster=initialRoster();
  const plan=planRoster(roster,initialRule);
  assert.deepEqual(members(roster),[0,1,2,3,6]);
  assert.deepEqual(plan.added,[4,5]);
  assert.deepEqual(plan.removed,[3]);
  assert.deepEqual(plan.gained,[5]);
  assert.equal(roleOf(plan.next,0),'owner');
  assert.equal(roleOf(plan.next,1),'admin');
  assert.equal(roleOf(plan.next,4),'pending');
  assert.equal(roleOf(plan.next,9),'absent');
  assert.equal(mayReadChat(roster,3),true);
  assert.equal(mayReadChat(plan.next,3),false);
  assert.equal(mayReadChat(plan.next,5),true);
  assert.equal(mayReadChat(plan.next,4),false);
  assert.equal(isCurrent(roster,plan),true);
  assert.equal(isCurrent(plan.next,plan),false);
  assert.ok(planRoster(plan.next,initialRule).unchanged);
  const off=planRoster(plan.next,{...initialRule,on:false});
  assert.deepEqual(members(off.next),[0,1,2]);
  assert.deepEqual(origins(off.next,2),['reserve']);
  assert.deepEqual(admins(off.next),[1]);
  assert.equal(mayReadChat(off.next,2),true);
});

test('A direct functional team, voluntary choices and a role change without a membership change', () => {
  const roster=initialRoster();
  const exact=planRoster(roster,{...initialRule,department:'',role:'exact'});
  assert.deepEqual(exact.next.pending,[4]);
  assert.deepEqual(exact.next.autoAdmins,[6]);
  const manual=planRoster(exact.next,{...exact.next.rule,role:'manual',chosen:[4,9]});
  assert.equal(manual.match,true);
  assert.deepEqual(manual.lost,[6]);
  assert.deepEqual(manual.next.autoAdmins,[]);
  assert.equal(routeChange(initialSubscriptions,manual,true),null);
});

test('A single membership change retains all reasons, one job per channel and no delivery after revocation', ()=>{
  const change=planRoster(initialRoster(),initialRule);
  const card=routeChange(initialSubscriptions,change,true);
  assert.deepEqual(card.reasons,['all','one']);
  assert.deepEqual(card.channels,['feed','mail','popup']);
  assert.equal(routeChange(initialSubscriptions,change,false),null);
  const reduced=routeChange(initialSubscriptions.map(s=>({...s,on:s.scope==='all'})),change,true);
  assert.deepEqual(reduced.channels,['feed','popup']);
  assert.deepEqual(recheckChannels(card,initialSubscriptions,false),[]);
  assert.deepEqual(recheckChannels(card,initialSubscriptions.map(s=>({...s,on:s.scope==='all'})),true),['feed','popup']);
  assert.deepEqual(recheckChannels(reduced,initialSubscriptions,true),['feed','popup']);
  assert.deepEqual(card.channels,['feed','mail','popup']);
});

test('Direct and group access combine. Suspensions and bulk changes preserve the other settings',()=>{
  const direct={...pageDefault,tables:false};
  const throughTeam={...pageDefault,suspended:true};
  const other={...pageDefault,layout:true,tables:false};
  const result=mergedRights([direct,throughTeam,other]);
  assert.equal(result.read,true);
  assert.equal(result.tables,false);
  assert.equal(result.layout,true);
  assert.equal(mergedRights([direct,other],true).read,false);
  assert.deepEqual(applyMarked([direct,other],{invite:true}),[{...direct,invite:true},{...other,invite:true}]);
  assert.equal(direct.invite,false);
  assert.deepEqual(hasColumnAccess(true,false,{read:true,edit:true,author:true}),{read:true,edit:false,author:true});
  assert.deepEqual(hasColumnAccess(true,true,{read:false,edit:true,author:true}),{read:false,edit:false,author:false});
});

test('Personal projects can be opened from their original addresses and found by name', () => {
  const personal = { section:'about', topic:1 };
  for (const [detail, patterns] of [
    ['prompter', [/Суфлёр/, /AyuGram/, /Python/, /аюграм/]],
    ['edge-switch', [/Edge Switch/, /C#/, /Control3/, /эдж свитч/]],
    ['avitolog', [/Авитолог/, /ВШЭ/]],
    ['audiosynchronizer', [/AudioSynchronizer/, /ВКР/, /Леонова/]],
  ]) {
    const entry = chapterFor({ ...personal, detail });
    assert.ok(entry?.summary && entry.tone);
    const searchable = [entry.name, entry.label, entry.terms, entry.course].join(' ');
    for (const pattern of patterns) assert.match(searchable, new RegExp(pattern.source, 'i'));
    assert.equal(chapterFor({ ...personal, topic:0, detail }), undefined);
    assert.equal(chapterFor({ section:'education', detail }), entry.school ? entry : undefined);
    assert.equal(chapterFor({ section:'work', work:'builder', detail }), undefined);
  }
  assert.equal(chapters.projects.filter(p => p.id === 'prompter').length,1);
  for (const tech of ['C#','Python']) {
    assert.equal(skillItems.filter(k => k.name === tech).length,1);
  }
});

test('Shared projects have a single definition and stay with the right degree', () => {
  const section = 'education';
  const study = detail => chaptersFor({ section, detail }).map(item => item.id);
  const hse = study('crm');
  assert.deepEqual(study('avitolog'), hse);
  assert.deepEqual(hse, ['crm','digital','validator','research','avitolog']);
  assert.deepEqual(study('audiosynchronizer'), ['audiosynchronizer']);
  for (const [detail,school] of [['avitolog','hse'], ['audiosynchronizer','leonov']]) {
    const item = chapterFor({section, detail});
    assert.equal(item.school,school);
    assert.equal(item,chapterFor({section:'about', topic:1, detail}));
    assert.equal(chapters.projects.filter(p => p.id === detail).length,1);
  }
});


test('Two grants change only their own field', () => {
  for (const comment of [false,true]) for (const status of [false,true])
    assert.deepEqual(grants(comment,status),{comment,status});
});

test('Pending response and replay cannot reopen the editor or alter a draft', () => {
  const change = {kind:'event',ticket:{revision:2, editable:false}};
  const draft = updateTicket(initialSession,{kind:'edit'});
  const locked = updateTicket(draft,change);
  const old = updateTicket(locked,{kind:'response',ticket:initialSession.ticket});
  assert.equal(old.response,'ignored');
  assert.equal(old.ticket.editable,false);
  assert.equal(old.draft,draft.draft);
  assert.equal(updateTicket(old,{kind:'edit'}),old);
  assert.deepEqual(updateTicket(old,change),{...old,repeats:1});
  assert.equal(updateTicket(old,{kind:'response',ticket:{revision:3,editable:true}}).response,'applied');
});

test('Search results keep full indices at both edges and around the selected row', () => {
  for (let top=0;top<=39840;top+=10) {
    const {start,end}=visibleRange(top,160,1000,40);
    assert.ok(start>=0 && start<=top/40 && end>= (top+160)/40 && end<=1000);
    assert.ok(end-start<=9);
  }
  assert.deepEqual(visibleRange(948*40,160,1000,40),{start:946,end:954});
});

test('Every skill shortcut resolves, project sources link to pinned public files', () => {
  for(const item of skillItems) for(const {id,example} of relatedWork(item.name))
    if(example) assert.ok(chapterFor({ section:'work',work:id,detail:example }));
  for (const [detail,links] of Object.entries(sources)) {
    assert.ok(chapterFor({section:'about',topic:1,detail}));
    for (const {url} of links) assert.match(url,/^https:\/\/github\.com\/cj-isus\/[\w-]+\/blob\/[0-9a-f]{40}\//);
  }
});
test('A transfer removes the role while a manual grant keeps the chat open', () => {
  for (let mask=0;mask<16;mask++) {
    const flags=[1,2,4,8].map(bit=>Boolean(mask & bit));
    const [dept,manual,editor,direct]=flags;
    assert.deepEqual(grantsForMember(flags),[dept,dept || manual,editor,dept || manual || editor || direct]);
  }
});

test('Directory failure leaves dependent choices pending until a complete check', () => {
  const values=['stage','sound'];
  const pending=checkTeams('south',values,false);
  assert.deepEqual(pending,{chosen:values,removed:[],pending:true});
  assert.deepEqual(checkTeams('south',pending.chosen,true),{chosen:['sound'],removed:['stage'],pending:false});
  assert.deepEqual(checkTeams('north',values,true).chosen,values);
});

test('A change of identity needs fresh approval even for a roster of the same size', () => {
  assert.deepEqual(compareRoster([0,1,2],[0,1,3]),{added:[3],removed:[2],match:false});
  assert.equal(compareRoster([0,1,2],[2,1,0]).match,true);
  assert.equal(compareRoster([],[]).match,true);
});

test('Stale writes leave the first saved title intact in either order', () => {
  for (const title of ['A','B']) {
    const {draft}=saveDraft({title:'Original',version:12},12,title);
    const stale=saveDraft(draft,12,'Other');
    assert.equal(stale.conflict,true);
    assert.deepEqual(stale.draft,{version:13,title});
  }
});

test('A retry, a conflicting key and an intentional second send are different', () => {
  const first={key:'A',text:'Hi'};
  const {rows}=recordAttempt([],first);
  assert.equal(recordAttempt(rows,first).status,'replayed');
  assert.equal(recordAttempt(rows,{...first,text:'Other'}).status,'conflict');
  assert.equal(rows.length,1);
  assert.equal(recordAttempt(rows,{...first,key:'B'}).rows.length,2);
});

test('Both active subscriptions survive a rollback or access change without delivery', () => {
  assert.deepEqual(channels(true,true,false),{sources:2,inbox:0,email:0,browser:0});
  assert.deepEqual(channels(true,true,true),{sources:2,inbox:1,email:1,browser:1});
});

test('Window profiles distinguish similar titles, never duplicate a match and respect the threshold',()=>{
  const docs={id:1,title:'Docs',app:'Browser',kind:'tab'};
  const preview={...docs,id:2,title:'Preview'};
  const slots=[docs,preview];
  assert.deepEqual(matchLayout(slots,[preview,docs]),[{id:1,score:180},{id:2,score:180}]);
  assert.deepEqual(matchLayout(slots,[docs]),[{id:1,score:180},null]);
  assert.deepEqual(matchLayout([preview],[{...preview,title:'Preview · dev'}]),[{id:2,score:125}]);
  assert.deepEqual(matchLayout([preview],[{...preview,title:'Prev',app:'Other',kind:'app'}]),[null]);
  assert.deepEqual(matchLayout([preview],[{...preview,title:'Unrelated',app:'Other'}]),[null]);
});

import { compareLaptops, budgets } from './buyer.ts';

test('Full personal project names are shared by the card deck, search and project tabs', () => {
  assert.deepEqual(chapters.projects.map(project=>project.label), [
    'Маяк 2.0','Суфлёр для AyuGram','Edge Switch','Менеджер позиций окон','AudioSynchronizer','Авитолог','Snowden System'
  ]);
  assert.deepEqual(chapters.projects.map(({label})=>translations[label] ?? label), [
    'Mayak 2.0','AyuGram Prompter','Edge Switch','Window Position Manager','AudioSynchronizer','Avitolog','Snowden System'
  ]);
  const prototype=skillItems.find(item=>item.name==='Веб-прототипы');
  assert.match(prototype.note,/Авитолога.*торгом/);
  assert.match(translations[prototype.note],/comparison and negotiation/);
  const mayak=chapters.projects.find(item=>item.id==='mayak');
  assert.match(mayak.purpose,/Ультразвуковой мессенджер/);
  assert.equal(translations[mayak.purpose],'Ultrasonic messenger');
  const buyer=chapterFor({section:'education',detail:'avitolog'});
  assert.equal(buyer,chapterFor({section:'about',topic:1,detail:'avitolog'}));
  assert.match(buyer.purpose,/покупателя/);
  assert.match(buyer.summary,/оценивает.*сравнивает.*торговаться/);
  assert.match(translations[buyer.summary],/evaluates.*compares.*negotiate/);
});
test('Avitolog only compares known terms and selects a confirmed offer',()=>{
  const listing=compareLaptops(0,40000,'confirmed');
  assert.equal(listing.winner,null);
  assert.equal(listing.shipping,null);
  assert.equal(listing.total,null);
  const known=compareLaptops(1,40000,'confirmed');
  assert.equal(known.total,43000);
  assert.equal(known.bid,null);
  assert.equal(known.winner,null);
  const agreed=compareLaptops(2,40000,'confirmed');
  assert.equal(agreed.bid,38000);
  assert.equal(agreed.counter,38500);
  assert.equal(agreed.finalB,39500);
  assert.equal(agreed.winner,'B');
  assert.equal(compareLaptops(2,39499,'confirmed').winner,null);
  assert.equal(compareLaptops(2,39500,'confirmed').winner,'B');
  assert.equal(compareLaptops(2,41000,'confirmed').winner,'B');
  assert.equal(compareLaptops(2,41000,'firm').winner,'C');
  assert.equal(compareLaptops(2,43000,'confirmed').winner,'C');
});
test('An answer can block a listing, and missing costs are never treated as zero',()=>{
  for(const reply of ['firm','silent','unknown','unconfirmed','conflict']){
    const q=compareLaptops(2,40000,reply);
    assert.equal(q.winner,null,reply);
    assert.equal(q.agreed,false,reply);
    if(reply==='conflict')assert.equal(q.bid,null);
    if(reply==='unconfirmed'){
      assert.equal(q.quote,39500);
      assert.equal(q.finalB,43000);
    }
    if(['silent','unknown'].includes(reply))assert.equal(q.finalB,null);
    for(const limit of budgets){
      for(const stage of [0,1,2]){
        const row=compareLaptops(stage,limit,reply);
        if(row.winner==='B')assert.ok(row.finalB!==null&&row.finalB<=limit&&!row.conflict);
        if(row.winner==='C')assert.ok(limit>=41000);
        if(!row.clarified)assert.equal(row.bid,null);
      }
    }
  }
});
