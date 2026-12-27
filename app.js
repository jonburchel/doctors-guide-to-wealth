const el=id=>document.getElementById(id),money=v=>'$'+Math.round(v).toLocaleString('en-US'),colors=['#007567','#315b95','#89602a'],names=['Roth + HSA','Pretax including employer','Taxable brokerage','Annual return'],defaults=[58500,40500,0,7];
el('controls').innerHTML=names.map((n,i)=>'<label>'+n+'<output id="o'+i+'"></output><input type="range" id="v'+i+'" min="0" max="'+[90000,75000,100000,20][i]+'" step="'+(i===3?.5:500)+'" value="'+defaults[i]+'"></label>').join('');
el('families').innerHTML=[2,5].map(n=>'<p><b>'+n+' children � '+money(99000+9000*n)+'</b></p><div class="row">'+[58500,40500,n*9000].map((v,i)=>'<span style="width:'+100*v/144000+'%;background:'+['#007567','#315b95','#a84e23'][i]+'">'+money(v)+'</span>').join('')+'</div>').join('');
function draw(){
 const a=names.map((_,i)=>+el('v'+i).value),r=a[3],total=a[0]+a[1]+a[2],factor=(1+r/100)**(1/12);
 a.forEach((v,i)=>el('o'+i).textContent=i===3?v+'%':money(v));
 document.querySelectorAll('[data-rate]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rate===r));
 let b=0,prev=0,m=0,data=[];
 while(m<720&&b<=1e7){prev=b;b=b*factor+total/12;m++;if(m%12===0||b>1e7)data.push(b)}
 el('time').textContent=b>1e7?Math.floor(m/12)+' years, '+m%12+' month'+(m%12===1?'':'s'):'Beyond 60 years';
 el('sub').textContent=money(total)+' a year � '+money(total/12)+' per month';
 el('before').textContent='Month '+(m-1)+' ends at '+money(prev)+'. Month '+m+' ends at '+money(b)+'.';
 let w=488/data.length,svg='';
 for(let k of [0,5,10]){let y=190-17*k;svg+='<path d="M58 '+y+'h495" stroke="'+(k===10?'#b65a22':'#d4dfdd')+'" stroke-dasharray="4 3"/><text x="0" y="'+(y+5)+'" fill="#455f70" font-size="16">$'+k+'M</text>'}
 data.forEach((v,j)=>{let y=190;colors.forEach((c,i)=>{let h=v/1e6*17*a[i]/(total||1);y-=h;svg+='<rect x="'+(59+j*w)+'" y="'+y+'" width="'+w*.8+'" height="'+h+'" fill="'+c+'"><title>Month '+Math.min(m,(j+1)*12)+' � '+names[i]+' '+money(v*a[i]/(total||1))+'</title></rect>'});
 if((j+1)%(data.length>35?10:5)===0&&j+1<=m/12)svg+='<text text-anchor="middle" x="'+(59+(j+.4)*w)+'" y="216" font-size="16" fill="#455f70">'+(j+1)+'</text>'});
 el('plot').innerHTML=svg+'<text x="0" y="216" font-size="16" fill="#455f70">Year</text>';
 el('legend').innerHTML=colors.map((c,i)=>'<span><i style="background:'+c+'"></i>'+['Roth + HSA','Pretax','Brokerage'][i]+' '+money(b*a[i]/(total||1))+'</span>').join('');
}
el('controls').oninput=draw;el('reset').onclick=()=>{defaults.forEach((v,i)=>el('v'+i).value=v);draw()};
document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{el('v3').value=b.dataset.rate;draw()});draw();

