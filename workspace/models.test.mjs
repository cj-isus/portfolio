import test from 'node:test';
import assert from 'node:assert/strict';
import {initialRoster, members, roleOf, mayReadChat, isCurrent} from './membership.ts';
import * as group from './groupModel.ts';
import * as alerts from './delivery.ts';
import * as page from './studio.ts';
import * as messages from './conversation.ts';

const {createPolicy, condition, group:branch, evaluatePolicy, configurePerson, planPolicy} = group;
function branchPolicy() {
  const match = branch('any', condition('department', 'service'), condition('unit', 'desk'));
  return {...createPolicy('Support', branch('all', condition(), match)), role:'leaders'};
}

test('Branch scopes the whole nested OR. Matching twice still yields one person', () => {
  const policy = branchPolicy();
  const result = evaluatePolicy(policy);
  assert.deepEqual(result.list, [2,4,5,6]);
  assert.deepEqual(result.promoted, [5]);
  assert.deepEqual(result.waiting, [4]);
  const sub = policy.tree.items[1];
  const tree = group.replaceInTree(policy.tree,sub.id,n => ({...n,logic:'all'}));
  assert.deepEqual(evaluatePolicy({...policy, tree}).list,[6]);
  assert.equal(sub.logic,'any');
  assert.equal(group.leaves(tree),3);
  assert.equal(group.completeTree(branch('all',condition(),branch('any'))),false);
  assert.deepEqual(evaluatePolicy(createPolicy('Reports',condition('reports','5'))).list,[2]);
});

test('Excluding an employee from one rule cannot remove another basis or a manual grant', () => {
  const primary = branchPolicy();
  const relief = {...createPolicy('Relief', condition('id','2')),id:'relief'};
  const base = [{rule:relief,list:[2],promoted:[],waiting:[],time:''}];
  const before = initialRoster();
  const draft = planPolicy(before,base,configurePerson(primary,2,true));
  assert.deepEqual(draft.added,[4,5]);
  assert.deepEqual(draft.removed,[3]);
  assert.deepEqual(draft.gained,[5]);
  assert.equal(isCurrent(before,draft),true);
  assert.equal(isCurrent(draft.next,draft),false);
  assert.equal(roleOf(draft.next,4),'pending');
  assert.equal(mayReadChat(draft.next,4),false);
  assert.deepEqual(group.reasons(draft.next,draft.book,2),['relief']);
  const manual = group.manualPlan(draft.next,draft.book,[6,9,0],'admin','Direct');
  const end = planPolicy(manual.next,manual.book,primary,true);
  assert.deepEqual(members(end.next),[0,1,2,6]);
  assert.equal(roleOf(end.next,6),'admin');
  assert.equal(roleOf(end.next,9),'absent');
  assert.deepEqual(members(before),[0,1,2,3,6]);
});

test('A personal assignment can lower an automatic role. Independent permission sources remain visible', () => {
  const primary = branchPolicy();
  const policy = configurePerson(primary,5,false,{role:'member',actions:['settings']});
  assert.equal(group.roleFromRule(primary,5),'admin');
  assert.equal(group.roleFromRule(policy,5),'member');
  const applied = planPolicy(initialRoster(),[],policy);
  assert.equal(roleOf(applied.next,5),'member');
  const community = {book:applied.book,
    grants:{p5:{active:false,actions:['rules','settings']},gc:{active:true,actions:['presets','settings']}},
    extras:[{id:'c',title:'Desk',people:[5]}]};
  const rights = group.grantSources(applied.next,community,5,'settings');
  assert.deepEqual(rights,{role:false,direct:false,groups:['Desk'],rules:['Support'],allowed:true});
  assert.deepEqual(group.activeGrants(applied.next,community,5),['presets','settings']);
  const gone = planPolicy(applied.next,applied.book,policy,true);
  const updated = {...community,book:gone.book};
  assert.deepEqual(group.activeGrants(gone.next,updated,5),['presets','settings']);
  assert.equal(mayReadChat(gone.next,5),false);
  assert.deepEqual(group.activeGrants(gone.next,{...updated,extras:[]},5),[]);
});

test('Access granted outside the membership list does not confer chat access or override account review', () => {
  const {next,book}=planPolicy(initialRoster(),[],branchPolicy());
  const direct={active:true,actions:['members','rules']};
  const source={grants:{p9:direct,p4:direct},book,extras:[]};
  assert.deepEqual(group.activeGrants(next,source,9),['members','rules']);
  assert.equal(mayReadChat(next,9),false);
  assert.deepEqual(group.activeGrants(next,source,4),[]);
  assert.equal(group.grantSources(next,source,5,'delete').allowed,false);
  assert.equal(group.grantSources(next,source,0,'delete').allowed,true);
});

const change = {added:[4,5],removed:[3],gained:[5],object:'Duty team'};
const rule = {id:'a',scope:'one',source:'group',on:true,channels:{feed:true,mail:true},
  triggers:['change'],logic:'all',conditions:[]};

test('The notification tree respects negation, nested choices, disabled terms, role-only changes and scope', () => {
  const threshold={field:'in',op:'gte',value:'2'};
  const byName={field:'group',op:'contains',value:'duty'};
  const never={field:'out',op:'gte',value:'3'};
  const conditions=[threshold,{logic:'any',conditions:[byName,never]},{...never,disabled:true}];
  assert.equal(alerts.applies({...rule,conditions},change),true);
  assert.equal(alerts.applies({...rule,conditions,invert:true},change),false);
  assert.equal(alerts.applies({...rule,conditions}, {...change,object:'Other'}),false);
  assert.equal(alerts.applies(rule,{...change,target:'other'}),false);
  assert.deepEqual(alerts.triggersFor({added:[],removed:[],lost:[5]}),['role']);
  assert.deepEqual(alerts.triggersFor(change),['change','join','leave','role']);
});

test('A queued notification deduplicates channels and cannot acquire a new destination retroactively', () => {
  const other={...rule,id:'b',scope:'all',channels:{feed:true,popup:true}};
  const job=alerts.snapshotDelivery([rule,other],change,true);
  assert.deepEqual(job.channels,['feed','popup','mail']);
  assert.deepEqual(job.reasons,['one','all']);
  assert.equal(alerts.snapshotDelivery([rule],change,false),null);
  const revised={...other,channels:{feed:true,mail:true,popup:true,sms:true}};
  assert.deepEqual(alerts.allowedNow(job,[revised],true),['feed','popup']);
  assert.deepEqual(alerts.allowedNow(job,[rule,other],false),[]);
  assert.deepEqual(alerts.allowedNow(job,[{...rule,on:false}],true),[]);
});

test('Mentions are also new messages. Chat preferences independently suppress them', () => {
  const event={added:[],removed:[],source:'message',trigger:'mention'};
  const messageRule={...rule,source:'message',triggers:['new']};
  const mentionRule={...messageRule,id:'m',triggers:['mention']};
  assert.equal(alerts.snapshotDelivery([messageRule,mentionRule],event,true).matches.length,2);
  assert.equal(alerts.acceptsMessage('off',true),false);
  assert.equal(alerts.acceptsMessage('mention',false),false);
  assert.equal(alerts.acceptsMessage('mention',true),true);
  assert.equal(alerts.acceptsMessage('new',false),true);
});

test('Overnight quiet hours exclude the end boundary and never postpone the in-app record', () => {
  const prefs={quiet:true,from:'22:00',to:'07:00',digest:true,at:'08:00'};
  const schedule=t=>alerts.deliveryPlan(alerts.methods,prefs,t).map(m=>m.deferred);
  assert.deepEqual(schedule('22:00'),[null,'quiet','digest','digest']);
  assert.deepEqual(schedule('04:00'),schedule('22:00'));
  assert.deepEqual(schedule('07:00'),[null,null,'digest','digest']);
  assert.equal(alerts.quietAt('08:00','12:00','11:59'),true);
  assert.equal(alerts.quietAt('08:00','08:00','11:59'),false);
});

test('Editing a notification rule fails when its original version has been replaced or deleted', () => {
  const update={...rule,priority:'high'};
  assert.equal(alerts.mergeRuleEdits([rule],rule,update).conflict,false);
  assert.equal(alerts.mergeRuleEdits([update],rule,rule).conflict,true);
  assert.equal(alerts.mergeRuleEdits([],rule,update).conflict,true);
  assert.deepEqual(alerts.mergeRuleEdits([],undefined,update).rules,[update]);
});

function seed() {
  const head={version:2,time:'11:00',author:1,content:{title:'Schedule',blocks:[],rules:[]},comment:''};
  return {history:[head],author:0,drafts:{0:page.draftFrom(head),1:page.draftFrom(head)}};
}
test('An earlier auto-save cannot replace the newest draft or publish an unfinished write', () => {
  const studio=seed(),initial=studio.drafts[0];
  const first=page.editDraft(initial,{...initial.content,title:'One'});
  const final=page.editDraft(first,{...first.content,title:'Two'});
  const pending=page.finishWrite(final,1,0,'11:01');
  assert.equal(pending.writing,2);
  assert.equal(pending.records.length,0);
  assert.equal(page.commitPage({...studio,drafts:{...studio.drafts,0:pending}},null,'','11:02').status,'pending');
  const saved=page.finishWrite(pending,2,0,'11:03');
  assert.equal(saved.records[0].content.title,'Two');
  assert.equal(page.finishWrite(saved,1,0,'11:04'),saved);
  const undone=page.editDraft(saved,saved.undo.at(-1),'undo');
  assert.equal(undone.content.title,'One');
  assert.equal(page.editDraft(undone,undone.redo.at(-1),'redo').content.title,'Two');
});

test('Review is tied to one published revision. Recovery writes only to the current author’s draft', () => {
  const studio=seed();
  const next=page.commitPage(studio,null,'A','11:30').state;
  const second={...next,author:1};
  assert.equal(page.commitPage(second,null,'B','11:31').status,'conflict');
  const changed=page.commitPage(next,null,'C','11:35').state;
  const denied=page.commitPage({...changed,author:1},3,'B','11:36');
  assert.equal(denied.status,'conflict');
  const result=page.commitPage(denied.state,4,'B','11:37').state;
  assert.equal(result.history[0].version,5);
  const entry={...studio.history[0],content:{title:'Old',blocks:[],rules:[]}};
  const restored=page.restoreSnapshot(result,entry);
  assert.equal(restored.drafts[1].source,2);
  assert.equal(restored.drafts[1].base,5);
  assert.equal(restored.drafts[1].content.title,'Old');
  assert.equal(restored.history,result.history);
  assert.equal(restored.drafts[0],result.drafts[0]);
});

test('Tracked cells follow row IDs after sorting. Another row or an empty selection does not fire', () => {
  const a={id:22,person:1,start:'10:00',end:'11:00',note:'',part:1};
  const b={...a,id:80,person:0};
  const changes=page.changedFields(a,{...a,end:'11:15',person:2});
  const scope={mode:'cells',columns:[],cells:['22-2']};
  assert.deepEqual(changes,[1,2]);
  assert.deepEqual(page.changedFields(a,b),[]);
  assert.deepEqual([b,a].map(row=>page.tracked(scope,row.id,changes)),[[],[2]]);
  assert.deepEqual(page.tracked({...scope,mode:'columns',columns:[1]},b.id,changes),[1]);
  assert.equal(page.validTracking({trigger:'edit',track:{...scope,cells:[]}}),false);
  assert.equal(page.validTracking({trigger:'edit',track:scope}),true);
});

test('Deleting a block removes dependent rules. Remaining matches honor filtering and priority', () => {
  const blocks=[{id:'table'},{id:'heading'},{id:'filter'}];
  const action={source:'table',trigger:'select',enabled:true,action:'message',priority:2};
  const doc={blocks,rules:[action,{...action,priority:1,filter:2},{...action,enabled:false},
    {source:'filter',trigger:'choose',action:'update',target:'table'},{...action,source:'heading',target:'table'}]};
  assert.deepEqual(page.matchingActions(doc,'table','select',2).map(r=>r.priority),[1,2]);
  assert.deepEqual(page.matchingActions(doc,'table','select',1),[action]);
  assert.deepEqual(page.swapBlock(blocks,'table',2).map(b=>b.id),['heading','filter','table']);
  assert.equal(blocks[0].id,'table');
  assert.deepEqual(page.dropElement(doc,'table').rules,[doc.rules.at(-1)]);
});

test('The same two people share a conversation, but drafts and read positions stay private', () => {
  const {directChannel,receiptKey,unreadCount,isSeen}=messages;
  const room=directChannel(2,1);
  assert.equal(room,directChannel(1,2));
  assert.notEqual(room,directChannel(2,3));
  assert.notEqual(receiptKey(1,room),receiptKey(2,room));
  const history=[{key:'a',order:1,author:2},{key:'b',order:2,author:1},{key:'c',order:3,author:2}];
  assert.equal(unreadCount(history,1,'a'),1);
  assert.equal(unreadCount(history,1,'c'),0);
  assert.equal(isSeen(history,'b',0),true);
  assert.equal(isSeen(history,'b',2),false);
});

test('Switching accounts during a lost acknowledgement cannot send a retry on behalf of someone else', () => {
  const {sendLocal,roomRecords}=messages;
  const initial={as:1,records:[],pending:[],hidden:[],read:{},interrupt:1};
  const item={key:'abc',author:1,room:'team',order:1,text:'First'};
  const waiting=sendLocal(initial,item);
  const other={...waiting,as:2};
  assert.deepEqual(roomRecords(other,'team'),[]);
  assert.equal(sendLocal(other,item,true),other);
  assert.equal(sendLocal(other,{...item,author:2},true),other);
  assert.equal(sendLocal(waiting,{...item,text:'Changed'},true),waiting);
  const approved=sendLocal(waiting,item,true);
  assert.equal(sendLocal(approved,item,true),approved);
  assert.deepEqual(roomRecords({...approved,as:2},'team'),[item]);
  assert.deepEqual(roomRecords({...approved,hidden:['abc']},'team'),[]);
});

test('A recipient can narrow the author’s channels, but never activate disabled ones', () => {
  const author={popup:true,mail:false,sms:true,remind:true};
  const prefs={...alerts.defaultPersonal,popup:false,mail:true,remind:true,minutes:'5'};
  assert.deepEqual(alerts.personalDelivery(author,prefs),{
    on:true,channels:{feed:true,popup:false,mail:false,sms:true},minutes:5,unreadOnly:true});
  assert.equal(alerts.personalDelivery({...author,remind:false},prefs).minutes,null);
  assert.equal(alerts.personalDelivery(author,{...prefs,minutes:'0'}).minutes,null);
  assert.equal(alerts.personalDelivery(author,{...prefs,receive:false}).minutes,null);
  const marker={later:'5 min',remindAt:300000,unreadOnly:true};
  assert.equal(alerts.flagAfterRead(marker,{read:true}).remindAt,null);
  assert.equal(alerts.flagAfterRead({...marker,unreadOnly:false},{read:true}).remindAt,300000);
});

test('Chained actions keep stable identities when the order changes or the target table is deleted', () => {
  const first={id:'a',source:'btn',name:'Check',trigger:'click',priority:1,enabled:true,
    action:'update',target:'table',message:''};
  const notice={key:'note',action:'notify',alert:{to:'people',recipients:[1]},message:'Sent'};
  const commands=[...page.commandsFor(first),notice,{key:'confirm',action:'message',message:'Done'}];
  const rule=page.attachCommands(first,commands);
  const doc={blocks:[{id:'btn'},{id:'table'}],rules:[rule]};
  assert.deepEqual(page.matchingActions(doc,'btn','click',0).map(c=>c.id),['a','note','confirm']);
  assert.equal(page.validActionsInRule(rule),true);
  assert.equal(page.validActionsInRule(page.attachCommands(rule,[...commands,{...notice,message:''}])),false);
  assert.equal(page.validActionsInRule(page.attachCommands(rule,[{...notice,alert:{to:'people',recipients:[]}}])),false);
  const reduced=page.dropElement(doc,'table');
  assert.deepEqual(page.matchingActions(reduced,'btn','click',0).map(c=>c.id),['note','confirm']);
  assert.deepEqual(page.actionsFor(page.attachCommands(rule,[...commands].reverse())).map(c=>c.id),['confirm','note','a']);
  assert.equal(page.dropElement(doc,'btn').rules.length,0);
});
