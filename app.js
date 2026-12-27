const el=id=>document.getElementById(id),money=v=>'$'+Math.round(v).toLocaleString('en-US'),colors=['#007567','#55998c','#315b95','#89602a'],names=['Roth','HSA','Pretax match','Brokerage'];
el('families').innerHTML=[2,5].map(n=>'<p><b>'+n+' children · '+money(99000+9000*n)+'</b></p><div class="row">'+[84000,15000,n*9000].map((v,i)=>'<span style="width:'+100*v/144000+'%;background:'+['#007567','#315b95','#a84e23'][i]+'">'+money(v)+'</span>').join('')+'</div>').join('');
function plan(match,roth,mega,cap,health,broker){
 const regular=25500,iras=15000,limit=75000;
 if(!Number.isInteger(match)||match<0||match>limit-regular)throw Error('Enter a match of $0 to $49,500 in whole dollars. A larger match needs a different payroll calculation.');
 if(mega&&cap!==Infinity&&(!Number.isSafeInteger(cap)||cap<0))throw Error('Use a whole-dollar after-tax cap or leave it blank.');
 const room=limit-regular-match,conversion=mega?Math.min(cap,room):0,work=regular+conversion+match;
 const buckets=[regular+iras+conversion+(roth?match:0),health?9000:0,roth?0:match,broker];
 return {work,conversion,room,buckets};
}
function draw(){
 const match=el('match').valueAsNumber,roth=el('roth').checked,mega=el('mega').checked,broker=+el('broker').value,r=+el('v3').value;
 el('capline').hidden=!mega;el('capline').style.display=mega?'flex':'none';el('hint').hidden=!mega;
 el('extra').textContent=money(broker);el('rateout').textContent=r+'%';
 el('tax').textContent=roth?'Include the Roth match in taxable income now.':'Only the employer match goes to pretax savings.';
 let result;
 try{result=plan(match,roth,mega,el('cap').value===''&&!el('cap').validity.badInput?Infinity:el('cap').valueAsNumber,el('health').checked,broker)}
 catch(e){el('error').textContent=e.message;el('calcbody').hidden=true;return}
 el('error').textContent='';el('calcbody').hidden=false;
 const {work,conversion,room,buckets:a}=result,total=a.reduce((x,y)=>x+y),factor=(1+r/100)**(1/12);
 const row=(title,v,hl=false)=>'<div class="figure '+(hl?'highlight':'')+'"><span>'+title+'</span><strong>'+money(v)+'</strong></div>';
 el('breakdown').innerHTML=row('Roth 401(k) or 403(b)',25500)+row('After-tax deposits converted to Roth',conversion)+row('Two Roth IRAs at $7,500 each',15000)+(roth?row('Roth employer match',match):'')+row('Total annual Roth savings',a[0],true)+row('Family HSA including employer deposits',a[1])+row('Pretax employer match',a[2])+(broker?row('Taxable brokerage',broker):'')+row('Total invested each year',total,true);
 el('room').textContent='Workplace plan: '+money(25500)+' Roth + '+money(match)+' match + '+money(conversion)+' converted = '+money(work)+' of $75,000.'+(work<75000?' Your plan leaves '+money(75000-work)+' unused.':'')+' IRAs and HSA have separate limits.';
 document.querySelectorAll('[data-rate]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rate===r));
 let b=0,prev=0,m=0,data=[];
 while(m<720&&b<=1e7){prev=b;b=b*factor+total/12;m++;if(m%12===0||b>1e7)data.push(b)}
 el('time').textContent=b>1e7?Math.floor(m/12)+' years, '+m%12+' month'+(m%12===1?'':'s'):'Beyond 60 years';
 el('sub').textContent=money(total)+' a year · '+money(total/12)+' per month';
 el('before').textContent='Month '+(m-1)+' ends at '+money(prev)+'. Month '+m+' ends at '+money(b)+'.';
 let w=488/data.length,svg='';
 for(let k of [0,5,10]){let y=190-17*k;svg+='<path d="M58 '+y+'h495" stroke="'+(k===10?'#b65a22':'#d4dfdd')+'" stroke-dasharray="4 3"/><text x="0" y="'+(y+5)+'" fill="#455f70" font-size="16">$'+k+'M</text>'}
 data.forEach((v,j)=>{let y=190;colors.forEach((c,i)=>{let h=v/1e6*17*a[i]/(total||1);y-=h;svg+='<rect x="'+(59+j*w)+'" y="'+y+'" width="'+w*.8+'" height="'+h+'" fill="'+c+'"><title>Month '+Math.min(m,(j+1)*12)+' · '+names[i]+' '+money(v*a[i]/(total||1))+'</title></rect>'});
 if((j+1)%(data.length>35?10:5)===0&&j+1<=m/12)svg+='<text text-anchor="middle" x="'+(59+(j+.4)*w)+'" y="216" font-size="16" fill="#455f70">'+(j+1)+'</text>'});
 el('plot').innerHTML=svg+'<text x="0" y="216" font-size="16" fill="#455f70">Year</text>';
 el('legend').innerHTML=colors.map((c,i)=>!a[i]?'':'<span><i style="background:'+c+'"></i>'+names[i]+' '+money(b*a[i]/(total||1))+'</span>').join('');
}
el('controls').oninput=draw;el('reset').onclick=()=>{el('match').value=15000;el('roth').checked=false;el('mega').checked=el('health').checked=true;el('cap').value='';el('broker').value=0;el('v3').value=7;draw()};
document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{el('v3').value=b.dataset.rate;draw()});draw();
