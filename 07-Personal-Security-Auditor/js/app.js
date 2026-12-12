const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tasks=[
['Use unique passwords','Avoid using the same password across different accounts.'],
['Enable multi-factor authentication','Add a second verification method to important accounts.'],
['Update your software','Install security updates for your devices and apps.'],
['Review account recovery','Keep recovery email addresses and phone numbers current.'],
['Check suspicious links','Verify unexpected messages before opening links or attachments.'],
['Use a password manager','Generate and manage unique passwords securely.']
];
let completed=JSON.parse(localStorage.getItem('sentinel-checklist')||'[]');
if(!Array.isArray(completed))completed=[];
function go(page){$$('.page').forEach(p=>p.classList.toggle('active',p.id===page));$$('.nav-link').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('#navigation').classList.remove('open');if(page==='reports')renderReport();window.scrollTo({top:0,behavior:'smooth'});}
$$('[data-page]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
$('#menuToggle').addEventListener('click',()=>$('#navigation').classList.toggle('open'));
function renderChecklist(){
$('#checkItems').innerHTML=tasks.map((t,i)=>`<label class="check-item"><input type="checkbox" data-task="${i}" ${completed.includes(i)?'checked':''}><span>${escapeHTML(t[0])}<small>${escapeHTML(t[1])}</small></span></label>`).join('');
$$('[data-task]').forEach(input=>input.addEventListener('change',()=>{const i=Number(input.dataset.task);completed=input.checked?[...new Set([...completed,i])]:completed.filter(x=>x!==i);localStorage.setItem('sentinel-checklist',JSON.stringify(completed));updateStats();}));
}
function updateStats(){const n=completed.length;$('#completed').innerHTML=`${n}<small>/6</small>`;$('#checkBar').style.width=n/6*100+'%';$('#listProgress').textContent=`${n} / 6`;$('#listBar').style.width=n/6*100+'%';$('#score').innerHTML=`${Math.round(40+n/6*60)}<small>/100</small>`;$('#scoreBar').style.width=(40+n/6*60)+'%';$('#reminders').textContent=6-n; }
renderChecklist();updateStats();
$('#passwordInput').addEventListener('input',()=>{
const p=$('#passwordInput').value;
const tests=[p.length>=12,/[a-z]/.test(p)&&/[A-Z]/.test(p),/\d/.test(p),/[^A-Za-z0-9]/.test(p),!/(1234|password|qwerty|admin|letmein)/i.test(p)&&!/(.)\1{3,}/.test(p)];
const count=tests.filter(Boolean).length;
const names=['Very weak','Weak','Fair','Strong','Very strong'];
const colors=['#ff405d','#ff784f','#ffbb54','#55aaff','#52e6a5'];
$('#strengthText').textContent=p?names[Math.max(0,count-1)].toUpperCase():'NOT TESTED';
$('#strengthText').style.color=p?colors[Math.max(0,count-1)]:'';
$$('.strength-bars i').forEach((bar,i)=>bar.style.background=p&&i<count?colors[Math.max(0,count-1)]:' #ffffff18');
$('#strengthMessage').textContent=p?`${count} of 5 basic checks passed. This is a local heuristic, not a guarantee of password security.`:'Enter a password to begin analysis.';
$('#analysisList').innerHTML=['Length of at least 12 characters','Uppercase and lowercase letters','Numbers included','Special characters included','Avoids common patterns'].map((s,i)=>`<div style="color:${tests[i]?'#65dba6':'#ff788c'}">${tests[i]?'✓':'○'} ${s}</div>`).join('');
});
$('#togglePassword').addEventListener('click',()=>{$('#passwordInput').type=$('#passwordInput').type==='password'?'text':'password';});
$('#addPassword').addEventListener('click',()=>{const rows=$$('.reuse-row');if(rows.length>=10)return;const div=document.createElement('div');div.className='input-wrap reuse-row';const input=document.createElement('input');input.type='password';input.autocomplete='off';input.placeholder=`Sample password ${rows.length+1}`;const button=document.createElement('button');button.type='button';button.className='remove-row';button.textContent='×';button.addEventListener('click',()=>div.remove());div.append(input,button);$('#reuseInputs').append(div);});
$$('.remove-row').forEach(b=>b.addEventListener('click',()=>b.parentElement.remove()));
$('#checkReuse').addEventListener('click',()=>{const values=$$('.reuse-row input').map(i=>i.value).filter(Boolean);const unique=new Set(values);const duplicates=values.length-unique.size;$('#reuseResult').textContent=!values.length?'Enter at least one sample password.':duplicates?`${duplicates} repeated password entry detected. Consider using a unique password for each account.`:'No duplicate entries found among the provided samples.';$$('.reuse-row input').forEach(i=>i.value='');});
function renderReport(){const n=completed.length;$('#reportContent').innerHTML=`<p><strong>Checklist completed:</strong> ${n} of 6</p><p><strong>Completion:</strong> ${Math.round(n/6*100)}%</p><p><strong>Security practices remaining:</strong> ${6-n}</p><p><strong>Assessment:</strong> ${n===6?'All listed practices marked complete.': 'There are still security practices to review.'}</p><p><strong>Privacy:</strong> No passwords are included in this report.</p>`;}
$('#downloadReport').addEventListener('click',()=>{renderReport();const text=`SENTINEL SECURITY REPORT\nChecklist: ${completed.length}/6\nCompleted: ${completed.map(i=>tasks[i][0]).join(', ')||'None'}\nRemaining: ${6-completed.length}\nPasswords: Not collected or included.\nNote: Educational checklist only; no device or account scan performed.`;const blob=new Blob([text],{type:'text/plain'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='sentinel-security-report.txt';a.click();URL.revokeObjectURL(url);});
$('#printReport').addEventListener('click',()=>window.print());
