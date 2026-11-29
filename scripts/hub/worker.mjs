export default {
 async scheduled(controller,env){
 const result=await generateDue(env.DB,localDay(),"hub-scheduler");
 console.log("Hub recurrence scheduler",JSON.stringify(result));
 if(result.conflicts)throw new Error("Recurrence scheduling conflicts; retry on next run");
 },
 async fetch(request, env) {
 const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 try {
 const domain=env.ACCESS_TEAM_DOMAIN.trim().replace(/^https?:\/\//,"").replace(/\/+$/,"");
 const issuer=`https://${domain}`;
 const token=request.headers.get("Cf-Access-Jwt-Assertion");
 if(!token||!env.ACCESS_AUD)return json({error:"Unauthorized"},401);
 const parts=token.split(".");if(parts.length!==3)return json({error:"Unauthorized"},401);
 const decode=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));
 const parse=s=>JSON.parse(new TextDecoder().decode(decode(s)));
 const header=parse(parts[0]),claims=parse(parts[1]),now=Math.floor(Date.now()/1000);
 if(header.alg!=="RS256"||claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(env.ACCESS_AUD.trim())||!Number.isFinite(claims.exp)||claims.exp<=now||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now)))return json({error:"Unauthorized"},401);
 const certs=await fetch(`${issuer}/cdn-cgi/access/certs`);if(!certs.ok)return json({error:"Authentication unavailable"},503);
 const {keys}=await certs.json();const jwk=keys.find(k=>k.kid===header.kid);if(!jwk)return json({error:"Unauthorized"},401);
 const key=await crypto.subtle.importKey("jwk",jwk,{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["verify"]);
 const valid=await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,decode(parts[2]),new TextEncoder().encode(`${parts[0]}.${parts[1]}`));if(!valid)return json({error:"Unauthorized"},401);
 const url=new URL(request.url);if(url.hostname!=="vegassidekick.com"||url.protocol!=="https:")return json({error:"Not found"},404);
 if(typeof claims.email!=="string"||!claims.email||typeof claims.sub!=="string"||!claims.sub)return json({error:"Unauthorized"},401);
 if(url.pathname!=="/hub/api/test")return await taskRequest(request,env.DB,claims.sub,json);
 if(request.method!=="GET")return json({error:"Method not allowed"},405);
 const result=await env.DB.prepare("SELECT 1 AS connected").first();return json({app:"Vegas Sidekick Hub",authentication:"verified",database:result?.connected===1?"connected":"unavailable"});
 }catch{return json({error:"Request failed"},500);}
 }
};

const departments=new Set(["command","tasks","shows","index","actions","analytics","marketing","partnerships"]);
const statuses=new Set(["backlog","todo","in_progress","awaiting","verification","completed"]);
const fields=["title","description","notes","department","priority","status","due_on","verification","project_id","parent_task_id"];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
class InputError extends Error {}
function validate(input,old) {
 if(!input||typeof input!=="object"||Array.isArray(input))throw new InputError("Expected object");
 if(Object.keys(input).some(k=>!fields.includes(k)&&!(old&&k==="revision")))throw new InputError("Unsupported field");
 const t={...(old||{description:"",notes:"",priority:3,status:"todo",due_on:null,verification:null,project_id:null,parent_task_id:null}),...input};
 if(typeof t.title!=="string"||!t.title.trim()||t.title.trim().length>200)throw new InputError("Title must contain 1–200 characters");
 t.title=t.title.trim();
 if(!departments.has(t.department)||!statuses.has(t.status)||!Number.isInteger(t.priority)||t.priority<1||t.priority>4)throw new InputError("Invalid department, priority or status");
 for(const k of ["description","notes","verification"])if(!(k==="verification"&&t[k]===null)&&(typeof t[k]!=="string"||t[k].length>10000))throw new InputError("Invalid "+k);
 if(t.due_on!==null){if(typeof t.due_on!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(t.due_on))throw new InputError("Invalid due date");const d=new Date(t.due_on+"T00:00:00Z");if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==t.due_on)throw new InputError("Invalid due date");}
 for(const k of ["project_id","parent_task_id"])if(t[k]!==null&&(typeof t[k]!=="string"||!uuid.test(t[k])))throw new InputError("Invalid "+k);
 return t;
}
async function body(request){
 if(request.headers.get("Origin")!=="https://vegassidekick.com")throw new InputError("Same-origin request required");
 if(request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase()!=="application/json")throw new InputError("JSON required");
 const reader=request.body?.getReader();if(!reader)throw new InputError("Body required");
 let size=0;const decoder=new TextDecoder();let raw="";
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>100000){await reader.cancel();throw new InputError("Body too large");}raw+=decoder.decode(value,{stream:true});}
 raw+=decoder.decode();try{return JSON.parse(raw);}catch{throw new InputError("Invalid JSON");}
}
export async function taskRequest(request,db,actor,json){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 const match=path.match(/^\/hub\/api\/tasks\/([^/]+)(\/activity)?$/);
 if(path==="/hub/api/actions"||path.startsWith("/hub/api/actions/"))return actionRequest(request,db,actor,json);
 if(path==="/hub/api/dashboard")return dashboardRequest(request,db,json);
 if(path==="/hub/api/activity")return activityRequest(request,db,json);
 if(path==="/hub/api/recurrences"||path.startsWith("/hub/api/recurrences/"))return recurrenceRequest(request,db,actor,json);
 if(path==="/hub/api/projects"||path.startsWith("/hub/api/projects/"))return projectRequest(request,db,actor,json);
 if(path!=="/hub/api/tasks"&&!match)return json({error:"Not found"},404);
 if(match&&!uuid.test(match[1]))return json({error:"Not found"},404);
 const q=(sql,...args)=>db.prepare(sql).bind(...args);
 try{
 if(method==="GET"){
 if(path==="/hub/api/tasks"){
 const limit=Number(url.searchParams.get("limit")||100),offset=Number(url.searchParams.get("offset")||0);
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isSafeInteger(offset)||offset<0)return json({error:"Invalid pagination"},400);
 const rows=await q("SELECT * FROM tasks WHERE archived_at IS NULL ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?",limit,offset).all();
 return json({tasks:rows.results,limit,offset});
 }
 const task=await q("SELECT * FROM tasks WHERE id=? AND archived_at IS NULL",match[1]).first();
 if(!task)return json({error:"Not found"},404);
 if(match[2]){const rows=await q("SELECT * FROM activity WHERE task_id=? ORDER BY created_at DESC,id DESC LIMIT 200",task.id).all();return json({activity:rows.results});}
 return json({task});
 }
 if(method==="POST"&&path==="/hub/api/tasks"){
 const t=validate(await body(request)),id=crypto.randomUUID(),now=new Date().toISOString();
 await checkHierarchy(q,t);
 const completed=t.status==="completed";
 await db.batch([
 q("INSERT INTO tasks(id,title,description,notes,department,priority,status,due_on,verification,completed_at,completed_by,created_at,updated_at,project_id,parent_task_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",id,t.title,t.description,t.notes,t.department,t.priority,t.status,t.due_on,t.verification,completed?now:null,completed?actor:null,now,now,t.project_id,t.parent_task_id),
 q("INSERT INTO activity(id,task_id,project_id,department,event_type,actor_type,actor_id,importance,detail_json,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)",crypto.randomUUID(),id,t.project_id,t.department,"created","manual",actor,t.priority,JSON.stringify({status:t.status,revision:1,project_id:t.project_id,parent_task_id:t.parent_task_id,completed_at:completed?now:null,verification:t.verification}),now)
 ]);
 return json({task:await q("SELECT * FROM tasks WHERE id=?",id).first()},201);
 }
 if(method==="PATCH"&&match&&!match[2]){
 const input=await body(request);
 if(!input||!Number.isSafeInteger(input.revision)||input.revision<1)return json({error:"Revision required"},400);
 const old=await q("SELECT * FROM tasks WHERE id=? AND archived_at IS NULL",match[1]).first();
 if(!old)return json({error:"Not found"},404);
 if(old.revision!==input.revision)return json({error:"Task changed; reload before editing"},409);
 const t=validate(input,old),now=new Date().toISOString();
 await checkHierarchy(q,t,old);
 const changed=fields.filter(k=>t[k]!==old[k]);
 if(!changed.length)return json({task:old});
 if(old.recurrence_id&&old.status==="completed"&&t.status!=="completed"&&await q("SELECT id FROM tasks WHERE recurrence_id=? AND status<>\'completed\' AND archived_at IS NULL AND id<>?",old.recurrence_id,old.id).first())return json({error:"Another occurrence is already open"},409);
 const completing=t.status==="completed"&&old.status!=="completed",reopening=t.status!=="completed"&&old.status==="completed";
 const completedAt=t.status==="completed"?(old.completed_at||now):null,completedBy=t.status==="completed"?(old.completed_by||actor):null;
 const event=completing?"completed":reopening?"reopened":"updated";
 const detail=JSON.stringify({revision:old.revision+1,changes:Object.fromEntries(changed.map(k=>[k,{before:old[k],after:t[k]}])),completed_at:completedAt,previous_completed_at:old.completed_at,verification:t.verification});
 const results=await db.batch([
 q("INSERT INTO activity(id,task_id,project_id,department,event_type,actor_type,actor_id,importance,detail_json,created_at) SELECT ?,id,?,?,?,?,?,?,?,? FROM tasks WHERE id=? AND revision=? AND archived_at IS NULL",crypto.randomUUID(),t.project_id,t.department,event,"manual",actor,t.priority,detail,now,old.id,old.revision),
 q("UPDATE tasks SET title=?,description=?,notes=?,department=?,priority=?,status=?,due_on=?,verification=?,completed_at=?,completed_by=?,updated_at=?,project_id=?,parent_task_id=?,revision=revision+1 WHERE id=? AND revision=? AND archived_at IS NULL",t.title,t.description,t.notes,t.department,t.priority,t.status,t.due_on,t.verification,completedAt,completedBy,now,t.project_id,t.parent_task_id,old.id,old.revision)
 ]);
 if(results[1].meta.changes!==1)return json({error:"Task changed; reload before editing"},409);
 return json({task:{...old,...Object.fromEntries(fields.map(k=>[k,t[k]])),completed_at:completedAt,completed_by:completedBy,updated_at:now,revision:old.revision+1}});
 }
 return json({error:"Method not allowed"},405);
 }catch(e){if(e instanceof InputError)return json({error:e.message},400);if(/UNIQUE constraint failed: tasks.recurrence_id/.test(String(e)))return json({error:"Another occurrence is already open"},409);if(/Invalid parent task or project|Cannot invalidate child tasks/.test(String(e)))return json({error:"Task hierarchy changed; refresh before editing"},409);return json({error:"Request failed"},500);}
}

async function checkHierarchy(q,t,old){
 if(t.project_id&&!await q("SELECT id FROM projects WHERE id=? AND archived_at IS NULL",t.project_id).first())throw new InputError("Project not found");
 if(t.parent_task_id){
 const p=await q("SELECT id,project_id,parent_task_id FROM tasks WHERE id=? AND archived_at IS NULL",t.parent_task_id).first();
 if(!p||p.id===old?.id||p.parent_task_id||p.project_id!==t.project_id)throw new InputError("Choose a top-level task in the same project");
 }
 if(old&&(old.project_id!==t.project_id||t.parent_task_id!==null)&&await q("SELECT id FROM tasks WHERE parent_task_id=? LIMIT 1",old.id).first())throw new InputError("Move or detach subtasks first");
}
async function projectRequest(request,db,actor,json){
 const path=new URL(request.url).pathname,method=request.method;
 const q=(sql,...args)=>db.prepare(sql).bind(...args);
 try{
 if(method==="GET"&&path==="/hub/api/projects"){
 const url=new URL(request.url),limit=Number(url.searchParams.get("limit")||100),offset=Number(url.searchParams.get("offset")||0);
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isSafeInteger(offset)||offset<0)return json({error:"Invalid pagination"},400);
 const rows=await q("SELECT * FROM projects WHERE archived_at IS NULL ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?",limit,offset).all();
 return json({projects:rows.results,limit,offset});
 }
 if(method==="POST"&&path==="/hub/api/projects"){
 const t=await body(request);
 if(!t||typeof t!=="object"||Array.isArray(t)||Object.keys(t).some(k=>!["title","description","department"].includes(k))||typeof t.title!=="string"||!t.title.trim()||t.title.trim().length>200||!departments.has(t.department)||typeof (t.description??"")!=="string"||(t.description??"").length>10000)throw new InputError("Invalid project details");
 const id=crypto.randomUUID(),now=new Date().toISOString();
 await db.batch([q("INSERT INTO projects(id,title,description,department,created_at,updated_at) VALUES(?,?,?,?,?,?)",id,t.title.trim(),t.description??"",t.department,now,now),q("INSERT INTO activity(id,project_id,department,event_type,actor_type,actor_id,detail_json,created_at) VALUES(?,?,?,?,?,?,?,?)",crypto.randomUUID(),id,t.department,"project_created","manual",actor,JSON.stringify({title:t.title.trim()}),now)]);
 return json({project:await q("SELECT * FROM projects WHERE id=?",id).first()},201);
 }
 return json({error:"Method not allowed"},405);
 }catch(e){if(e instanceof InputError)return json({error:e.message},400);return json({error:"Request failed"},500);}
}

const recurrenceZone="America/Los_Angeles";
const frequencies=new Set(["daily","weekly","monthly"]);
export function localDay(now=new Date()){
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:recurrenceZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).map(x=>[x.type,x.value]));
 return p.year+"-"+p.month+"-"+p.day;
}
function validDay(s){
 if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<"2000-01-01"||s>"2099-12-31")return false;
 const d=new Date(s+"T00:00:00Z");return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;
}
export function advanceDay(day,frequency,interval=1){
 const d=new Date(day+"T00:00:00Z");
 if(frequency==="monthly"){
 const n=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+interval);
 const last=new Date(d);last.setUTCMonth(last.getUTCMonth()+1,0);
 d.setUTCDate(Math.min(n,last.getUTCDate()));
 }else d.setUTCDate(d.getUTCDate()+interval*(frequency==="weekly"?7:1));
 return d.toISOString().slice(0,10);
}
function nextAfter(rule,today){
 let next=rule.next_due_on;
 while(next<=today)next=advanceDay(next,rule.frequency,rule.interval_count);
 return next;
}
const ruleFields=["title","department","priority","frequency","interval_count","next_due_on","paused"];
function validateRule(input,old){
 if(!input||typeof input!=="object"||Array.isArray(input)||Object.keys(input).some(k=>!ruleFields.includes(k)&&!(old&&k==="expected")))throw new InputError("Invalid recurrence fields");
 const r={...(old||{priority:3,interval_count:1,paused:0}),...input};
 if(typeof r.title!=="string"||!r.title.trim()||r.title.trim().length>200||!departments.has(r.department)||!frequencies.has(r.frequency)||!Number.isInteger(r.priority)||r.priority<1||r.priority>4||!Number.isInteger(r.interval_count)||r.interval_count<1||r.interval_count>365||![0,1].includes(r.paused)||!validDay(r.next_due_on))throw new InputError("Invalid recurrence details");
 r.title=r.title.trim();return r;
}
// Compare all editable fields to prevent stale edits and scheduler races.
const ruleWhere="id=? AND title=? AND department=? AND priority=? AND frequency=? AND interval_count=? AND next_due_on=? AND paused=?";
const ruleArgs=r=>[r.id,...ruleFields.map(k=>r[k])];
function ruleSnapshot(r){return Object.fromEntries(ruleFields.map(k=>[k,r[k]]))}
async function updateRule(db,q,r,next,actor,event){
 const now=new Date().toISOString();
 const result=await db.batch([
 q("INSERT INTO activity(id,department,event_type,actor_type,actor_id,importance,detail_json,created_at) SELECT ?,department,?,?,?,?,?,? FROM recurrence_rules WHERE "+ruleWhere,crypto.randomUUID(),event,"manual",actor,r.priority,JSON.stringify({recurrence_id:r.id,before:ruleSnapshot(r),after:ruleSnapshot(next)}),now,...ruleArgs(r)),
 q("UPDATE recurrence_rules SET title=?,department=?,priority=?,frequency=?,interval_count=?,next_due_on=?,paused=? WHERE "+ruleWhere,...ruleFields.map(k=>next[k]),...ruleArgs(r))
 ]);
 return result[1].meta.changes===1;
}
export async function generateDue(db,today=localDay(),actor="hub-scheduler"){
 const q=(sql,...args)=>db.prepare(sql).bind(...args);
 const rows=await q("SELECT * FROM recurrence_rules WHERE paused=0 AND next_due_on<=? ORDER BY EXISTS(SELECT 1 FROM tasks t WHERE t.recurrence_id=recurrence_rules.id AND t.status<>'completed' AND t.archived_at IS NULL),next_due_on,id LIMIT 100",today).all();
 let created=0,blocked=0,conflicts=0;
 for(const r of rows.results){
 const id=crypto.randomUUID(),now=new Date().toISOString(),next=nextAfter(r,today);
 // Only advance after inserting an occurrence; unfinished work retains its original due date.
 const result=await db.batch([
 q("INSERT INTO tasks(id,title,department,priority,status,source,recurrence_id,occurrence_on,due_on,created_at,updated_at) SELECT ?,title,department,priority,'todo','automation',id,next_due_on,next_due_on,?,? FROM recurrence_rules WHERE "+ruleWhere+" AND NOT EXISTS(SELECT 1 FROM tasks WHERE recurrence_id=? AND (occurrence_on=? OR (status<>'completed' AND archived_at IS NULL)))",id,now,now,...ruleArgs(r),r.id,r.next_due_on),
 q("INSERT INTO activity(id,task_id,department,event_type,actor_type,actor_id,importance,detail_json,created_at) SELECT ?,id,department,'created','automation',?,priority,?,? FROM tasks WHERE id=?",crypto.randomUUID(),actor,JSON.stringify({recurrence_id:r.id,occurrence_on:r.next_due_on,next_due_on:next,revision:1,status:"todo"}),now,id),
 q("UPDATE recurrence_rules SET next_due_on=? WHERE "+ruleWhere+" AND EXISTS(SELECT 1 FROM tasks WHERE id=?)",next,...ruleArgs(r),id)
 ]);
 if(result[0].meta.changes===1)created++;else if(await q("SELECT id FROM tasks WHERE recurrence_id=? AND status<>'completed' AND archived_at IS NULL",r.id).first())blocked++;else{
 // A manually rescheduled date may already have a historical occurrence.
 const existing=await q("SELECT id FROM tasks WHERE recurrence_id=? AND occurrence_on=?",r.id,r.next_due_on).first();
 if(existing){
 const res=await db.batch([
 q("INSERT INTO activity(id,department,event_type,actor_type,actor_id,importance,detail_json,created_at) SELECT ?,department,'recurrence_already_recorded','automation',?,priority,?,? FROM recurrence_rules WHERE "+ruleWhere,crypto.randomUUID(),actor,JSON.stringify({recurrence_id:r.id,occurrence_on:r.next_due_on,next_due_on:next}),now,...ruleArgs(r)),
 q("UPDATE recurrence_rules SET next_due_on=? WHERE "+ruleWhere,next,...ruleArgs(r))
 ]);if(res[1].meta.changes!==1)conflicts++;
 }else conflicts++;
 }
 }
 return {created,blocked,conflicts,examined:rows.results.length};
}
async function recurrenceRequest(request,db,actor,json){
 const path=new URL(request.url).pathname,method=request.method;
 const q=(sql,...args)=>db.prepare(sql).bind(...args);
 const match=path.match(/^\/hub\/api\/recurrences\/([^/]+)(\/skip)?$/);
 try{
 if(method==="GET"&&path==="/hub/api/recurrences"){
 const url=new URL(request.url),limit=Number(url.searchParams.get("limit")||100),offset=Number(url.searchParams.get("offset")||0);
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isSafeInteger(offset)||offset<0)return json({error:"Invalid pagination"},400);
 const rows=await q("SELECT r.*, (SELECT id FROM tasks t WHERE t.recurrence_id=r.id AND t.status<>'completed' AND t.archived_at IS NULL LIMIT 1) AS open_task_id FROM recurrence_rules r ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?",limit,offset).all();
 return json({recurrences:rows.results,limit,offset,today:localDay()});
 }
 if(method==="POST"&&path==="/hub/api/recurrences/run"){
 const input=await body(request);if(!input||Array.isArray(input)||typeof input!=="object"||Object.keys(input).length)throw new InputError("Expected empty object");
 return json(await generateDue(db,localDay(),actor));
 }
 if(method==="POST"&&path==="/hub/api/recurrences"){
 const r=validateRule(await body(request)),id=crypto.randomUUID(),now=new Date().toISOString();
 await db.batch([
 q("INSERT INTO recurrence_rules(id,title,department,priority,frequency,interval_count,next_due_on,paused,timezone,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)",id,...ruleFields.map(k=>r[k]),recurrenceZone,now),
 q("INSERT INTO activity(id,department,event_type,actor_type,actor_id,importance,detail_json,created_at) VALUES(?,?,?,?,?,?,?,?)",crypto.randomUUID(),r.department,"recurrence_created","manual",actor,r.priority,JSON.stringify({recurrence_id:id,after:ruleSnapshot(r)}),now)
 ]);
 return json({recurrence:await q("SELECT * FROM recurrence_rules WHERE id=?",id).first()},201);
 }
 if(match&&uuid.test(match[1])&&((method==="PATCH"&&!match[2])||(method==="POST"&&match[2]))){
 const input=await body(request),old=await q("SELECT * FROM recurrence_rules WHERE id=?",match[1]).first();
 if(!old)return json({error:"Not found"},404);
 if(!input||!input.expected||ruleFields.some(k=>input.expected[k]!==old[k]))return json({error:"Schedule changed; refresh before editing"},409);
 let next,event;
 if(match[2]){
 if(Object.keys(input).some(k=>k!=="expected"))throw new InputError("Unsupported field");
 next={...old,next_due_on:advanceDay(old.next_due_on,old.frequency,old.interval_count)};event="recurrence_skipped";
 }else{next=validateRule(input,old);event="recurrence_updated";}
 if(!await updateRule(db,q,old,next,actor,event))return json({error:"Schedule changed; refresh before editing"},409);
 return json({recurrence:await q("SELECT * FROM recurrence_rules WHERE id=?",old.id).first()});
 }
 return json({error:"Method not allowed"},405);
 }catch(e){if(e instanceof InputError)return json({error:e.message},400);return json({error:"Request failed"},500);}
}

async function activityRequest(request,db,json){
 if(request.method!=="GET")return json({error:"Method not allowed"},405);
 const p=new URL(request.url).searchParams,limit=Number(p.get("limit")||50),offset=Number(p.get("offset")||0);
 if(!Number.isInteger(limit)||limit<1||limit>100||!Number.isSafeInteger(offset)||offset<0)return json({error:"Invalid pagination"},400);
 const clauses=[],args=[];
 const add=(sql,value)=>{clauses.push(sql);args.push(value)};
 const department=p.get("department"),source=p.get("source"),importance=p.get("importance"),from=p.get("from"),to=p.get("to"),search=p.get("q")?.trim();
 if(department){if(!departments.has(department))return json({error:"Invalid department"},400);add("a.department=?",department)}
 if(source){if(!["manual","chatgpt","automation"].includes(source))return json({error:"Invalid source"},400);add("a.actor_type=?",source)}
 if(importance){if(!["1","2","3","4"].includes(importance))return json({error:"Invalid importance"},400);add("a.importance=?",Number(importance))}
 // Date bounds are UTC instants supplied by the client.
 const instant=s=>typeof s==="string"&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString()===s;
 if(from){if(!instant(from))return json({error:"Invalid start date"},400);add("a.created_at>=?",from)}
 if(to){if(!instant(to))return json({error:"Invalid end date"},400);add("a.created_at<?",to)}
 if(from&&to&&from>=to)return json({error:"Invalid date range"},400);
 if(search){if(search.length>200)return json({error:"Search too long"},400);add("instr(lower(coalesce(t.title,'')||' '||coalesce(p.title,'')||' '||a.event_type||' '||a.detail_json),lower(?))>0",search)}
 try{
 const rows=await db.prepare("SELECT a.*,t.title AS task_title,p.title AS project_title FROM activity a LEFT JOIN tasks t ON t.id=a.task_id LEFT JOIN projects p ON p.id=a.project_id"+(clauses.length?" WHERE "+clauses.join(" AND "):"")+" ORDER BY a.created_at DESC,a.id DESC LIMIT ? OFFSET ?").bind(...args,limit+1,offset).all();
 return json({activity:rows.results.slice(0,limit),has_more:rows.results.length>limit,offset,limit});
 }catch{return json({error:"Could not load activity"},500)}
}

async function dashboardRequest(request,db,json){
 if(request.method!=="GET")return json({error:"Method not allowed"},405);
 const today=localDay(),q=(sql,...args)=>db.prepare(sql).bind(...args);
 const open="archived_at IS NULL AND status<>'completed'";
 try{
 const counts=await q("SELECT count(*) AS open,coalesce(sum(priority=1),0) AS critical,coalesce(sum(due_on<?),0) AS overdue,coalesce(sum(due_on=?),0) AS due_today,coalesce(sum(status='awaiting'),0) AS awaiting,coalesce(sum(status='verification'),0) AS verification FROM tasks WHERE "+open,today,today).first();
 const columns="id,title,department,priority,status,due_on";
 const urgent=await q("SELECT "+columns+" FROM tasks WHERE "+open+" AND priority=1 ORDER BY coalesce(due_on,'9999'),created_at,id LIMIT 50").all();
 const overdue=await q("SELECT "+columns+" FROM tasks WHERE "+open+" AND due_on<? AND priority<>1 ORDER BY priority,due_on,created_at,id LIMIT 10",today).all();
 const todayTasks=await q("SELECT "+columns+" FROM tasks WHERE "+open+" AND due_on=? AND priority<>1 ORDER BY priority,created_at,id LIMIT 10",today).all();
 const focus=await q("SELECT "+columns+", CASE WHEN due_on<? THEN 'overdue' WHEN due_on=? THEN 'due_today' WHEN due_on<=? THEN 'upcoming' WHEN status='in_progress' THEN 'in_progress' ELSE 'priority' END AS reason FROM tasks WHERE "+open+" AND status IN ('todo','in_progress') ORDER BY CASE WHEN priority=1 THEN 0 WHEN due_on<? THEN 1 WHEN due_on=? THEN 2 WHEN due_on<=? THEN 3 ELSE 4 END,priority,coalesce(due_on,'9999'),CASE WHEN status='in_progress' THEN 0 ELSE 1 END,created_at,id LIMIT 5",today,today,advanceDay(today,"daily",3),today,today,advanceDay(today,"daily",3)).all();
 const departments=await q("SELECT department,count(*) AS open,sum(priority=1) AS critical FROM tasks WHERE "+open+" GROUP BY department ORDER BY department").all();
 const recent=await q("SELECT a.id,a.event_type,a.actor_type,a.created_at,a.department,a.detail_json,t.title AS task_title,p.title AS project_title FROM activity a LEFT JOIN tasks t ON a.task_id=t.id LEFT JOIN projects p ON a.project_id=p.id ORDER BY a.created_at DESC,a.id DESC LIMIT 5").all();
 const midnight=localMidnight(today),yesterday=new Date(today+"T00:00:00Z");yesterday.setUTCDate(yesterday.getUTCDate()-1);
 const since=localMidnight(yesterday.toISOString().slice(0,10));
 const events=await q("SELECT CASE WHEN created_at>=? THEN 'today' ELSE 'yesterday' END AS period,event_type,count(*) AS total FROM activity WHERE created_at>=? GROUP BY period,event_type",midnight,since).all();
 const changes=await q("SELECT a.event_type,a.actor_type,a.created_at,a.department,a.detail_json,t.title AS task_title,p.title AS project_title FROM activity a LEFT JOIN tasks t ON a.task_id=t.id LEFT JOIN projects p ON p.id=a.project_id WHERE a.created_at>=? ORDER BY a.created_at DESC,a.id DESC LIMIT 10",since).all();
 const upcoming=await q("SELECT "+columns+" FROM tasks WHERE "+open+" AND due_on>? AND due_on<=? ORDER BY due_on,priority,id LIMIT 10",today,advanceDay(today,"daily",7)).all();
 return json({today,briefing:{since,events:events.results,changes:changes.results,upcoming:upcoming.results},counts,urgent:urgent.results,overdue:overdue.results,today_tasks:todayTasks.results,focus:focus.results,departments:departments.results,recent:recent.results});
 }catch{return json({error:"Could not load dashboard"},500)}
}

export function localMidnight(day){
 const target=Date.parse(day+"T00:00:00Z");let guess=target;
 const fmt=new Intl.DateTimeFormat("en-US",{timeZone:recurrenceZone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
 for(let i=0;i<3;i++){const p=Object.fromEntries(fmt.formatToParts(new Date(guess)).map(x=>[x.type,x.value]));guess+=target-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second)}
 return new Date(guess).toISOString();
}

async function actionRequest(request,db,actor,json){
 const path=new URL(request.url).pathname,method=request.method,q=(sql,...args)=>db.prepare(sql).bind(...args);
 const match=path.match(/^\/hub\/api\/actions\/([^/]+)$/);
 const stateSet=new Set(["pending","approved","rejected","deferred","completed"]);
 try{
 if(method==="GET"&&path==="/hub/api/actions"){
 const p=new URL(request.url).searchParams,status=p.get("status")||"pending",limit=Number(p.get("limit")||50),offset=Number(p.get("offset")||0);
 if((status!=="all"&&!stateSet.has(status))||!Number.isInteger(limit)||limit<1||limit>100||!Number.isSafeInteger(offset)||offset<0)throw new InputError("Invalid filters");
 const rows=await q("SELECT * FROM action_items"+(status==="all"?"":" WHERE status=?")+" ORDER BY priority,created_at DESC,id DESC LIMIT ? OFFSET ?",...(status==="all"?[]:[status]),limit+1,offset).all();
 return json({actions:rows.results.slice(0,limit),has_more:rows.results.length>limit});
 }
 if(method==="POST"&&path==="/hub/api/actions"){
 const x=await body(request);
 if(!x||typeof x!=="object"||Array.isArray(x)||Object.keys(x).some(k=>!["title","department","priority","finding","proposal","evidence"].includes(k)))throw new InputError("Invalid action fields");
 for(const k of ["title","finding","proposal"])if(typeof x[k]!=="string"||!x[k].trim()||x[k].length>(k==="title"?200:10000))throw new InputError("Invalid "+k);
 if(!departments.has(x.department)||!Number.isInteger(x.priority)||x.priority<1||x.priority>4||typeof(x.evidence??"")!=="string"||(x.evidence??"").length>10000)throw new InputError("Invalid action details");
 const id=crypto.randomUUID(),now=new Date().toISOString(),detail={action_id:id,title:x.title.trim(),status:"pending",finding:x.finding,proposal:x.proposal,evidence:x.evidence??""};
 await db.batch([q("INSERT INTO action_items(id,title,department,priority,finding,proposal,evidence,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)",id,x.title.trim(),x.department,x.priority,x.finding,x.proposal,x.evidence??"",now,now),q("INSERT INTO activity(id,department,event_type,actor_type,actor_id,importance,detail_json,created_at) VALUES(?,?,?,?,?,?,?,?)",crypto.randomUUID(),x.department,"action_created","manual",actor,x.priority,JSON.stringify(detail),now)]);
 return json({action:await q("SELECT * FROM action_items WHERE id=?",id).first()},201);
 }
 if(method==="PATCH"&&match&&uuid.test(match[1])){
 const x=await body(request);
 if(!x||Array.isArray(x)||typeof x!=="object"||Object.keys(x).some(k=>!["revision","status","note"].includes(k))||!Number.isSafeInteger(x.revision)||!stateSet.has(x.status)||typeof(x.note??"")!=="string"||(x.note??"").length>10000)throw new InputError("Invalid decision");
 const old=await q("SELECT * FROM action_items WHERE id=?",match[1]).first();
 if(!old)return json({error:"Not found"},404);
 if(old.revision!==x.revision)return json({error:"Action changed; refresh before deciding"},409);
 const allowed={pending:["approved","rejected","deferred"],deferred:["pending","approved","rejected"],approved:["completed","pending"],rejected:["pending"],completed:[]};
 if(!allowed[old.status].includes(x.status))throw new InputError("Invalid status transition");
 if(x.status==="completed"&&!(x.note??"").trim())throw new InputError("Completion requires evidence or verification notes");
 const now=new Date().toISOString(),note=(x.note??"").trim(),detail=JSON.stringify({action_id:old.id,title:old.title,before:{status:old.status},after:{status:x.status},verification:x.status==="completed"?note:null,note,revision:old.revision+1});
 const r=await db.batch([q("INSERT INTO activity(id,department,event_type,actor_type,actor_id,importance,detail_json,created_at) SELECT ?,department,?,'manual',?,priority,?,? FROM action_items WHERE id=? AND revision=?",crypto.randomUUID(),"action_"+x.status,actor,detail,now,old.id,old.revision),q("UPDATE action_items SET status=?,decision_note=?,updated_at=?,revision=revision+1 WHERE id=? AND revision=?",x.status,note,now,old.id,old.revision)]);
 if(r[1].meta.changes!==1)return json({error:"Action changed; refresh before deciding"},409);
 return json({action:await q("SELECT * FROM action_items WHERE id=?",old.id).first()});
 }
 return json({error:"Method not allowed"},405);
 }catch(e){if(e instanceof InputError)return json({error:e.message},400);if(/no such table: action_items/.test(String(e)))return json({error:"Action Center database setup pending"},503);return json({error:"Could not process action"},500)}
}
